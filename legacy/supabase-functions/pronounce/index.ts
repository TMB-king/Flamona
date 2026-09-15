import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
// SECURITY: the deployed copy of this function still carries a hard-coded
// ElevenLabs key as the `??` fallback here. That key must be rotated in the
// ElevenLabs dashboard, set as the ELEVENLABS_API_KEY secret in Supabase, and
// this file redeployed — after which the fallback below (an empty string) makes
// a missing secret fail loudly instead of silently spending someone's credits.
const XI_KEY = Deno.env.get('ELEVENLABS_API_KEY') ?? '';
const VOICE_ID = 'dAlhI9qAHVIjXuVppzhW';
const BUCKET = 'word-audio';
const MODELS = ['eleven_multilingual_v2', 'eleven_turbo_v2_5'];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!XI_KEY) return json({ error: 'no_tts_key' }, 500);
    const body = await req.json().catch(() => ({}));
    const raw = (body.word ?? '').toString().trim();
    const word = raw.toLowerCase();
    if (!word) return json({ error: 'missing word' }, 400);
    if (raw.length > 60) return json({ error: 'too long' }, 400);

    const sb = createClient(SUPABASE_URL, SERVICE_KEY);

    // 1) cached already? (DB row is the source of truth)
    const { data: existing } = await sb.from('word_audio').select('audio_url').eq('word', word).maybeSingle();
    if (existing?.audio_url) return json({ url: existing.audio_url, cached: true });

    // 2) generate with ElevenLabs
    let audio: Uint8Array | null = null;
    let usedModel = '';
    let lastErr = '';
    for (const model of MODELS) {
      const r = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
        {
          method: 'POST',
          headers: { 'xi-api-key': XI_KEY, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg' },
          body: JSON.stringify({ text: raw, model_id: model }),
        },
      );
      if (r.ok) { audio = new Uint8Array(await r.arrayBuffer()); usedModel = model; break; }
      lastErr = `${model}: ${r.status} ${await r.text().catch(() => '')}`.slice(0, 300);
    }
    if (!audio) return json({ error: 'tts_failed', detail: lastErr }, 502);

    // 3) upload to storage (overwrites any old-voice file at the same path)
    const path = word.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') + '.mp3';
    const up = await sb.storage.from(BUCKET).upload(path, audio, { contentType: 'audio/mpeg', upsert: true });
    if (up.error) return json({ error: 'upload_failed', detail: up.error.message }, 500);
    const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
    const url = pub.publicUrl + '?v=' + Date.now();

    // 4) save to db
    await sb.from('word_audio').upsert({ word, voice_id: VOICE_ID, model_id: usedModel, audio_url: url }, { onConflict: 'word' });

    return json({ url, model: usedModel, cached: false });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e) }, 500);
  }
});
