#!/bin/bash
# Vercel install step (v9.22.3).
#
# The app's source does not live in this deployment: it lives in one tarball in
# Supabase Storage (bucket `build`, object fn-bundle.tar.gz), which is uploaded
# whole for each release. Anything shipped alongside this script IS an overlay —
# it is saved first and copied back on top of the unpacked bundle, so a small
# fix can travel with the deployment without re-uploading 40 MB.
set -euo pipefail

OV=/tmp/fn-overlay; rm -rf "$OV"; mkdir -p "$OV"
tar cf - --exclude=./setup.sh --exclude=./node_modules --exclude=./.vercel . | (cd "$OV" && tar xf -)

URL="https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/build/fn-bundle.tar.gz?ts=$(date +%s)"
echo "fetching bundle: $URL"
curl -fsSL "$URL" -o /tmp/fn-bundle.tar.gz
ls -la /tmp/fn-bundle.tar.gz
tar xzf /tmp/fn-bundle.tar.gz -C .

cp -r "$OV/." .
grep '"version"' package.json
test -f "src/app/(app)/karaoke/page.tsx" || { echo "karaoke page missing from bundle"; exit 1; }
test -f "src/app/(app)/arena/page.tsx" || { echo "arena page missing from bundle"; exit 1; }
grep -q "SEALED" "src/app/(app)/arena/page.tsx" || { echo "arena not sealed"; exit 1; }
test -f "src/components/VerifyRibbon.tsx" || { echo "verify ribbon missing from bundle"; exit 1; }
test -f "src/components/OwlPlea.tsx" || { echo "owl plea missing from bundle"; exit 1; }
! grep -rq "PREVIEW-HACK" src || { echo "preview hack in bundle"; exit 1; }

npm install --no-audit --no-fund
