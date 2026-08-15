#!/usr/bin/env python3
# ============================================================
#  Flamona - ElevenLabs audio generator (RUN ON YOUR OWN PC)
#
#  Generates an mp3 for every word in Book 6, uploads it to
#  Supabase Storage and records it in the `word_audio` table
#  (linked to the word). Words that already have audio are
#  skipped. After it runs, the app plays the ElevenLabs voice
#  for every word, from the cache.
#
#  Run it on your OWN computer (home internet) - ElevenLabs
#  blocks its free tier on server/datacenter IPs, but a normal
#  residential connection is fine.
#
#  ---- How to run (Windows PowerShell) ----
#    cd "C:\Users\tojid\Downloads\Flamona\flamona"
#    pip install requests
#    $env:SERVICE_ROLE_KEY="<Supabase service_role key>"
#    $env:ELEVENLABS_API_KEY="<your ElevenLabs API key>"
#    python generate_audio.py
#
#  service_role key: Supabase dashboard -> Project Settings ->
#  API -> "service_role" (secret). Keep it private; it is only
#  needed locally. Safe to re-run: existing words are skipped.
# ============================================================

import os
import re
import sys
import time
import pathlib
import requests

SUPABASE_URL = "https://semarhsupmrtsxnckdfp.supabase.co"
SERVICE_ROLE_KEY = os.environ.get("SERVICE_ROLE_KEY")
XI_KEY = os.environ.get("ELEVENLABS_API_KEY")

VOICE_ID = "6fZce9LFNG3iEITDfqZZ"
MODELS = ["eleven_v3", "eleven_multilingual_v2"]   # try v3, fall back to multilingual v2
BUCKET = "word-audio"
OUTPUT_FORMAT = "mp3_44100_128"

if not SERVICE_ROLE_KEY or not XI_KEY:
    sys.exit(
        "\n  Missing keys. Set them first, e.g. in PowerShell:\n"
        '    $env:SERVICE_ROLE_KEY="..."\n'
        '    $env:ELEVENLABS_API_KEY="..."\n'
    )

HDR = {"apikey": SERVICE_ROLE_KEY, "Authorization": f"Bearer {SERVICE_ROLE_KEY}"}


def load_words():
    """Read every "word":"..." value from data-core.js (kept next to this script)."""
    path = pathlib.Path(__file__).with_name("data-core.js")
    text = path.read_text(encoding="utf-8")
    raw = re.findall(r'"word"\s*:\s*"((?:[^"\\]|\\.)*)"', text)
    seen, out = set(), []
    for w in raw:
        try:
            w = w.encode("utf-8").decode("unicode_escape") if "\\" in w else w
        except Exception:
            pass
        w = w.strip()
        if w and w.lower() not in seen:
            seen.add(w.lower())
            out.append(w)
    return out


def already_have(word):
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/word_audio",
        headers=HDR,
        params={"word": f"eq.{word}", "select": "word"},
        timeout=30,
    )
    return r.ok and len(r.json()) > 0


def synthesize(text):
    for model in MODELS:
        r = requests.post(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}",
            params={"output_format": OUTPUT_FORMAT},
            headers={"xi-api-key": XI_KEY, "Content-Type": "application/json", "Accept": "audio/mpeg"},
            json={"text": text, "model_id": model},
            timeout=60,
        )
        if r.ok:
            return r.content, model
        print(f"   {model} -> {r.status_code} {r.text[:160]}")
    return None, None


def upload(path, data):
    r = requests.post(
        f"{SUPABASE_URL}/storage/v1/object/{BUCKET}/{path}",
        headers={**HDR, "Content-Type": "audio/mpeg", "x-upsert": "true"},
        data=data,
        timeout=60,
    )
    return r.ok, ("" if r.ok else r.text)


def save_row(word, model, url):
    r = requests.post(
        f"{SUPABASE_URL}/rest/v1/word_audio",
        headers={**HDR, "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates"},
        params={"on_conflict": "word"},
        json={"word": word, "voice_id": VOICE_ID, "model_id": model, "audio_url": url},
        timeout=30,
    )
    return r.ok, ("" if r.ok else r.text)


def main():
    words = load_words()
    print(f"\n  Found {len(words)} unique words.\n")
    done = skip = fail = 0
    for word in words:
        key = word.lower()
        if already_have(key):
            skip += 1
            continue
        audio, model = synthesize(word)
        if not audio:
            fail += 1
            print(f"  x  {word}")
            continue
        fname = re.sub(r"[^a-z0-9]+", "_", key).strip("_") + ".mp3"
        ok, err = upload(fname, audio)
        if not ok:
            fail += 1
            print(f"  x  upload {word}: {err[:140]}")
            continue
        public_url = f"{SUPABASE_URL}/storage/v1/object/public/{BUCKET}/{fname}"
        ok, err = save_row(key, model, public_url)
        if not ok:
            fail += 1
            print(f"  x  db {word}: {err[:140]}")
            continue
        done += 1
        if done % 10 == 0:
            print(f"  ... {done} generated")
        time.sleep(0.35)   # gentle pace
    print(f"\n  Done.  generated={done}  skipped(already had)={skip}  failed={fail}\n")


if __name__ == "__main__":
    main()
