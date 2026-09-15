"use client";
/* Flamona · Speaking — Gemini Live voice engine, ported from legacy speaking.html.
   NEW DEPENDENCY: "@google/genai" (^2.0.0) — the same SDK version the legacy page
   loaded from esm.sh. It is imported dynamically so that, if the package fails to
   load at runtime, the page still renders and shows a clear "voice engine
   unavailable" message instead of crashing.
   No API key ever reaches the browser: the `gemini_token` edge function mints a
   one-use ephemeral token (the real GEMINI_API_KEY stays server-side). */

import { geminiToken } from "@/lib/speaking";

export const GEMINI_MODEL = "gemini-3.1-flash-live-preview"; // change here if this model isn't available to you
export const CONNECT_TIMEOUT_MS = 18000;
/* how many times a dropped call may quietly come back before we admit defeat */
export const MAX_RESUMES = 4;

/* Legacy note: the page still carries the (frozen, unused) ElevenLabs agent id
   'agent_0801kwcve1jbex1sbcgkv1hh36e4' + @elevenlabs/client ESM import. The live
   engine has been Gemini Live for a while, so only Gemini is ported. */

/* ---- minimal structural types for the bits of @google/genai we use ----
   (kept local so a minor SDK type change can never break our strict build) */
interface LiveSession {
  sendClientContent(args: { turns: { role: string; parts: { text: string }[] }[]; turnComplete: boolean }): void;
  sendRealtimeInput(args: { audio: { data: string; mimeType: string } }): void;
  sendToolResponse?(args: { functionResponses: { id?: string; name: string; response: unknown }[] }): void;
  close(): void;
}
interface ServerMessage {
  serverContent?: {
    modelTurn?: { parts?: { inlineData?: { data?: string } }[] };
    outputTranscription?: { text?: string };
    inputTranscription?: { text?: string };
    interrupted?: boolean;
    turnComplete?: boolean;
  };
  toolCall?: { functionCalls?: { id?: string; name?: string; args?: Record<string, unknown> }[] };
  /* the server hands out a handle we can come back with */
  sessionResumptionUpdate?: { newHandle?: string; resumable?: boolean };
  /* the server is about to hang up — this is the only warning we get */
  goAway?: { timeLeft?: string };
}
interface GenAiModule {
  GoogleGenAI: new (opts: { apiKey: string; httpOptions?: { apiVersion: string } }) => {
    live: {
      connect(args: {
        model: string;
        config: Record<string, unknown>;
        callbacks: {
          onopen: () => void;
          onmessage: (m: ServerMessage) => void;
          onerror: (e: unknown) => void;
          onclose: (e: { code?: number; reason?: string } | undefined) => void;
        };
      }): Promise<LiveSession>;
    };
  };
  Modality?: { AUDIO?: string };
  StartSensitivity?: Record<string, string>;
  EndSensitivity?: Record<string, string>;
}

let sdk: GenAiModule | null = null;
async function loadSdk(): Promise<GenAiModule> {
  if (sdk) return sdk;
  const mod = (await import("@google/genai")) as unknown as GenAiModule;
  if (!mod || !mod.GoogleGenAI) throw new Error("voice SDK missing GoogleGenAI export");
  sdk = mod;
  return mod;
}

function b64FromBytes(bytes: Uint8Array): string {
  let s = "";
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) {
    s += String.fromCharCode(...Array.from(bytes.subarray(i, i + CH)));
  }
  return btoa(s);
}
function bytesFromB64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

type AC = AudioContext;
const getAC = (): typeof AudioContext =>
  (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);

export interface EngineCallbacks {
  onOpen: () => void;
  /** committed turn (at turnComplete) */
  onTurn: (role: "user" | "ai", text: string) => void;
  onMode: (mode: "speaking" | "listening") => void;
  onError: (message: string) => void;
  /** fired exactly once per session end, however it ended */
  onClose: (info?: string) => void;
  /** when true, drop the agent's audio (Part 2 speaking window) */
  isAgentAudioMuted?: () => boolean;
  onToolCall?: (name: string, args: Record<string, unknown>, respond: (result: string) => void) => void;
}

export type EngineFailure =
  | { kind: "no_token" }
  | { kind: "sdk" ; message: string }
  | { kind: "timeout" }
  | { kind: "mic"; message: string }
  | { kind: "connect"; message: string };

export class SpeakingEngine {
  private session: LiveSession | null = null;
  private inCtx: AC | null = null;
  private outCtx: AC | null = null;
  private proc: ScriptProcessorNode | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private stream: MediaStream | null = null;
  private gain: GainNode | null = null;
  private outAnalyser: AnalyserNode | null = null;
  private inAnalyser: AnalyserNode | null = null;
  private muted = false;
  private playTime = 0;
  private playing: AudioBufferSourceNode[] = [];
  private aiBuf = "";
  private userBuf = "";
  private closed = false;
  private connectTimer: ReturnType<typeof setTimeout> | null = null;
  private connectAborted = false;
  private cb: EngineCallbacks;
  /* A live session does not last for ever: Google closes it when its window
     fills or its time is up, which for a full IELTS mock lands right around
     Part 3. So we keep the handle it gives us and quietly come back on the
     same conversation instead of letting the mock die. */
  private resumeHandle: string | null = null;
  private lastOpts: { systemPrompt: string; voiceName: string; mock?: boolean } | null = null;
  private reconnecting = false;
  private reconnects = 0;
  private opened = false;
  /* set the moment we start tearing down, so our own close() does not
     trip the reconnect logic */
  private ending = false;
  /* mock recorder (mic + examiner mixed into one .webm) */
  private recorder: MediaRecorder | null = null;
  private recChunks: Blob[] = [];
  private recCtx: AC | null = null;

  volume = 1;
  speakingNow = false;

  constructor(cb: EngineCallbacks) {
    this.cb = cb;
  }

  /** Connect + start the mic. Throws EngineFailure-shaped errors via onError and returns false. */
  async connect(opts: {
    systemPrompt: string;
    voiceName: string;
    mock?: boolean;
    kickoff?: string;
  }): Promise<boolean> {
    /* 1) one-use ephemeral token from the server */
    let tok: { token?: string; name?: string } | null = null;
    try {
      tok = await geminiToken(opts.mock ? { mode: "mock" } : undefined);
    } catch {}
    const token = tok && (tok.token || tok.name);
    if (!token) {
      this.cb.onError(
        opts.mock
          ? "Could not start the mock — you may have already used today's mock, or you are not signed in."
          : "Could not start a session — please make sure you are signed in and have speaking minutes left, then try again."
      );
      return false;
    }

    /* 2) load the SDK */
    let mod: GenAiModule;
    try {
      mod = await loadSdk();
    } catch (e) {
      this.cb.onError("Could not load the voice engine: " + String((e as Error)?.message || e));
      return false;
    }

    /* voice-activity-detection tuning: QUICK to notice the learner started talking,
       SLOW to decide they've finished (so a thinking pause never cuts them off). */
    const StartSens = mod.StartSensitivity || {};
    const EndSens = mod.EndSensitivity || {};
    const realtimeInputConfig = {
      automaticActivityDetection: {
        startOfSpeechSensitivity: StartSens.START_SENSITIVITY_HIGH || "START_SENSITIVITY_HIGH",
        endOfSpeechSensitivity: EndSens.END_SENSITIVITY_LOW || "END_SENSITIVITY_LOW",
        prefixPaddingMs: 300,
        silenceDurationMs: 700,
      },
    };

    try {
      const ai = new mod.GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: "v1alpha" } });
      /* watchdog: if the voice server never opens the session, stop waiting cleanly */
      this.connectAborted = false;
      this.closed = false;
      if (this.connectTimer) clearTimeout(this.connectTimer);
      this.connectTimer = setTimeout(() => {
        this.connectAborted = true;
        this.cb.onError(
          opts.mock
            ? "Couldn’t reach the mock voice server in time. This is almost always a network issue — if you use a VPN, try turning it off (or switching servers), check your internet, and start the mock again."
            : "Couldn’t reach the voice server in time — please check your internet connection (turn any VPN off and on) and try again."
        );
        try { this.session?.close(); } catch {}
        this.fireClose();
      }, CONNECT_TIMEOUT_MS);

      this.lastOpts = { systemPrompt: opts.systemPrompt, voiceName: opts.voiceName, mock: opts.mock };
      this.session = await ai.live.connect({
        model: GEMINI_MODEL,
        config: {
          responseModalities: [mod.Modality?.AUDIO || "AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: opts.voiceName || "Kore" } } },
          systemInstruction: { parts: [{ text: opts.systemPrompt }] },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          realtimeInputConfig,
          /* An IELTS mock runs 12-15 minutes. Without this the session's
             context fills somewhere in Part 3 and the server hangs up; with a
             sliding window it keeps going and drops only the oldest turns. */
          contextWindowCompression: { slidingWindow: {} },
          /* And when the server does close anyway, this lets us walk back in
             on the same conversation rather than starting a new examiner. */
          sessionResumption: {},
        },
        callbacks: {
          onopen: () => {
            if (this.connectTimer) { clearTimeout(this.connectTimer); this.connectTimer = null; }
            if (this.connectAborted) {
              try { this.session?.close(); } catch {}
              return; // watchdog already gave up
            }
            this.opened = true;
            /* a reconnect is not a new call — the screen should not flinch */
            if (!this.reconnecting) this.cb.onOpen();
            this.reconnecting = false;
          },
          onmessage: (m) => this.handleMessage(m),
          onerror: (e) => {
            const err = e as { message?: string } | undefined;
            if (this.tryResume()) return;
            this.cb.onError("Connection error: " + String(err?.message || e).slice(0, 200));
            this.end();
          },
          onclose: (e) => {
            const clean = !e || !e.code || e.code === 1000 || e.code === 1001;
            /* A close we did not ask for, on a call that was running: come
               back on the handle instead of ending the mock. */
            if (!this.closed && this.tryResume()) return;
            if (!clean) {
              this.cb.onError("Session closed (code " + e!.code + (e!.reason ? " — " + String(e!.reason).slice(0, 200) : "") + ")");
            }
            this.fireClose();
          },
        },
      });

      try {
        await this.startMic();
      } catch (micErr) {
        const me = micErr as Error;
        this.cb.onError(
          "Microphone problem: " + String(me?.message || me?.name || micErr).slice(0, 200) + " — please allow microphone access and try again."
        );
        this.end();
        return false;
      }

      /* kick off the conversation so the coach speaks first */
      if (opts.kickoff) {
        try {
          this.session.sendClientContent({ turns: [{ role: "user", parts: [{ text: opts.kickoff }] }], turnComplete: true });
        } catch {}
      }
      return true;
    } catch (err) {
      const e = err as Error;
      const denied = e && (e.name === "NotAllowedError" || /permission|microphone|denied/i.test(String(e.message)));
      this.cb.onError(denied ? "Microphone access is needed for voice." : "Could not start the session. " + (e?.message || ""));
      this.fireClose();
      return false;
    }
  }

  private async startMic(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const ACx = getAC();
    this.inCtx = new ACx({ sampleRate: 16000 });
    this.src = this.inCtx.createMediaStreamSource(this.stream);
    this.inAnalyser = this.inCtx.createAnalyser();
    this.inAnalyser.fftSize = 256;
    this.proc = this.inCtx.createScriptProcessor(4096, 1, 1);
    this.proc.onaudioprocess = (e) => {
      if (this.muted || !this.session) return;
      const f32 = e.inputBuffer.getChannelData(0);
      const i16 = new Int16Array(f32.length);
      for (let i = 0; i < f32.length; i++) {
        const s = Math.max(-1, Math.min(1, f32[i]));
        i16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      try {
        this.session.sendRealtimeInput({ audio: { data: b64FromBytes(new Uint8Array(i16.buffer)), mimeType: "audio/pcm;rate=16000" } });
      } catch {}
    };
    this.src.connect(this.inAnalyser);
    this.src.connect(this.proc);
    this.proc.connect(this.inCtx.destination);

    this.outCtx = new ACx({ sampleRate: 24000 });
    this.gain = this.outCtx.createGain();
    this.gain.gain.value = this.volume;
    this.outAnalyser = this.outCtx.createAnalyser();
    this.outAnalyser.fftSize = 256;
    this.gain.connect(this.outAnalyser);
    this.outAnalyser.connect(this.outCtx.destination);
    this.playTime = this.outCtx.currentTime;
    /* some browsers (esp. mobile) start audio contexts suspended — resume explicitly */
    try { if (this.inCtx.state === "suspended") await this.inCtx.resume(); } catch {}
    try { if (this.outCtx.state === "suspended") await this.outCtx.resume(); } catch {}
  }

  private playPCM(b64: string): void {
    try {
      if (!this.outCtx || !this.gain) return;
      const bytes = bytesFromB64(b64);
      const i16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
      const f32 = new Float32Array(i16.length);
      for (let i = 0; i < i16.length; i++) f32[i] = i16[i] / 32768;
      const buf = this.outCtx.createBuffer(1, f32.length, 24000);
      buf.getChannelData(0).set(f32);
      const src = this.outCtx.createBufferSource();
      src.buffer = buf;
      src.connect(this.gain);
      const now = this.outCtx.currentTime;
      if (this.playTime < now) this.playTime = now;
      src.start(this.playTime);
      this.playTime += buf.duration;
      this.playing.push(src);
      src.onended = () => {
        const i = this.playing.indexOf(src);
        if (i >= 0) this.playing.splice(i, 1);
      };
    } catch {}
  }

  stopPlayback(): void {
    this.playing.forEach((s) => { try { s.stop(); } catch {} });
    this.playing = [];
    if (this.outCtx) this.playTime = this.outCtx.currentTime;
  }

  /** ms until the queued agent audio finishes playing (used by the Part 2 flow). */
  queuedAudioMs(): number {
    try {
      if (this.outCtx && this.playTime) return Math.max(0, (this.playTime - this.outCtx.currentTime) * 1000);
    } catch {}
    return 0;
  }

  private handleMessage(m: ServerMessage): void {
    /* keep the newest handle: it is our way back into this same conversation */
    if (m.sessionResumptionUpdate?.newHandle) {
      this.resumeHandle = m.sessionResumptionUpdate.newHandle;
    }
    /* the server says it is about to hang up — go first, on our terms, while
       the examiner is mid-sentence rather than after the call has dropped */
    if (m.goAway) { void this.resume(); return; }

    if (m.toolCall?.functionCalls && this.cb.onToolCall) {
      for (const fc of m.toolCall.functionCalls) {
        const name = fc.name || "";
        this.cb.onToolCall(name, fc.args || {}, (result) => {
          try {
            this.session?.sendToolResponse?.({ functionResponses: [{ id: fc.id, name, response: { result } }] });
          } catch {}
        });
      }
      if (!m.serverContent) return;
    }
    const sc = m.serverContent;
    if (!sc) return;
    const parts = sc.modelTurn?.parts;
    const agentMuted = this.cb.isAgentAudioMuted ? this.cb.isAgentAudioMuted() : false;
    if (parts && !agentMuted) {
      for (const p of parts) {
        if (p.inlineData?.data) {
          this.speakingNow = true;
          this.cb.onMode("speaking");
          this.playPCM(p.inlineData.data);
        }
      }
    }
    if (sc.outputTranscription?.text) this.aiBuf += sc.outputTranscription.text;
    if (sc.inputTranscription?.text) this.userBuf += sc.inputTranscription.text;
    if (sc.interrupted) this.stopPlayback();
    if (sc.turnComplete) {
      if (this.userBuf.trim()) { this.cb.onTurn("user", this.userBuf.trim()); this.userBuf = ""; }
      if (this.aiBuf.trim()) { this.cb.onTurn("ai", this.aiBuf.trim()); this.aiBuf = ""; }
      this.speakingNow = false;
      this.cb.onMode("listening");
    }
  }

  /** flush any in-flight user transcription (Part 2 end) */
  flushUserBuf(): string {
    const t = this.userBuf.trim();
    this.userBuf = "";
    return t;
  }

  sendText(text: string): void {
    try {
      this.session?.sendClientContent({ turns: [{ role: "user", parts: [{ text }] }], turnComplete: true });
    } catch {}
  }

  setMicMuted(m: boolean): void {
    this.muted = m;
    /* REALLY mute: disable the hardware mic track too, so nothing is captured at all */
    try { this.stream?.getAudioTracks().forEach((t) => { t.enabled = !m; }); } catch {}
  }

  setVolume(v: number): void {
    this.volume = v;
    if (this.gain) this.gain.gain.value = v;
  }

  getOutputFrequencyData(): Uint8Array | null {
    if (!this.outAnalyser) return null;
    const a = new Uint8Array(this.outAnalyser.frequencyBinCount);
    this.outAnalyser.getByteFrequencyData(a);
    return a;
  }
  getInputFrequencyData(): Uint8Array | null {
    if (!this.inAnalyser) return null;
    const a = new Uint8Array(this.inAnalyser.frequencyBinCount);
    this.inAnalyser.getByteFrequencyData(a);
    return a;
  }

  get active(): boolean {
    return !!this.session;
  }

  /** try to resume suspended audio contexts (visibility watchdog) */
  resumeAudio(): void {
    try { if (this.inCtx && this.inCtx.state === "suspended") this.inCtx.resume(); } catch {}
    try { if (this.outCtx && this.outCtx.state === "suspended") this.outCtx.resume(); } catch {}
  }

  /* ---- mock recording: mic + examiner audio mixed into one .webm ---- */
  startRecorder(): void {
    try {
      if (!this.stream) return;
      const ACx = getAC();
      this.recCtx = new ACx();
      const dest = this.recCtx.createMediaStreamDestination();
      this.recCtx.createMediaStreamSource(this.stream).connect(dest); // the candidate's mic
      if (this.outCtx && this.gain) {
        // the examiner's voice
        const outDest = this.outCtx.createMediaStreamDestination();
        this.gain.connect(outDest);
        this.recCtx.createMediaStreamSource(outDest.stream).connect(dest);
      }
      this.recChunks = [];
      const mime =
        typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm";
      this.recorder = new MediaRecorder(dest.stream, { mimeType: mime });
      this.recorder.ondataavailable = (e) => { if (e.data && e.data.size) this.recChunks.push(e.data); };
      this.recorder.start(1000);
    } catch (e) {
      console.warn("[mock rec]", e);
      this.recorder = null;
    }
  }

  stopRecorder(): Promise<Blob | null> {
    return new Promise((res) => {
      if (!this.recorder) { res(null); return; }
      const r = this.recorder;
      this.recorder = null;
      r.onstop = () => {
        const blob = this.recChunks.length ? new Blob(this.recChunks, { type: "audio/webm" }) : null;
        this.recChunks = [];
        try { this.recCtx?.close(); } catch {}
        this.recCtx = null;
        res(blob);
      };
      try { r.stop(); } catch { res(null); }
    });
  }

  /* Should we try to come back? Only for a call that really was running, and
     only a few times, so a genuinely dead connection still ends. */
  private tryResume(): boolean {
    if (this.closed || this.ending || this.reconnecting) return false;
    if (!this.opened || !this.lastOpts) return false;
    if (this.reconnects >= MAX_RESUMES) return false;
    void this.resume();
    return true;
  }

  /** Open a fresh socket on the same conversation, keeping the mic running. */
  private async resume(): Promise<void> {
    if (this.reconnecting || this.closed || this.ending || !this.lastOpts) return;
    this.reconnecting = true;
    this.reconnects += 1;
    const opts = this.lastOpts;

    try { this.session?.close(); } catch {}
    this.session = null;

    let tok: { token?: string; name?: string } | null = null;
    /* a fresh one-use token; the quota RPCs count finished mocks, so asking
       again inside a running one costs the learner nothing */
    try { tok = await geminiToken(opts.mock ? { mode: "mock" } : undefined); } catch {}
    const token = tok && (tok.token || tok.name);
    if (!token) { this.reconnecting = false; this.giveUp(); return; }

    let mod: GenAiModule;
    try { mod = await loadSdk(); } catch { this.reconnecting = false; this.giveUp(); return; }

    const StartSens = mod.StartSensitivity || {};
    const EndSens = mod.EndSensitivity || {};
    try {
      const ai = new mod.GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: "v1alpha" } });
      this.session = await ai.live.connect({
        model: GEMINI_MODEL,
        config: {
          responseModalities: [mod.Modality?.AUDIO || "AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: opts.voiceName || "Kore" } } },
          systemInstruction: { parts: [{ text: opts.systemPrompt }] },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          realtimeInputConfig: {
            automaticActivityDetection: {
              startOfSpeechSensitivity: StartSens.START_SENSITIVITY_HIGH || "START_SENSITIVITY_HIGH",
              endOfSpeechSensitivity: EndSens.END_SENSITIVITY_LOW || "END_SENSITIVITY_LOW",
              prefixPaddingMs: 300,
              silenceDurationMs: 700,
            },
          },
          contextWindowCompression: { slidingWindow: {} },
          /* the handle is what makes this the same conversation */
          sessionResumption: this.resumeHandle ? { handle: this.resumeHandle } : {},
        },
        callbacks: {
          onopen: () => { this.reconnecting = false; },
          onmessage: (m) => this.handleMessage(m),
          onerror: () => { if (!this.tryResume()) this.giveUp(); },
          onclose: () => { if (!this.closed && !this.tryResume()) this.giveUp(); },
        },
      });
    } catch {
      this.reconnecting = false;
      this.giveUp();
    }
  }

  /** Reconnection is out of road — say so plainly and stop. */
  private giveUp(): void {
    if (this.closed) return;
    this.cb.onError(
      "The connection to the examiner dropped and could not be restored. Everything you said up to here is kept — finish the mock and it will still be marked."
    );
    this.fireClose();
  }

  private fireClose(): void {
    if (this.closed) return;
    this.closed = true;
    this.cb.onClose();
  }

  /** tear everything down (idempotent) */
  async end(): Promise<void> {
    this.ending = true;
    if (this.connectTimer) { clearTimeout(this.connectTimer); this.connectTimer = null; }
    try { this.proc?.disconnect(); } catch {}
    try { this.src?.disconnect(); } catch {}
    try { this.stream?.getTracks().forEach((t) => t.stop()); } catch {}
    this.stopPlayback();
    try { this.session?.close(); } catch {}
    try { await this.inCtx?.close(); } catch {}
    try { await this.outCtx?.close(); } catch {}
    this.proc = null; this.src = null; this.stream = null; this.session = null;
    this.inCtx = null; this.outCtx = null; this.gain = null;
    this.outAnalyser = null; this.inAnalyser = null;
    this.playing = []; this.playTime = 0; this.aiBuf = ""; this.userBuf = "";
    this.fireClose();
  }
}

/* ================================================================
   CALL KEEP-ALIVE — the live call must survive the screen turning
   off or the user hopping to another app (ported from legacy).
   ================================================================ */
let wakeLock: { release(): Promise<void>; addEventListener?: (t: string, f: () => void) => void } | null = null;
let kaAudio: HTMLAudioElement | null = null;

function kaSilentUrl(): string {
  // 1 second of silence as a WAV blob (loops forever)
  const n = 8000;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true);
  v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, "data"); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

export function keepAliveResume(engine?: SpeakingEngine | null): void {
  engine?.resumeAudio();
  if (kaAudio) kaAudio.play().catch(() => {});
}

export function keepAlive(on: boolean, isLive?: () => boolean): void {
  if (typeof navigator === "undefined") return;
  if (on) {
    (async () => {
      try {
        const nav = navigator as Navigator & { wakeLock?: { request(t: string): Promise<typeof wakeLock> } };
        if (!nav.wakeLock) return;
        wakeLock = await nav.wakeLock.request("screen");
        wakeLock?.addEventListener?.("release", () => { wakeLock = null; });
      } catch { wakeLock = null; }
    })();
    try {
      if (!kaAudio) {
        kaAudio = new Audio(kaSilentUrl());
        kaAudio.loop = true;
        kaAudio.volume = 0.01;
      }
      kaAudio.play().catch(() => {});
      kaAudio.onpause = () => { if (isLive && isLive()) kaAudio?.play().catch(() => {}); };
    } catch {}
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: "Flamona — Speaking coach", artist: "Flamona · live call" });
        navigator.mediaSession.playbackState = "playing";
        navigator.mediaSession.setActionHandler("play", () => keepAliveResume());
        navigator.mediaSession.setActionHandler("pause", () => {}); // a stray lock-screen tap must not kill the call
      } catch {}
    }
  } else {
    try { wakeLock?.release(); } catch {}
    wakeLock = null;
    if (kaAudio) {
      kaAudio.onpause = null;
      try { kaAudio.pause(); } catch {}
    }
    if ("mediaSession" in navigator) {
      try { navigator.mediaSession.playbackState = "none"; } catch {}
    }
  }
}

export function hasWakeLock(): boolean {
  return !!wakeLock;
}
