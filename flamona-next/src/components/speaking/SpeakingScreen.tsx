"use client";
/* Flamona · Speaking — immersive voice practice screen.
   Ported from legacy /speaking.html (Gemini Live engine; the old ElevenLabs path
   was already frozen/unused in legacy). Runtime dependency: "@google/genai"
   (dynamically imported in ./engine — the page still renders with a clear
   "voice engine unavailable" message if the SDK cannot load). */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { invokeEdge } from "@/lib/edge";
import {
  speakingQuota, speakingLog, mockQuota, mockStart, mockFinish, mockFeedback,
  mockList, mockGet, mockDelete, mockDeleteRecording, mockUploadRecording,
  mockRecordingUrl, projectPrompt as fetchProjectPrompt, fmtClock,
  type SpeakingQuota, type MockRow, type TranscriptTurn, type MockQuestions,
} from "@/lib/speaking";
import { randomMockSet, findMockSet, type MockSet } from "@/lib/mock-questions";
import { SpeakingEngine, keepAlive, keepAliveResume, hasWakeLock } from "./engine";
import {
  buildVars, vocabWords, flamonaPrompt, examinerPrompt, buildCoachContext,
  kickoffText, resumeTail, projectTail, GEM_VOICES, GEM_VOICE_LABELS, MOODS,
  type Accent, type Mood, type MockParts, type DiscussVideo, type LearnerVars,
} from "./prompts";
import Visualizer, { VIZ_STYLES, type VizStyle } from "./Visualizer";
import { MockConsent, MockResults, MockHistory, Overlay, type ResultsView } from "./MockOverlays";

/* ---------- constants (legacy) ---------- */
const MOCK_MAX_SECONDS = 20 * 60; // mock calls run up to 20 minutes
const P2_PREP_SECS = 60;
const P2_SPEAK_SECS = 120;
const P2_BEGIN_MS = 3500;
const SPHIST_KEY = "vw_speak_conv_hist";

type CallState = "idle" | "connecting" | "live";
type ChatItem = { kind: "div"; text: string } | { kind: "msg"; role: "user" | "ai" | "sys"; text: string };
type P2Phase = "idle" | "pending" | "prep" | "speak" | "done";
interface P2Ui { stage: "prep" | "speak"; lead: string; bullets: string[]; left: number }
interface HistEntry { id: string; t: number; title: string; msgs: TranscriptTurn[] }
interface GradeCtx {
  id: string;
  transcript: TranscriptTurn[];
  secs: number;
  recording_path?: string | null;
  created_at?: string;
  questions?: MockQuestions | null;
}

/* ---------- small helpers ---------- */
function lsGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function lsSet(key: string, val: string): void {
  try { localStorage.setItem(key, val); } catch {}
}
function parseCue(card: string): { lead: string; bullets: string[] } {
  const halves = String(card || "").split(/you should say\s*:?/i);
  const lead = (halves[0] || "").trim().replace(/[.;\s]+$/, "");
  let bullets: string[] = [];
  if (halves[1]) {
    bullets = halves[1]
      .split(/;|\band\b(?=\s+explain)/i)
      .map((s) => s.trim().replace(/^and\s+/i, "").replace(/[.;\s]+$/, ""))
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
  }
  return { lead: lead || String(card || ""), bullets };
}
function p2fmt(s: number): string {
  s = Math.max(0, s | 0);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
function histLoad(): HistEntry[] {
  try { return (JSON.parse(lsGet(SPHIST_KEY) || "[]") as HistEntry[]) || []; } catch { return []; }
}
function histSave(list: HistEntry[]): void {
  lsSet(SPHIST_KEY, JSON.stringify(list.slice(0, 20)));
}
/** colour-highlight the learner's current-unit words (monochrome: underline + bold) */
function highlightParts(text: string, words: string[]): { t: string; hl: boolean }[] {
  if (!words.length) return [{ t: text, hl: false }];
  try {
    const pat = words
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|");
    const re = new RegExp("\\b(" + pat + ")\\b", "gi");
    const out: { t: string; hl: boolean }[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push({ t: text.slice(last, m.index), hl: false });
      out.push({ t: m[0], hl: true });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ t: text.slice(last), hl: false });
    return out.length ? out : [{ t: text, hl: false }];
  } catch {
    return [{ t: text, hl: false }];
  }
}

/* ---------- inline icons (viewBox 24, stroke currentColor) ---------- */
const I = {
  back: <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>,
  phone: <svg width={26} height={26} viewBox="0 0 24 24" fill="currentColor"><path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1 1 0 0 0-1.02.24l-2.2 2.2a15.05 15.05 0 0 1-6.59-6.59l2.2-2.21a1 1 0 0 0 .25-1.01A11.36 11.36 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1c0 9.39 7.61 17 17 17a1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z" /></svg>,
  end: <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" /><line x1="23" y1="1" x2="1" y2="23" /></svg>,
  spin: <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg>,
  mic: <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /></svg>,
  micOff: <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="1" y1="1" x2="23" y2="23" /><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" /><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" /><line x1="12" y1="19" x2="12" y2="23" /></svg>,
  gear: <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>,
  clock: <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" /></svg>,
  hist: <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><polyline points="3 3 3 8 8 8" /><polyline points="12 8 12 12 15 13.5" /></svg>,
  activity: <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  sun: <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2.4M12 19.6V22M4.2 4.2 5.9 5.9M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8 5.9 18.1M18.1 5.9 19.8 4.2" /></svg>,
  moon: <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>,
  eyeOn: <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" /><circle cx="12" cy="12" r="3" /></svg>,
  eyeOff: <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>,
  send: <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" /></svg>,
  chat: <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>,
  wave: <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor"><rect x="3.5" y="9" width="2.4" height="6" rx="1.2" /><rect x="8" y="5.5" width="2.4" height="13" rx="1.2" /><rect x="12.5" y="8" width="2.4" height="8" rx="1.2" /><rect x="17" y="10.5" width="2.4" height="3" rx="1.2" /></svg>,
};

/* =====================================================================
   The screen
   ===================================================================== */
export default function SpeakingScreen({ coachId, discussId, autoMock, mockSetId }: {
  coachId: string | null; discussId: string | null;
  /** arrived from the mock centre: open the setup card straight away */
  autoMock?: boolean;
  /** a named set from the mock library (predicted cards); otherwise a random draw */
  mockSetId?: string | null;
}) {
  const v = useVocab();

  /* ---- UI state ---- */
  const [callState, setCallState] = useState<CallState>("idle");
  const [mode, setMode] = useState<"listening" | "speaking" | null>(null);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [caption, setCaption] = useState<{ text: string; shimmer?: boolean }>({ text: "Tap to start a voice conversation" });
  const [statusText, setStatusText] = useState("Ready");
  const [muted, setMutedState] = useState(false);
  const [volume, setVolumeState] = useState(100);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [convMeta, setConvMeta] = useState("Live transcript");
  const [accent, setAccent] = useState<Accent>("british");
  const [gemVoice, setGemVoice] = useState("Kore");
  const [mood, setMood] = useState<Mood>("normal");
  const [angryWarnOpen, setAngryWarnOpen] = useState(false);
  const [ttHidden, setTtHidden] = useState(false);
  const [vizStyle, setVizStyle] = useState<VizStyle>("bars");
  const [isDark, setIsDark] = useState(false);
  const [vocab, setVocab] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [gateKind, setGateKind] = useState<"signin" | "owner_only" | "limit" | "pro" | null>(null);
  /* mock */
  const [mockMode, setMockMode] = useState(false);
  const [mockParts, setMockParts] = useState<MockParts>("full");
  const [mockRecConsent, setMockRecConsent] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [agreeBusy, setAgreeBusy] = useState(false);
  const [resultsView, setResultsView] = useState<ResultsView>({ kind: "closed" });
  const [histOpen, setHistOpen] = useState(false);
  const [histRows, setHistRows] = useState<MockRow[]>([]);
  const [histLoading, setHistLoading] = useState(false);
  /* part 2 UI */
  const [p2Ui, setP2Ui] = useState<P2Ui | null>(null);
  const [p2Mini, setP2Mini] = useState(false); // legacy card "mini" state is only used post-speak; kept simple
  /* owner conversation history */
  const [convHistOpen, setConvHistOpen] = useState(false);
  const [convHist, setConvHist] = useState<HistEntry[]>([]);

  /* ---- refs (call-time mutable state, never causes re-render mid-call) ---- */
  const engineRef = useRef<SpeakingEngine | null>(null);
  const callStateRef = useRef<CallState>("idle");
  const startedRef = useRef(false);
  const lastMsgRef = useRef({ role: "", text: "", t: 0 });
  const quotaRef = useRef<SpeakingQuota | null>(null);
  const timerIvRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const t0Ref = useRef(0);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callStartRef = useRef(0);
  /** true once the current call's teardown has run (or when no call is active) */
  const cleanedRef = useRef(true);
  const consentOpenRef = useRef(false);
  const mockModeRef = useRef(false);
  const mockPartsRef = useRef<MockParts>("full");
  const mockActiveRef = useRef(false);
  const mockIdRef = useRef<string | null>(null);
  const mockSetRef = useRef<MockSet | null>(null);
  const mockTranscriptRef = useRef<TranscriptTurn[]>([]);
  const mockRecConsentRef = useRef(false);
  const mockOfferShownRef = useRef(false);
  const mockRetryCtxRef = useRef<GradeCtx | null>(null);
  const lastGradeCtxRef = useRef<GradeCtx | null>(null);
  const p2PhaseRef = useRef<P2Phase>("idle");
  const p2MuteFromRef = useRef(0);
  /* when the examiner last spoke, and the nudge that wakes it if Part 2's
     enforced silence leaves it stuck */
  const lastAiRef = useRef(0);
  const p2WakeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const p2AnswerBufRef = useRef("");
  const p2PrepIvRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const p2SpeakIvRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const p2PendingToRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const convLogRef = useRef<TranscriptTurn[]>([]);
  const resumeCtxRef = useRef<{ id: string } | null>(null);
  const coachContextRef = useRef("");
  const discussVideoRef = useRef<DiscussVideo | null>(null);
  const projectPromptRef = useRef("");
  const accentRef = useRef<Accent>("british");
  const moodRef = useRef<Mood>("normal");
  const gemVoiceRef = useRef("Kore");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isOwnerRef = useRef(false);
  isOwnerRef.current = v.isOwner();
  callStateRef.current = callState;
  accentRef.current = accent;
  moodRef.current = mood;
  gemVoiceRef.current = gemVoice;
  mockModeRef.current = mockMode;
  mockPartsRef.current = mockParts;
  mockRecConsentRef.current = mockRecConsent;
  consentOpenRef.current = consentOpen;

  const hasMsgs = items.length > 0;

  /* ---- boot: restore saved prefs (same localStorage keys as legacy) ---- */
  useEffect(() => {
    const a = lsGet("vw_speak_accent");
    if (a === "american" || a === "british") setAccent(a);
    const gv = lsGet("vw_gem_voice");
    if (gv && (GEM_VOICES as readonly string[]).includes(gv)) setGemVoice(gv);
    const md = lsGet("vw_speak_mood") as Mood | null;
    if (md && MOODS.includes(md)) setMood(md);
    setTtHidden(lsGet("vw_speak_tt") === "0");
    const vs = lsGet("vw_viz_style") as VizStyle | null;
    if (vs && (VIZ_STYLES as readonly string[]).includes(vs)) setVizStyle(vs);
    setMockMode(lsGet("vw_mock_mode") === "1");
    const mp = lsGet("vw_mock_parts");
    if (mp === "1" || mp === "2" || mp === "full") setMockParts(mp);
    setMockRecConsent(lsGet("vw_mock_rec") === "1");
    setIsDark(document.documentElement.classList.contains("dark"));
    setVocab(vocabWords());
    fetchProjectPrompt().then((p) => { projectPromptRef.current = p; });
  }, []);

  /* not the owner — never keep the SAT persona */
  useEffect(() => {
    if (v.ready && mood === "sat" && !v.isOwner()) setMoodPersist("normal");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.ready, mood]);

  /* ---- helpers that mutate UI ---- */
  const scrollDown = useCallback(() => {
    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, []);

  const pushItem = useCallback((it: ChatItem) => {
    setItems((prev) => [...prev, it]);
    scrollDown();
  }, [scrollDown]);

  const divider = useCallback((text: string) => pushItem({ kind: "div", text }), [pushItem]);

  const setCap = useCallback((text: string, shimmer?: boolean) => setCaption({ text, shimmer }), []);

  /* ---- addMsg: the heart of the transcript (ported logic) ---- */
  const maybeOfferMock = useCallback((text: string): boolean => {
    if (mockOfferShownRef.current) return false;
    if (!/\bmock\b|\bspeaking\s+(test|exam)\b|\bielts\s+(test|exam)\b/i.test(text || "")) return false;
    mockOfferShownRef.current = true;
    setConsentOpen(true);
    return true;
  }, []);

  const part2WatchRef = useRef<(role: string, text: string) => void>(() => {});

  const addMsg = useCallback(
    (role: "user" | "ai" | "sys", text: string) => {
      text = (text || "").trim();
      if (!text) return;
      /* Part 2 monologue: collect the candidate's speech into ONE unbroken block */
      if (mockActiveRef.current && role === "user" && p2PhaseRef.current === "speak") {
        p2AnswerBufRef.current += (p2AnswerBufRef.current ? " " : "") + text;
        return;
      }
      const now = Date.now();
      const last = lastMsgRef.current;
      if (role === last.role && text === last.text && now - last.t < 2500) return; // dedupe echoes
      lastMsgRef.current = { role, text, t: now };
      if ((role === "user" || role === "ai") && !mockActiveRef.current) convLogRef.current.push({ role, text });
      if (mockActiveRef.current && (role === "user" || role === "ai")) {
        mockTranscriptRef.current.push({ role, text });
        try { part2WatchRef.current(role, text); } catch {}
      }
      if (!mockActiveRef.current && role === "user") maybeOfferMock(text);
      if (!startedRef.current && role !== "sys") {
        startedRef.current = true;
        pushItem({ kind: "div", text: "Call started" });
      }
      pushItem({ kind: "msg", role, text });
    },
    [maybeOfferMock, pushItem]
  );

  /* ---- quota / gate ---- */
  const renderGate = useCallback((q: SpeakingQuota | null) => {
    if (!q || !q.ok) return; // not loaded yet — don't flash a lock
    const rem = q.remaining || 0;
    const isLocked = rem <= 0;
    setLocked(isLocked);
    if (isLocked) {
      if (q.owner_only) setGateKind("owner_only");
      else {
        /* a row still on the retired Standard plan counts as Pro */
        const paid = ["pro", "ultra", "vip", "standard"].indexOf(q.plan || "") >= 0 || !!q.owner;
        setGateKind(paid ? "limit" : "pro");
      }
    } else {
      setGateKind(null);
      if (callStateRef.current === "idle") {
        const m = Math.floor(rem / 60);
        const unlimited = !!q.owner || m >= 6000;
        if (mockModeRef.current) setCap("Mock mode — tap call to begin today's IELTS mock");
        else if (unlimited) setCap("Tap to start a voice conversation");
        else setCap(m > 0 ? `Tap to start — ${m} min left` : "Tap to start a voice conversation");
        setConvMeta(unlimited ? "Unlimited" : `${m} min left`);
      }
    }
  }, [setCap]);

  const refreshQuota = useCallback(async () => {
    const q = await speakingQuota();
    if (q) { quotaRef.current = q; }
    renderGate(q);
  }, [renderGate]);

  useEffect(() => {
    if (!v.ready) return;
    refreshQuota();
    const t = setTimeout(refreshQuota, 1600); // legacy fallback timing
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.ready, v.user?.id]);

  /* ---- timers ---- */
  const startTimer = useCallback(() => {
    t0Ref.current = Date.now();
    timerIvRef.current = setInterval(() => setStatusText("Live · " + fmtClock(Date.now() - t0Ref.current)), 500);
  }, []);
  const stopTimer = useCallback(() => {
    if (timerIvRef.current) clearInterval(timerIvRef.current);
    timerIvRef.current = null;
  }, []);

  /* ---- Part 2 flow (app-driven) ---- */
  const p2ClearWake = useCallback(() => {
    if (p2WakeRef.current) { clearTimeout(p2WakeRef.current); p2WakeRef.current = null; }
  }, []);

  const p2ClearTimers = useCallback(() => {
    if (p2PrepIvRef.current) clearInterval(p2PrepIvRef.current);
    if (p2SpeakIvRef.current) clearInterval(p2SpeakIvRef.current);
    if (p2PendingToRef.current) clearTimeout(p2PendingToRef.current);
    p2PrepIvRef.current = p2SpeakIvRef.current = null;
    p2PendingToRef.current = null;
  }, []);

  const removePart2Card = useCallback(() => {
    p2ClearTimers();
    if (p2AnswerBufRef.current.trim() && mockActiveRef.current) {
      mockTranscriptRef.current.push({ role: "user", text: p2AnswerBufRef.current.trim() });
    }
    p2AnswerBufRef.current = "";
    setP2Ui(null);
    setP2Mini(false);
    p2PhaseRef.current = "idle";
    p2MuteFromRef.current = 0;
  }, [p2ClearTimers]);

  const p2Cue = useCallback((text: string) => {
    engineRef.current?.sendText(text);
  }, []);

  const p2EndSpeak = useCallback(() => {
    p2ClearTimers();
    const flushed = engineRef.current?.flushUserBuf() || "";
    if (flushed) p2AnswerBufRef.current += (p2AnswerBufRef.current ? " " : "") + flushed;
    p2PhaseRef.current = "done";
    if (p2AnswerBufRef.current.trim()) {
      addMsg("user", p2AnswerBufRef.current.trim()); // phase is 'done' → stored as one entry
      p2AnswerBufRef.current = "";
    }
    p2MuteFromRef.current = 0; // unmute so the examiner's "Thank you." is heard
    p2Cue('[TIME UP] The two minutes are over. Say "Thank you." to stop the candidate now, then continue the test.');
    setP2Ui(null);
    setP2Mini(false);
    /* Part 2 asks the examiner to hold three minutes of silence, and it
       sometimes stays silent afterwards too. If nothing comes back, say it
       again more firmly rather than leaving the candidate in a dead room. */
    const sentAt = Date.now();
    if (p2WakeRef.current) clearTimeout(p2WakeRef.current);
    p2WakeRef.current = setTimeout(() => {
      if (callStateRef.current !== "live") return;
      if (lastAiRef.current > sentAt) return;
      p2Cue('[CONTINUE] You have gone quiet. Say "Thank you." now and move straight on to the next part of the test.');
    }, 11000);
  }, [addMsg, p2ClearTimers, p2Cue]);

  const p2StartSpeak = useCallback(() => {
    p2PhaseRef.current = "speak";
    p2AnswerBufRef.current = "";
    const cue = parseCue(mockSetRef.current?.part2.card || "");
    setP2Ui({ stage: "speak", lead: cue.lead, bullets: cue.bullets, left: P2_SPEAK_SECS });
    p2Cue("[BEGIN] The one minute of preparation is over. In ONE short sentence, tell the candidate to begin speaking now, then stay completely silent for the full two minutes.");
    p2MuteFromRef.current = Date.now() + P2_BEGIN_MS;
    setTimeout(() => { if (p2PhaseRef.current === "speak") engineRef.current?.stopPlayback(); }, P2_BEGIN_MS);
    let left = P2_SPEAK_SECS;
    p2SpeakIvRef.current = setInterval(() => {
      left--;
      setP2Ui((p) => (p && p.stage === "speak" ? { ...p, left } : p));
      if (left <= 0) {
        if (p2SpeakIvRef.current) clearInterval(p2SpeakIvRef.current);
        p2SpeakIvRef.current = null;
        p2EndSpeak();
      }
    }, 1000);
  }, [p2Cue, p2EndSpeak]);

  const p2StartPrep = useCallback(() => {
    removePart2Card();
    const cue = parseCue(mockSetRef.current?.part2.card || "");
    p2PhaseRef.current = "prep";
    setP2Ui({ stage: "prep", lead: cue.lead, bullets: cue.bullets, left: P2_PREP_SECS });
    let left = P2_PREP_SECS;
    p2PrepIvRef.current = setInterval(() => {
      left--;
      setP2Ui((p) => (p && p.stage === "prep" ? { ...p, left } : p));
      if (left <= 0) {
        if (p2PrepIvRef.current) clearInterval(p2PrepIvRef.current);
        p2PrepIvRef.current = null;
        p2StartSpeak();
      }
    }, 1000);
  }, [removePart2Card, p2StartSpeak]);

  part2WatchRef.current = (role: string, text: string) => {
    if (!mockActiveRef.current || !mockSetRef.current?.part2 || mockPartsRef.current === "1") return;
    if (p2PhaseRef.current !== "idle") return;
    const t = (text || "").toLowerCase();
    if (role === "ai" && /(here is your topic|going to give you a topic|give you a topic|talk about it for)/.test(t)) {
      p2PhaseRef.current = "pending"; // lock so we don't trigger twice
      let delay = 800;
      const q = engineRef.current?.queuedAudioMs() || 0;
      if (q > 0) delay = q + 500;
      delay = Math.max(500, Math.min(delay, 16000)); // wait for the spoken intro to finish, within reason
      p2PendingToRef.current = setTimeout(() => {
        if (p2PhaseRef.current === "pending" && mockActiveRef.current) p2StartPrep();
      }, delay);
    }
  };

  /* ---- owner conversation history ---- */
  const saveConv = useCallback(() => {
    if (!isOwnerRef.current || mockActiveRef.current || convLogRef.current.length < 2) return;
    const list = histLoad();
    const id = resumeCtxRef.current?.id || "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const first = convLogRef.current.find((x) => x.role === "user") || convLogRef.current[0];
    const entry: HistEntry = {
      id,
      t: Date.now(),
      title: String((first && first.text) || "Conversation").slice(0, 64),
      msgs: convLogRef.current.slice(-400),
    };
    const i = list.findIndex((x) => x.id === id);
    if (i >= 0) list[i] = entry;
    else list.unshift(entry);
    list.sort((a, b) => b.t - a.t);
    histSave(list);
  }, []);

  /* ---- mock wrap-up: save, upload recording, grade ---- */
  const refreshHistRows = useCallback(async (showLoading?: boolean) => {
    if (showLoading) setHistLoading(true);
    const rows = await mockList();
    setHistRows(rows);
    setHistLoading(false);
  }, []);

  const retryGrading = useCallback(
    async (ctx: GradeCtx | null) => {
      if (!ctx || !ctx.id) {
        alert("This report can't be regenerated (transcript not found). Please take a new mock.");
        return;
      }
      const wasHistOpen = histOpen;
      setHistOpen(false);
      setResultsView({ kind: "loading", regen: true });
      let res = null;
      try { res = await mockFeedback(ctx.id, ctx.transcript || [], ctx.secs || 0, ctx.questions || null, true); } catch {}
      if (res && res.ok) {
        mockRetryCtxRef.current = null;
        lastGradeCtxRef.current = ctx;
        setResultsView({
          kind: "report",
          m: {
            id: ctx.id,
            created_at: ctx.created_at || new Date().toISOString(),
            duration_secs: ctx.secs || 0,
            feedback: res.feedback || null,
            scores: res.scores || null,
            recording_path: ctx.recording_path || null,
            recording_expires_at: ctx.recording_path ? new Date(Date.now() + 3 * 864e5).toISOString() : null,
          },
        });
        if (wasHistOpen) refreshHistRows(); // silently refresh the list behind the report
      } else {
        mockRetryCtxRef.current = ctx;
        setResultsView({ kind: "error", error: (res && res.error) || null, canRetry: (res && res.error) !== "too_short" });
      }
    },
    [histOpen, refreshHistRows]
  );

  const mockWrapUp = useCallback(
    async (secs: number) => {
      const id = mockIdRef.current;
      const transcript = mockTranscriptRef.current.slice();
      mockActiveRef.current = false;
      mockIdRef.current = null;
      mockTranscriptRef.current = [];
      const eng = engineRef.current;
      const blob = eng ? await eng.stopRecorder() : null;
      if (!id) return;
      try { await mockFinish(id, secs, transcript.length ? transcript : null); } catch {}
      if (secs < 120) {
        if (secs > 30) addMsg("sys", "The mock ended before 2 minutes, so it does NOT count as today's attempt. Start again whenever you're ready.");
        return;
      }
      setHistOpen(false);
      setResultsView({ kind: "loading" });
      let recPath: string | null = null;
      if (blob && blob.size > 2000 && mockRecConsentRef.current) {
        try { recPath = await mockUploadRecording(id, blob); } catch {}
      }
      const set = mockSetRef.current;
      const questions: MockQuestions | null = set ? { id: set.id, part1: set.part1, part2: set.part2, part3: set.part3 } : null;
      const createdAt = new Date().toISOString();
      lastGradeCtxRef.current = { id, transcript, secs, recording_path: recPath, created_at: createdAt, questions };
      let res = null;
      try { res = await mockFeedback(id, transcript, secs, questions); } catch {}
      if (res && res.ok) {
        mockRetryCtxRef.current = null;
        setResultsView({
          kind: "report",
          m: {
            id,
            created_at: createdAt,
            duration_secs: secs,
            feedback: res.feedback || null,
            scores: res.scores || null,
            recording_path: recPath,
            recording_expires_at: recPath ? new Date(Date.now() + 3 * 864e5).toISOString() : null,
          },
        });
      } else {
        mockRetryCtxRef.current = lastGradeCtxRef.current;
        setResultsView({ kind: "error", error: (res && res.error) || null, canRetry: (res && res.error) !== "too_short" });
      }
    },
    [addMsg]
  );

  /* ---- finish / end call ---- */
  const finishCall = useCallback(() => {
    if (cleanedRef.current) return; // already torn down for this call
    cleanedRef.current = true;
    stopTimer();
    keepAlive(false);
    p2ClearWake();
    if (maxTimerRef.current) { clearTimeout(maxTimerRef.current); maxTimerRef.current = null; }
    setMode(null);
    setCallState("idle");
    callStateRef.current = "idle";
    setMutedState(false);
    setStatusText("Ready");
    setCap("Tap to start a voice conversation");
    if (startedRef.current) divider("Call ended");
    saveConv(); // owner: keep this conversation so it can be continued later
    convLogRef.current = [];
    resumeCtxRef.current = null;
    removePart2Card();
    const wasMock = mockActiveRef.current;
    const mockSecs = callStartRef.current ? Math.round((Date.now() - callStartRef.current) / 1000) : 0;
    if (wasMock) mockWrapUp(mockSecs); // grade + upload recording (async)
    const eng = engineRef.current;
    engineRef.current = null;
    if (eng) eng.end(); // idempotent
    if (callStartRef.current) {
      const secs = Math.round((Date.now() - callStartRef.current) / 1000);
      callStartRef.current = 0;
      if (!wasMock) {
        // a finished coaching-review / discussion call: the next call is a normal session
        if (coachContextRef.current) coachContextRef.current = "";
        if (discussVideoRef.current) discussVideoRef.current = null;
        if (secs > 0) speakingLog(secs).then(refreshQuota);
        else refreshQuota();
      }
    }
  }, [stopTimer, setCap, divider, saveConv, removePart2Card, mockWrapUp, refreshQuota, p2ClearWake]);

  const endCall = useCallback(async () => {
    const eng = engineRef.current;
    if (!eng) { finishCall(); return; }
    await eng.end(); // fires onClose → finishCall
  }, [finishCall]);

  /* ---- start a call ---- */
  const makeEngine = useCallback((): SpeakingEngine => {
    const eng = new SpeakingEngine({
      onOpen: () => {
        setCallState("live");
        callStateRef.current = "live";
        setMode("listening");
        startTimer();
        keepAlive(true, () => callStateRef.current === "live");
        callStartRef.current = Date.now();
        setCap("Listening…", true);
      },
      onTurn: (role, text) => {
        if (role === "ai") lastAiRef.current = Date.now();
        addMsg(role, text);
      },
      onMode: (m) => {
        const p2Muted = p2PhaseRef.current === "speak" && p2MuteFromRef.current && Date.now() >= p2MuteFromRef.current;
        setMode(m);
        if (m === "speaking" && !p2Muted) setCap("Coach is speaking", true);
        else setCap("Listening…", true);
      },
      onError: (msg) => addMsg("sys", msg),
      onClose: () => finishCall(),
      isAgentAudioMuted: () =>
        p2PhaseRef.current === "speak" && !!p2MuteFromRef.current && Date.now() >= p2MuteFromRef.current,
    });
    return eng;
  }, [addMsg, finishCall, setCap, startTimer]);

  const learnerVars = useCallback((): LearnerVars => {
    return buildVars({
      name: v.user?.name || null,
      xp: v.state.xp,
      streak: v.state.streak,
      plan: v.state.plan,
      level: v.level(),
      wordsLearned: v.studiedCount(),
    });
  }, [v]);

  const startCall = useCallback(async (): Promise<boolean> => {
    if (engineRef.current || callStateRef.current !== "idle") return false;
    let q = quotaRef.current;
    if (!q) { await refreshQuota(); q = quotaRef.current; }
    if (!q || !q.ok || (q.remaining || 0) <= 0) {
      // no minutes left, not a paid plan, or not signed in
      if (!q || !q.ok) setGateKind("signin");
      else renderGate(q);
      setLocked(true);
      return false;
    }
    // One call is capped at 8 minutes for everyone.
    const maxSeconds = Math.min(480, Math.max(1, q.remaining || 0));
    setCallState("connecting");
    callStateRef.current = "connecting";
    setStatusText("Connecting…");
    setCap("Connecting to your coach…");
    const vars = learnerVars();
    const resuming = !!resumeCtxRef.current && convLogRef.current.length > 0;
    const prompt =
      flamonaPrompt(vars, {
        accent: accentRef.current,
        mood: moodRef.current,
        isOwner: isOwnerRef.current,
        coachContext: coachContextRef.current || undefined,
        discussVideo: discussVideoRef.current,
      }) +
      (resuming ? resumeTail(convLogRef.current) : "") +
      projectTail(projectPromptRef.current);
    const kickoff = kickoffText({
      mockActive: false,
      mockRecConsent: false,
      discussVideo: discussVideoRef.current,
      coachContext: coachContextRef.current || undefined,
      resuming,
      mood: moodRef.current,
      isOwner: isOwnerRef.current,
    });
    cleanedRef.current = false;
    const eng = makeEngine();
    engineRef.current = eng;
    eng.setVolume(volume / 100);
    const ok = await eng.connect({ systemPrompt: prompt, voiceName: gemVoiceRef.current, kickoff });
    if (!ok) {
      engineRef.current = null;
      finishCall();
      return false;
    }
    maxTimerRef.current = setTimeout(() => {
      addMsg("sys", "You’ve reached your speaking limit for now.");
      endCall();
    }, maxSeconds * 1000);
    return true;
  }, [refreshQuota, renderGate, setCap, learnerVars, makeEngine, finishCall, addMsg, endCall, volume]);

  /* ---- start the mock call ---- */
  const startMockCall = useCallback(async () => {
    if (engineRef.current || callStateRef.current === "connecting") return;
    const mq = await mockQuota();
    if (!mq || !mq.ok) { addMsg("sys", "Please sign in to take a mock test."); return; }
    if (!mq.can_start) { addMsg("sys", "You've already taken today's mock test. One mock per day — come back tomorrow!"); return; }
    const set = findMockSet(mockSetId) || randomMockSet();
    if (!set) { addMsg("sys", "The mock question bank failed to load — please refresh the page."); return; }
    const st = await mockStart(set.part2.title);
    if (!st || !st.ok || !st.id) {
      addMsg("sys", st && st.error === "daily_limit"
        ? "You've already taken today's mock test — come back tomorrow!"
        : "Could not start the mock. Please try again.");
      return;
    }
    mockIdRef.current = st.id;
    mockSetRef.current = set;
    mockActiveRef.current = true;
    mockTranscriptRef.current = [];
    mockOfferShownRef.current = false;
    removePart2Card();
    setCallState("connecting");
    callStateRef.current = "connecting";
    setStatusText("Connecting…");
    setCap("Starting your mock test…");
    addMsg(
      "sys",
      "🎓 IELTS Speaking Mock Test — " +
        (mockPartsRef.current === "1" ? "Part 1 only." : mockPartsRef.current === "2" ? "Parts 1 and 2." : "full test, all 3 parts.") +
        (mockRecConsentRef.current ? " Recording is ON." : " Recording is off.")
    );
    const vars = learnerVars();
    const prompt = examinerPrompt(set, vars, mockPartsRef.current, accentRef.current);
    const kickoff = kickoffText({
      mockActive: true,
      mockRecConsent: mockRecConsentRef.current,
      mood: moodRef.current,
      isOwner: isOwnerRef.current,
    });
    cleanedRef.current = false;
    const eng = makeEngine();
    engineRef.current = eng;
    eng.setVolume(volume / 100);
    const ok = await eng.connect({ systemPrompt: prompt, voiceName: gemVoiceRef.current, kickoff, mock: true });
    if (!ok) {
      engineRef.current = null;
      finishCall();
      return;
    }
    if (mockRecConsentRef.current) eng.startRecorder(); // record the whole mock (mic + examiner)
    maxTimerRef.current = setTimeout(() => {
      addMsg("sys", "⏱ 20 minutes are up — the mock test is over. Preparing your results…");
      endCall();
    }, MOCK_MAX_SECONDS * 1000);
  }, [addMsg, removePart2Card, setCap, learnerVars, makeEngine, finishCall, endCall, volume, mockSetId]);

  /* ---- ?coach= and ?discuss= init flows ---- */
  const initDoneRef = useRef(false);
  useEffect(() => {
    if (!v.ready || initDoneRef.current) return;
    initDoneRef.current = true;
    (async () => {
      if (discussId) {
        setMockMode(false);
        lsSet("vw_mock_mode", "0");
        const { data } = await invokeEdge<{ ok?: boolean; video?: Record<string, unknown> }>("listening_api", { action: "get", id: discussId });
        if (!data || !data.ok || !data.video) {
          addMsg("sys", "Could not load that video to discuss — start a normal session instead.");
          return;
        }
        const row = data.video as {
          id?: string; title?: string; level?: string; duration_secs?: number;
          summary?: string; description?: string; transcript?: { text?: string }[] | null;
        };
        const tx = (Array.isArray(row.transcript) ? row.transcript.map((s) => s && s.text).filter(Boolean).join(" ") : "").slice(0, 15000);
        const mins = row.duration_secs ? Math.max(1, Math.round(row.duration_secs / 60)) + " minutes" : "";
        discussVideoRef.current = {
          id: row.id || discussId,
          title: row.title || "the video",
          level: row.level || "Intermediate",
          duration: mins,
          description: String(row.summary || row.description || "").slice(0, 600),
          transcript: tx,
        };
        addMsg("sys", `8-minute discussion: Flamona has read the transcript of “${row.title || "this video"}”. Calling…`);
        setCap(`Calling Flamona to discuss “${row.title || "this video"}”…`, true);
        try { await startCall(); } catch {} // auto-dial — the learner already pressed Discuss
        return;
      }
      if (coachId) {
        const m = await mockGet(coachId);
        if (!m || !m.feedback) {
          addMsg("sys", "Could not load that mock result to practise — start a normal session instead.");
          return;
        }
        coachContextRef.current = buildCoachContext(m);
        setMockMode(false);
        lsSet("vw_mock_mode", "0");
        const bn = m.scores && m.scores.overall != null ? m.scores.overall : m.feedback.overall;
        setCap("Reviewing your mock" + (bn != null ? ` (band ${bn})` : "") + " with Flamona — tap the call button to start");
        addMsg("sys", "Coaching session ready: Flamona will help you raise your band from this mock. Tap the call button to begin.");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.ready, coachId, discussId]);

  /* ---- global listeners ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (resultsView.kind !== "closed") { setResultsView({ kind: "closed" }); return; }
      if (histOpen) { setHistOpen(false); return; }
      if (consentOpen) return; // consent needs an explicit choice
      if (callStateRef.current === "live") endCall();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [resultsView.kind, histOpen, consentOpen, endCall]);

  useEffect(() => {
    const onVis = () => {
      if (callStateRef.current !== "live") return;
      if (document.visibilityState === "visible") {
        if (!hasWakeLock()) keepAlive(true, () => callStateRef.current === "live");
        keepAliveResume(engineRef.current);
        return;
      }
      [250, 1200, 3000].forEach((ms) =>
        setTimeout(() => {
          if (!document.hidden || callStateRef.current !== "live") return;
          keepAliveResume(engineRef.current);
        }, ms)
      );
    };
    document.addEventListener("visibilitychange", onVis);
    const onUnload = () => { try { engineRef.current?.end(); } catch {} };
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, []);

  /* teardown on unmount */
  useEffect(() => {
    return () => {
      try { engineRef.current?.end(); } catch {}
      keepAlive(false);
      if (timerIvRef.current) clearInterval(timerIvRef.current);
      if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
      if (p2PrepIvRef.current) clearInterval(p2PrepIvRef.current);
      if (p2SpeakIvRef.current) clearInterval(p2SpeakIvRef.current);
      if (p2PendingToRef.current) clearTimeout(p2PendingToRef.current);
    };
  }, []);

  /* Coming in from the mock centre, the setup card opens by itself — the
     learner pressed "Start" there and should not have to find a second
     button here. The card itself still asks: it carries the recording
     consent and the choice of parts, which are theirs to make. */
  const autoOpened = useRef(false);
  useEffect(() => {
    if (!autoMock || autoOpened.current) return;
    autoOpened.current = true;
    setMockMode(true);
    const t = setTimeout(() => setConsentOpen(true), 350);
    return () => clearTimeout(t);
  }, [autoMock]);

  /* ---- UI actions ---- */
  const onCallButton = () => {
    if (callState === "live") endCall();
    else if (callState === "idle") {
      if (mockMode) setConsentOpen(true);
      else startCall();
    }
  };
  const onMute = () => {
    const next = !muted;
    setMutedState(next);
    engineRef.current?.setMicMuted(next);
  };
  const onVolume = (val: number) => {
    setVolumeState(val);
    engineRef.current?.setVolume(val / 100);
  };
  const setMoodPersist = (m: Mood) => {
    const mm = MOODS.includes(m) ? m : "normal";
    setMood(mm);
    lsSet("vw_speak_mood", mm);
    if (callStateRef.current === "live") addMsg("sys", "The new mood takes effect on your next call.");
  };
  const onSubmitText = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    addMsg("user", text);
    // a "mock" request just opened the consent window — don't also start a casual call
    if (consentOpenRef.current && !engineRef.current) return;
    if (!engineRef.current) {
      const ok = await startCall();
      if (ok) setTimeout(() => engineRef.current?.sendText(text), 400);
    } else {
      engineRef.current.sendText(text);
    }
  };
  const clearTranscript = () => {
    setItems([]);
    startedRef.current = false;
    lastMsgRef.current = { role: "", text: "", t: 0 };
    setConvMeta("Live transcript");
    convLogRef.current = [];
    resumeCtxRef.current = null;
  };
  const toggleTheme = () => {
    const dark = !document.documentElement.classList.contains("dark");
    v.applyTheme(dark ? "dark" : "light");
    setIsDark(dark);
  };
  const onAgreeMock = async () => {
    setAgreeBusy(true);
    try {
      setConsentOpen(false);
      if (callStateRef.current === "live" || callStateRef.current === "connecting") await endCall();
      await startMockCall();
    } finally {
      setAgreeBusy(false);
    }
  };
  const resumeConv = (id: string) => {
    const en = histLoad().find((x) => x.id === id);
    if (!en) return;
    if (callStateRef.current !== "idle") { addMsg("sys", "End the current call first, then pick a conversation to continue."); return; }
    setItems([]);
    lastMsgRef.current = { role: "", text: "", t: 0 };
    convLogRef.current = en.msgs.slice();
    resumeCtxRef.current = { id: en.id };
    const painted: ChatItem[] = [{ kind: "div", text: "Earlier conversation" }];
    en.msgs.forEach((m) => painted.push({ kind: "msg", role: m.role, text: m.text }));
    painted.push({ kind: "div", text: "Continuing…" });
    setItems(painted);
    startedRef.current = true;
    scrollDown();
    setConvMeta("Resumed conversation");
    setConvHistOpen(false);
    startCall(); // reconnect straight away — Flamona picks up where she stopped
  };

  /* recording helpers shared by results + history */
  const playRec = useCallback(async (path: string) => mockRecordingUrl(path), []);
  const downloadRec = useCallback(async (path: string) => {
    const url = await mockRecordingUrl(path);
    if (!url) { alert("The recording is no longer available (recordings are kept for 3 days)."); return; }
    try {
      const resp = await fetch(url);
      const blob = await resp.blob();
      const ext = blob.type.indexOf("mp4") > -1 ? "mp4" : blob.type.indexOf("mpeg") > -1 ? "mp3" : "webm";
      const obj = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = obj;
      a.download = "mock-recording." + ext;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(obj), 4000);
    } catch {
      const a = document.createElement("a");
      a.href = url;
      a.download = "mock-recording.webm";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }, []);
  const deleteRec = useCallback(async (id: string, path: string) => {
    await mockDeleteRecording(id, path);
    refreshHistRows();
  }, [refreshHistRows]);

  const isOwner = v.ready && v.isOwner();
  const discussing = !!discussVideoRef.current || !!discussId;

  /* =============================== render =============================== */
  return (
    <main
      className="flex flex-col bg-paper overflow-hidden h-[100dvh]"
      data-state={callState}
      data-mode={mode || undefined}
    >
      <style>{`
        @keyframes sp-sdot-pulse { 0%,100% { opacity:.35; } 50% { opacity:1; } }
        @keyframes sp-btn-pulse {
          0% { box-shadow: 0 16px 36px rgba(0,0,0,.28), 0 0 0 0 color-mix(in srgb, var(--ink) 34%, transparent); }
          70%, 100% { box-shadow: 0 16px 36px rgba(0,0,0,.28), 0 0 0 20px transparent; }
        }
        .sp-live-pulse { animation: sp-btn-pulse 2.4s ease-out infinite; }
        .sp-dot-pulse { animation: sp-sdot-pulse 1s ease-in-out infinite; }
        @keyframes sp-shim { to { background-position: -200% 0; } }
        .sp-shimmer {
          background: linear-gradient(90deg, var(--ink-4) 30%, var(--ink) 50%, var(--ink-4) 70%);
          background-size: 200% 100%;
          -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: sp-shim 2.4s linear infinite;
        }
        @media (hover:hover) and (pointer:fine) {
          main[data-state="live"] .sp-dock { opacity: 0; transition: opacity .9s ease; }
          main[data-state="live"] .sp-dock:hover, main[data-state="live"] .sp-dock:focus-within { opacity: 1; transition: opacity .3s ease; }
        }
        .sp-msg-in { animation: fade-up .32s cubic-bezier(.2,.7,.2,1) both; }
        .sp-hl { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; font-weight: 600; }
      `}</style>

      {/* ================= top bar ================= */}
      <header className="h-[48px] flex-none flex items-center justify-between px-3 sm:px-4 border-b border-line bg-paper relative z-20">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href={discussing ? "/listening" : "/dashboard"}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium px-2.5 py-2 rounded-[10px] hover:bg-paper-2 transition-colors"
          >
            {I.back}
            <span className="hidden sm:inline">{discussing ? "Back to videos" : "Back"}</span>
          </Link>
          <span className="hidden sm:block w-px h-[22px] bg-line flex-none" />
          <span className="hidden md:block font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-3">Speaking practice</span>
        </div>
        <div className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center gap-2.5">
          <b className="font-display text-[15px] font-bold tracking-tightest">Flamona</b>
          <span className="w-[3px] h-[3px] rounded-full bg-ink-4" />
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 bg-paper-2 border border-line rounded-full px-3 py-1">
            <span
              className={"w-[7px] h-[7px] rounded-full " + (callState === "connecting" ? "sp-dot-pulse" : "") + (mode === "speaking" ? " sp-dot-pulse" : "")}
              style={{ background: callState === "live" ? "var(--ink)" : callState === "connecting" ? "var(--ink-2)" : "var(--ink-4)" }}
            />
            {discussing ? "Video discussion" : "Coach"}
          </span>
        </div>
        <div className="flex items-center gap-0.5 sm:gap-1.5">
          {/* mock mode toggle */}
          {!discussing && (
            <button
              onClick={() => {
                const next = !mockMode;
                setMockMode(next);
                lsSet("vw_mock_mode", next ? "1" : "0");
                if (callStateRef.current === "idle") {
                  if (next) setCap("Mock mode — tap call to begin today's IELTS mock");
                  else renderGate(quotaRef.current);
                }
              }}
              title="Mock exam mode — start today's IELTS mock with one tap"
              aria-label="Toggle mock exam mode"
              className={
                "inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[.14em] uppercase border rounded-full px-3 py-[7px] transition-colors " +
                (mockMode ? "bg-ink text-inv border-ink" : "border-line text-ink-2 hover:bg-paper-2 hover:text-ink")
              }
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "currentColor", opacity: mockMode ? 1 : 0.55 }} />
              <span className="hidden sm:inline">Mock</span>
            </button>
          )}
          {/* OWNER: saved conversations */}
          {isOwner && (
            <div className="relative">
              <button
                className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center text-ink-2 hover:bg-paper-2 hover:text-ink transition-colors"
                title="Conversation history — continue a call"
                aria-label="Conversation history"
                onClick={() => { setConvHist(histLoad()); setConvHistOpen((o) => !o); }}
              >
                {I.hist}
              </button>
              {convHistOpen && (
                <div className="absolute top-full right-0 mt-2 w-[300px] max-h-[340px] overflow-y-auto card p-2 z-30 shadow-lift">
                  {!convHist.length ? (
                    <div className="text-ink-3 text-[13px] text-center py-4">No saved conversations yet.<br />Finished calls will appear here.</div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between px-2.5 pt-1.5 pb-1">
                        <span className="label">Continue a conversation</span>
                        <button className="text-[11px] text-ink-4 hover:text-bad px-1.5" onClick={() => { histSave([]); setConvHist([]); }}>
                          Clear all
                        </button>
                      </div>
                      {convHist.map((en) => {
                        const d = new Date(en.t);
                        const when = d.toLocaleDateString() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
                        return (
                          <div key={en.id} className="flex items-center gap-0.5">
                            <button className="flex-1 min-w-0 text-left px-2.5 py-2 rounded-[10px] text-[13.5px] leading-snug hover:bg-paper-2 transition-colors" onClick={() => resumeConv(en.id)}>
                              <span className="block truncate">{en.title}</span>
                              <small className="block text-ink-4 text-[11px] mt-0.5">{when} · {en.msgs.length} turns — tap to continue</small>
                            </button>
                            <button
                              className="flex-none w-7 h-7 rounded-lg text-ink-4 text-[18px] leading-none hover:text-bad transition-colors"
                              aria-label="Delete"
                              onClick={() => { histSave(histLoad().filter((x) => x.id !== en.id)); setConvHist(histLoad()); }}
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
          {/* mock history */}
          {!discussing && (
            <button
              className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center text-ink-2 hover:bg-paper-2 hover:text-ink transition-colors"
              title="Mock history"
              aria-label="Mock history"
              onClick={() => { setHistOpen(true); refreshHistRows(true); }}
            >
              {I.clock}
            </button>
          )}
          {/* viz style */}
          <button
            className="w-9 h-9 rounded-[10px] hidden sm:inline-flex items-center justify-center text-ink-2 hover:bg-paper-2 hover:text-ink transition-colors"
            title={"Animation style: " + vizStyle}
            aria-label="Change animation style"
            onClick={() => {
              const next = VIZ_STYLES[(VIZ_STYLES.indexOf(vizStyle) + 1) % VIZ_STYLES.length];
              setVizStyle(next);
              lsSet("vw_viz_style", next);
            }}
          >
            {I.activity}
          </button>
          {/* theme */}
          <button
            className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center text-ink-2 hover:bg-paper-2 hover:text-ink transition-colors"
            title="Dark / light"
            aria-label="Toggle dark and light theme"
            onClick={toggleTheme}
          >
            {isDark ? I.sun : I.moon}
          </button>
          {/* transcript toggle */}
          <button
            className={"w-9 h-9 rounded-[10px] inline-flex items-center justify-center transition-colors " + (ttHidden ? "bg-paper-2 text-ink" : "text-ink-2 hover:bg-paper-2 hover:text-ink")}
            title={ttHidden ? "Show transcript" : "Hide transcript"}
            aria-label="Show or hide transcript"
            onClick={() => {
              const next = !ttHidden;
              setTtHidden(next);
              lsSet("vw_speak_tt", next ? "0" : "1");
            }}
          >
            {ttHidden ? I.eyeOff : I.eyeOn}
          </button>
          {/* status */}
          <span className="inline-flex items-center gap-2 font-mono text-[12px] text-ink-3 pl-2 pr-1 sm:px-3 py-2">
            <span
              className={"w-2 h-2 rounded-full transition-all " + (callState === "connecting" ? "sp-dot-pulse" : "")}
              style={{
                background: callState === "live" ? "var(--ink)" : callState === "connecting" ? "var(--ink-2)" : "var(--ink-4)",
                boxShadow: callState === "live" ? "0 0 0 3px color-mix(in srgb, var(--ink) 18%, transparent)" : undefined,
              }}
            />
            <span className="hidden min-[380px]:inline">{statusText}</span>
          </span>
        </div>
      </header>

      {/* ================= main split ================= */}
      <div className="flex-1 flex min-h-0 flex-col md:flex-row">
        {/* LEFT: stage */}
        <section
          className="relative flex flex-col items-center justify-center gap-6 sm:gap-7 overflow-hidden order-2 md:order-1 flex-none md:flex-1 border-t md:border-t-0 border-line py-3 md:py-0"
          style={{ background: "repeating-linear-gradient(-45deg, color-mix(in srgb, var(--line) 40%, transparent) 0 1px, transparent 1px 22px)" }}
        >
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(130% 90% at 50% 34%, transparent 40%, var(--paper) 92%)" }} />
          <div className={"relative z-[2] flex-col items-center gap-5 sm:gap-7 w-[min(560px,78%)] " + (ttHidden ? "flex" : "hidden md:flex")}>
            <Visualizer engineRef={engineRef} style={vizStyle} callState={callState} mode={mode} />
            <div className="font-mono text-[12px] tracking-[.04em] text-ink-3 min-h-4 text-center">
              {caption.shimmer ? <span className="sp-shimmer">{caption.text}</span> : caption.text}
            </div>
          </div>

          {/* call dock */}
          <div className="sp-dock relative z-[16] flex items-center gap-4 md:gap-[18px]">
            <div className="relative">
              <button
                className="w-[46px] h-[46px] md:w-[52px] md:h-[52px] rounded-full bg-surface border border-line text-ink-2 grid place-items-center shadow-soft hover:text-ink hover:border-line-strong hover:-translate-y-px transition-all"
                aria-label="Voice settings"
                title="Voice settings"
                onClick={(e) => { e.stopPropagation(); setSettingsOpen((o) => !o); }}
              >
                {I.gear}
              </button>
              {settingsOpen && (
                <div className="absolute bottom-[calc(100%+12px)] left-0 md:left-1/2 md:-translate-x-1/2 w-[240px] card p-4 z-30 shadow-lift" onClick={(e) => e.stopPropagation()}>
                  <h4 className="label mb-3">Voice settings</h4>
                  <div className="flex items-center justify-between gap-2.5 mb-2">
                    <span className="text-[13px] text-ink-2">Agent volume</span>
                    <b className="font-mono text-[12px]">{volume}%</b>
                  </div>
                  <input type="range" min={0} max={100} value={volume} onChange={(e) => onVolume(Number(e.target.value))} className="w-full cursor-pointer" style={{ accentColor: "var(--ink)" }} />
                  <div className="mt-3.5 flex flex-col gap-1.5">
                    <span className="text-[13px] text-ink-2">Accent</span>
                    <select
                      className="w-full px-2.5 py-2 rounded-[10px] border border-line bg-paper text-ink text-[13px] cursor-pointer"
                      value={accent}
                      onChange={(e) => {
                        const a: Accent = e.target.value === "american" ? "american" : "british";
                        setAccent(a);
                        lsSet("vw_speak_accent", a);
                        if (callStateRef.current === "live") addMsg("sys", "The new accent takes effect on your next call.");
                      }}
                    >
                      <option value="british">British 🇬🇧</option>
                      <option value="american">American 🇺🇸</option>
                    </select>
                  </div>
                  <div className="mt-3.5 flex flex-col gap-1.5">
                    <span className="text-[13px] text-ink-2">Voice</span>
                    <select
                      className="w-full px-2.5 py-2 rounded-[10px] border border-line bg-paper text-ink text-[13px] cursor-pointer"
                      value={gemVoice}
                      onChange={(e) => {
                        const gv = (GEM_VOICES as readonly string[]).includes(e.target.value) ? e.target.value : "Kore";
                        setGemVoice(gv);
                        lsSet("vw_gem_voice", gv);
                        if (callStateRef.current === "live") addMsg("sys", "The new voice takes effect on your next call.");
                      }}
                    >
                      {GEM_VOICES.map((gv) => (
                        <option key={gv} value={gv}>{GEM_VOICE_LABELS[gv] || gv}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-3.5 flex flex-col gap-1.5">
                    <span className="text-[13px] text-ink-2">Mood</span>
                    <select
                      className="w-full px-2.5 py-2 rounded-[10px] border border-line bg-paper text-ink text-[13px] cursor-pointer"
                      value={mood}
                      onChange={(e) => {
                        const want = (MOODS as readonly string[]).includes(e.target.value) ? (e.target.value as Mood) : "normal";
                        if (want === "angry") { setAngryWarnOpen(true); return; } // warn EVERY time
                        setMoodPersist(want);
                      }}
                    >
                      <option value="normal">Normal 🙂</option>
                      <option value="angry">Angry 😡</option>
                      <option value="sad">Sad 😢</option>
                      <option value="therapist">Therapist 🫂</option>
                      {isOwner && <option value="sat">SAT teacher 🎓</option>}
                    </select>
                  </div>
                  <div className="text-[11.5px] text-ink-4 leading-relaxed mt-2.5">
                    Speak naturally — Flamona listens while you talk and replies out loud in the accent you choose. Use headphones for the clearest audio.
                  </div>
                </div>
              )}
            </div>

            <button
              className={
                "w-[58px] h-[58px] md:w-[72px] md:h-[72px] rounded-full grid place-items-center text-inv bg-ink transition-transform hover:-translate-y-0.5 hover:scale-[1.04] active:scale-[.96] " +
                (callState === "live" ? "sp-live-pulse" : "") +
                (callState === "connecting" ? " pointer-events-none" : "")
              }
              style={{ boxShadow: "0 16px 36px rgba(0,0,0,.28)" }}
              aria-label={callState === "live" ? "End call" : callState === "connecting" ? "Connecting" : "Start call"}
              onClick={onCallButton}
            >
              {callState === "connecting" ? I.spin : callState === "live" ? I.end : I.phone}
            </button>

            <button
              className={
                "w-[46px] h-[46px] md:w-[52px] md:h-[52px] rounded-full border grid place-items-center shadow-soft transition-all " +
                (muted ? "bg-ink text-inv border-ink" : "bg-surface border-line text-ink-2 hover:text-ink hover:border-line-strong hover:-translate-y-px")
              }
              disabled={callState !== "live"}
              style={callState !== "live" ? { opacity: 0.4, pointerEvents: "none" } : undefined}
              aria-label={muted ? "Unmute microphone" : "Mute microphone"}
              title={muted ? "Muted" : "Mute"}
              onClick={onMute}
            >
              {muted ? I.micOff : I.mic}
            </button>
          </div>
        </section>

        {/* RIGHT: transcript */}
        {!ttHidden && (
          <aside className="order-1 md:order-2 flex-1 md:flex-none md:w-[min(42%,580px)] md:border-l border-line flex flex-col min-h-0 bg-surface">
            <div className="flex-none px-4 md:px-5 py-3 md:py-3.5 border-b border-line flex items-center justify-between">
              <div>
                <div className="font-display text-[15px] font-bold tracking-tightest">Conversation</div>
                <small className="label block mt-0.5 normal-case tracking-[.1em] text-[9.5px]">{convMeta}</small>
              </div>
              <button className="text-[12.5px] text-ink-3 px-2.5 py-1.5 rounded-lg hover:bg-paper-2 hover:text-ink transition-colors" onClick={clearTranscript}>
                Clear
              </button>
            </div>
            <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5 flex flex-col gap-3.5">
              {!hasMsgs && (
                <div className="m-auto text-center text-ink-3 flex flex-col items-center gap-3.5 max-w-[230px]">
                  <div className="w-[46px] h-[46px] rounded-[13px] border border-line grid place-items-center bg-paper-2 text-ink-2">{I.chat}</div>
                  <p className="text-[14px] leading-relaxed">Call or send a message to start a new conversation.</p>
                </div>
              )}
              {items.map((it, i) => {
                if (it.kind === "div") {
                  return <div key={i} className="self-center label text-ink-4 py-0.5 sp-msg-in">{it.text}</div>;
                }
                if (it.role === "sys") {
                  return (
                    <div key={i} className="self-center max-w-full sp-msg-in">
                      <div className="text-[13px] text-center text-ink-2 bg-paper-2 border border-line rounded-[12px] px-3.5 py-2.5">{it.text}</div>
                    </div>
                  );
                }
                const isAi = it.role === "ai";
                const parts = highlightParts(it.text, vocab);
                return (
                  <div key={i} className={"flex gap-2.5 max-w-[90%] sp-msg-in " + (isAi ? "self-start" : "self-end flex-row-reverse")}>
                    {isAi && <div className="w-[27px] h-[27px] rounded-lg flex-none grid place-items-center mt-px bg-ink text-inv">{I.wave}</div>}
                    <div
                      className={
                        "text-[14.5px] leading-relaxed px-3.5 py-2.5 " +
                        (isAi ? "bg-paper-2 text-ink rounded-[15px] rounded-tl-[5px]" : "bg-ink text-inv rounded-[15px] rounded-tr-[5px]")
                      }
                    >
                      {parts.map((p, j) => (p.hl ? <mark key={j} className="sp-hl bg-transparent" style={{ color: "inherit" }}>{p.t}</mark> : <span key={j}>{p.t}</span>))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex-none px-3.5 py-3 border-t border-line">
              <form
                onSubmit={onSubmitText}
                className="flex items-end gap-2.5 bg-paper border-[1.5px] border-line rounded-[20px] py-2 pl-4 pr-2 focus-within:border-ink transition-colors"
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  placeholder="Send a message to start a chat"
                  autoComplete="off"
                  className="flex-1 border-none outline-none resize-none bg-transparent text-[14.5px] leading-normal text-ink max-h-[120px] py-1.5 placeholder:text-ink-4"
                  onChange={(e) => {
                    setInput(e.target.value);
                    const el = e.target;
                    el.style.height = "auto";
                    el.style.height = Math.min(120, el.scrollHeight) + "px";
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSubmitText(); }
                  }}
                />
                <button
                  type="submit"
                  className="flex-none w-[38px] h-[38px] rounded-full bg-ink text-inv grid place-items-center hover:-translate-y-px transition-transform disabled:opacity-30"
                  disabled={!input.trim()}
                  aria-label="Send"
                >
                  {I.send}
                </button>
              </form>
            </div>
          </aside>
        )}
      </div>

      {/* ================= Part 2 cue card / speak timer ================= */}
      {p2Ui && p2Ui.stage === "prep" && (
        <div className="fixed z-30 top-[82px] left-1/2 -translate-x-1/2 w-[560px] max-w-[calc(100vw-28px)] card p-6 shadow-lift animate-fade-up" style={{ borderColor: "var(--line-strong)" }}>
          <div className="flex items-center gap-2.5 mb-3">
            <span className="font-mono text-[10px] font-bold tracking-[.16em] uppercase text-inv bg-ink rounded-full px-2.5 py-1 flex-none">Part 2</span>
            <span className="label">Cue card</span>
          </div>
          <p className="font-display text-[20px] font-bold tracking-tightest leading-tight">{p2Ui.lead}</p>
          {!!p2Ui.bullets.length && (
            <>
              <div className="label mt-4 mb-2">You should say</div>
              <ul className="flex flex-col gap-2">
                {p2Ui.bullets.map((b, i) => (
                  <li key={i} className="relative pl-5 text-[14.5px] leading-relaxed">
                    <span className="absolute left-[3px] top-2 w-1.5 h-1.5 rounded-full bg-ink-4" />
                    {b}
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="mt-4 pt-3.5 border-t border-line">
            <div className="flex items-baseline justify-between gap-2.5">
              <span className="label">Preparation</span>
              <span className="font-mono text-[26px] font-bold tabular-nums leading-none">{p2fmt(p2Ui.left)}</span>
            </div>
            <div className="meter mt-2.5"><i style={{ width: Math.max(0, Math.min(100, (p2Ui.left / P2_PREP_SECS) * 100)) + "%" }} /></div>
          </div>
        </div>
      )}
      {p2Ui && p2Ui.stage === "speak" && (
        <>
          <div className="fixed z-30 left-1/2 bottom-[26px] -translate-x-1/2 flex items-center gap-3.5 card rounded-full px-5 py-2.5 shadow-lift" style={{ borderColor: "var(--line-strong)" }}>
            <span className="label">Speaking</span>
            <span className="font-mono text-[22px] font-bold tabular-nums leading-none min-w-[52px]">{p2fmt(p2Ui.left)}</span>
            <div className="meter w-[80px] sm:w-[120px]"><i style={{ width: Math.max(0, Math.min(100, (p2Ui.left / P2_SPEAK_SECS) * 100)) + "%" }} /></div>
          </div>
          <div
            className="fixed z-30 right-3 sm:right-5 bottom-[84px] sm:bottom-5 max-w-[210px] sm:max-w-[280px] card p-3.5 flex flex-col gap-2 shadow-lift cursor-pointer"
            style={{ borderColor: "var(--line-strong)" }}
            onClick={() => setP2Mini((m) => !m)}
            title="Tap to expand"
          >
            <span className="self-start font-mono text-[10px] font-bold tracking-[.16em] uppercase text-inv bg-ink rounded-full px-2.5 py-0.5">Part 2</span>
            <span className="font-display text-[15px] sm:text-[16px] font-bold leading-tight">{p2Ui.lead}</span>
            {p2Mini && !!p2Ui.bullets.length && (
              <>
                <span className="label mt-1">You should say</span>
                <ul className="flex flex-col gap-1">
                  {p2Ui.bullets.map((b, i) => (
                    <li key={i} className="relative pl-3.5 text-[12.5px] leading-snug text-ink-2">
                      <span className="absolute left-0.5 top-[7px] w-1 h-1 rounded-full bg-ink-4" />
                      {b}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      )}

      {/* ================= gate: upgrade / limit / sign-in ================= */}
      {locked && gateKind && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-6" style={{ background: "color-mix(in srgb, var(--paper) 82%, transparent)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
          <div className="card max-w-[430px] w-full text-center p-8 shadow-lift animate-fade-up">
            {gateKind === "signin" ? (
              <>
                <div className="label inline-block border border-line rounded-full px-3 py-1.5 mb-3.5">Sign in</div>
                <h2 className="font-display text-[23px] font-bold tracking-tightest">Please sign in</h2>
                <p className="text-ink-3 text-[14.5px] leading-relaxed mt-2.5 mb-5">Log in to your account to use Speaking.</p>
                <Link href="/auth" className="btn btn-primary">Log in</Link>
                <div className="mt-4"><Link href="/dashboard" className="text-[13px] text-ink-3 hover:text-ink">← Back to app</Link></div>
              </>
            ) : gateKind === "owner_only" ? (
              <>
                <div className="w-14 h-14 rounded-2xl bg-ink text-inv grid place-items-center text-[26px] mx-auto mb-4">♛</div>
                <div className="label inline-block border border-line rounded-full px-3 py-1.5 mb-3.5">Not enabled</div>
                <h2 className="font-display text-[23px] font-bold tracking-tightest">Speaking isn&apos;t enabled on your account</h2>
                <p className="text-ink-3 text-[14.5px] leading-relaxed mt-2.5 mb-5">
                  Live AI Speaking with Flamona is included from <b className="text-ink">Pro</b> upward. Choose a plan and it will be switched on for your account.
                </p>
                <Link href="/pricing" className="btn btn-primary">See plans</Link>
                <div className="mt-4"><Link href="/dashboard" className="text-[13px] text-ink-3 hover:text-ink">← Back to app</Link></div>
              </>
            ) : gateKind === "limit" ? (
              <>
                <div className="w-14 h-14 rounded-2xl bg-ink text-inv grid place-items-center text-[26px] mx-auto mb-4">◷</div>
                <div className="label inline-block border border-line rounded-full px-3 py-1.5 mb-3.5">Limit reached</div>
                <h2 className="font-display text-[23px] font-bold tracking-tightest">Your speaking minutes are used up</h2>
                <p className="text-ink-3 text-[14.5px] leading-relaxed mt-2.5 mb-5">
                  You’ve used your allowance for now. Get extra minutes at <b className="text-ink">3,000 so’m / minute</b> — top up to keep going, or your limit resets next week.
                </p>
                <Link href="/pricing" className="btn btn-primary">Get more minutes</Link>
                <div className="mt-4">
                  <button className="text-[13px] text-ink-3 hover:text-ink" onClick={() => { setLocked(false); setConsentOpen(true); }}>
                    🎓 You can still take today’s Mock test →
                  </button>
                </div>
                <div className="mt-2"><Link href="/dashboard" className="text-[13px] text-ink-3 hover:text-ink">← Back to app</Link></div>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-ink text-inv grid place-items-center text-[26px] mx-auto mb-4">♛</div>
                <div className="label inline-block border border-line rounded-full px-3 py-1.5 mb-3.5">Pro feature</div>
                <h2 className="font-display text-[23px] font-bold tracking-tightest">Speaking is a Pro feature</h2>
                <p className="text-ink-3 text-[14.5px] leading-relaxed mt-2.5 mb-5">
                  Practise real spoken English with Flamona, your AI coach. Choose <b className="text-ink">Pro</b> or <b className="text-ink">Ultra</b> to unlock live calls.
                </p>
                <Link href="/pricing" className="btn btn-primary">See plans</Link>
                <div className="mt-4"><Link href="/dashboard" className="text-[13px] text-ink-3 hover:text-ink">← Back to app</Link></div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================= angry-mood warning ================= */}
      <Overlay open={angryWarnOpen}>
        <div className="text-center">
          <div className="text-[36px] mb-2.5">😡</div>
          <h3 className="font-display text-[19px] font-bold tracking-tightest mb-2.5">Angry mode — warning</h3>
          <p className="text-ink-2 text-[14px] leading-relaxed mb-5">
            In this mode the AI plays an <b className="text-ink">extremely strict, loud, impatient drill-sergeant teacher</b> who barks at you and
            demands instant answers. It&apos;s just a tough-love character — but the tone is harsh. If that&apos;s not for you, don&apos;t turn it on.
          </p>
          <div className="flex gap-2.5">
            <button className="btn btn-ghost flex-1" onClick={() => setAngryWarnOpen(false)}>Cancel</button>
            <button className="btn btn-primary flex-1" onClick={() => { setAngryWarnOpen(false); setMoodPersist("angry"); }}>
              I understand &amp; accept
            </button>
          </div>
        </div>
      </Overlay>

      {/* ================= mock overlays ================= */}
      <MockConsent
        open={consentOpen}
        parts={mockParts}
        onParts={(p) => { setMockParts(p); lsSet("vw_mock_parts", p); }}
        rec={mockRecConsent}
        onRec={() => {
          const next = !mockRecConsent;
          setMockRecConsent(next);
          lsSet("vw_mock_rec", next ? "1" : "0");
        }}
        onCancel={() => setConsentOpen(false)}
        onAgree={onAgreeMock}
        busy={agreeBusy}
      />
      <MockResults
        view={resultsView}
        canRegen={resultsView.kind === "report" && !!lastGradeCtxRef.current && lastGradeCtxRef.current.id === resultsView.m.id}
        onRetry={() => retryGrading(mockRetryCtxRef.current)}
        onRegen={() => retryGrading(lastGradeCtxRef.current)}
        onClose={() => setResultsView({ kind: "closed" })}
        onPlayRecording={playRec}
        onDownloadRecording={downloadRec}
        onDeleteRecording={deleteRec}
      />
      <MockHistory
        open={histOpen}
        rows={histRows}
        loading={histLoading}
        onClose={() => setHistOpen(false)}
        onRegen={(r) =>
          retryGrading({
            id: r.id,
            transcript: r.transcript || [],
            secs: r.duration_secs || 0,
            recording_path: r.recording_path || null,
            created_at: r.created_at,
            questions: r.questions || null,
          })
        }
        onDeleteMock={async (id) => { await mockDelete(id); refreshHistRows(true); }}
        onPlayRecording={playRec}
        onDownloadRecording={downloadRec}
        onDeleteRecording={deleteRec}
      />

      {/* click-away for popovers */}
      {(settingsOpen || convHistOpen) && (
        <div className="fixed inset-0 z-[15]" onClick={() => { setSettingsOpen(false); setConvHistOpen(false); }} />
      )}
    </main>
  );
}
