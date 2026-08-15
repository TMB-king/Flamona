#!/usr/bin/env python3
# ============================================================
#  Flamona - add Uzbek meanings to Book 5 (RUN ON YOUR PC)
#
#  Book 5 came with English definitions/examples only. This
#  script machine-translates each one to Uzbek (Google
#  Translate) and writes them back into data-core.js, so the
#  app shows EN + UZ for Book 5 too.
#
#  Quality = automatic translation; you can hand-fix any entry
#  later in data-core.js. A backup is written first.
#
#  ---- How to run (Windows PowerShell) ----
#    cd "C:\Users\tojid\Downloads\Flamona\flamona"
#    pip install deep-translator
#    python translate_book5.py
#
#  Needs internet. Safe to re-run: only empty uz/exUz are filled.
# ============================================================

import json
import time
import sys
import pathlib

try:
    from deep_translator import GoogleTranslator
except ImportError:
    sys.exit("Run:  pip install deep-translator")

DC = pathlib.Path(__file__).with_name("data-core.js")
text = DC.read_text(encoding="utf-8")

MARKER = "VW.BOOK5 = "
i = text.find(MARKER)
if i < 0:
    sys.exit("VW.BOOK5 not found in data-core.js")
j = i + len(MARKER)
if text[j] != "{":
    sys.exit("Unexpected format after VW.BOOK5")

# find the matching closing brace of the BOOK5 object (string-aware)
depth = 0
end = -1
in_str = False
esc = False
for k in range(j, len(text)):
    c = text[k]
    if in_str:
        if esc:
            esc = False
        elif c == "\\":
            esc = True
        elif c == '"':
            in_str = False
    else:
        if c == '"':
            in_str = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                end = k
                break
if end < 0:
    sys.exit("Could not parse BOOK5 object")

book5 = json.loads(text[j:end + 1])

# backup once
bak = DC.with_name("data-core.before-uz.js")
if not bak.exists():
    bak.write_text(text, encoding="utf-8")
    print("Backup saved:", bak.name)

tr = GoogleTranslator(source="en", target="uz")

def translate(s):
    s = (s or "").strip()
    if not s:
        return ""
    for _ in range(3):
        try:
            out = tr.translate(s)
            if out:
                return out
        except Exception:
            time.sleep(1.0)
    return ""

total = sum(len(u["words"]) for u in book5["units"])
done = 0
for u in book5["units"]:
    for w in u["words"]:
        if not w.get("uz"):
            w["uz"] = translate(w.get("en", ""))
        if not w.get("exUz"):
            w["exUz"] = translate(w.get("exEn", ""))
        done += 1
        if done % 20 == 0:
            print(f"  {done}/{total} translated")
            # save progress periodically so a crash doesn't lose work
            new_json = json.dumps(book5, ensure_ascii=False)
            DC.write_text(text[:j] + new_json + text[end + 1:], encoding="utf-8")
        time.sleep(0.2)

new_json = json.dumps(book5, ensure_ascii=False)
DC.write_text(text[:j] + new_json + text[end + 1:], encoding="utf-8")
print(f"\n  Done. Uzbek added for {total} Book 5 words. Now deploy:  npx vercel --prod\n")
