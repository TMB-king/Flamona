// gen_shadow_instr — one-off generator: pre-builds coach instruction audio clips
// at the EXACT cache keys listen_tts uses (sha256(voice+'|'+text)), so the
// client's listen_tts calls are always instant cache hits. Idempotent — skips
// any clip that already exists.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const GKEY = (Deno.env.get('GEMINI_API_KEY') || '').trim();
const BUCKET = 'article-audio';
const MODEL = 'gemini-2.5-flash-preview-tts';
const RATE = 24000;
const VOICE = 'Kore';
// MUST stay byte-identical to the constants in listening.html
const TEXTS = [
  "Welcome to shadowing practice! First, make sure you're wearing your Bluetooth headphones, so the microphone hears only your voice. Here's the plan: you'll read along with the video three times first — just watch and read the words. Then the real shadowing begins: the same part, three rounds, with live mistake colors, and your voice will be recorded from your microphone. Try to beat your score each round. Good luck!",
  "Time to check! You have one minute. Type everything you heard into the box, or upload a clear photo of your handwritten transcript right now. When the timer ends, I will check your work automatically. Good luck!",
  "Time to fill the gaps! Type the missing word into every box — exactly what you heard. When the timer ends, I will check your answers automatically. Good luck!"
];

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return a;
}
function wavHeader(dataLen: number, rate: number): Uint8Array {
  const buf = new ArrayBuffer(44);
  const v = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + dataLen, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, dataLen, true);
  return new Uint8Array(buf);
}
async function sha(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (_req) => {
  try {
    if (!GKEY) return new Response(JSON.stringify({ ok: false, error: 'no_gemini_key' }), { status: 500 });
    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const out: any[] = [];
    for (const TEXT of TEXTS) {
      const norm = TEXT.replace(/\s+/g, ' ').trim().slice(0, 600);
      const hash = await sha(VOICE + '|' + norm);
      const key = 'listen/' + hash + '.wav';
      const { data: files } = await admin.storage.from(BUCKET).list('listen', { limit: 1, search: hash + '.wav' });
      if ((files || []).some((f: any) => f.name === hash + '.wav')) { out.push({ key, cached: true }); continue; }
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GKEY}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Speak this warmly and clearly, like a friendly, upbeat English coach giving quick instructions, at a natural pace: ' + norm }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
        }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok) { out.push({ key, error: 'gemini_' + r.status }); continue; }
      const part = (j?.candidates?.[0]?.content?.parts || []).find((p: any) => p.inlineData?.data);
      if (!part) { out.push({ key, error: 'no_audio' }); continue; }
      const pcm = b64ToBytes(part.inlineData.data);
      const head = wavHeader(pcm.byteLength, RATE);
      const wav = new Uint8Array(head.byteLength + pcm.byteLength);
      wav.set(head, 0); wav.set(pcm, head.byteLength);
      const up = await admin.storage.from(BUCKET).upload(key, wav, { contentType: 'audio/wav', upsert: true });
      out.push({ key, bytes: wav.byteLength, error: up.error ? up.error.message : undefined });
    }
    return new Response(JSON.stringify({ ok: true, files: out }), { headers: { 'content-type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e).slice(0, 300) }), { status: 500 });
  }
});
