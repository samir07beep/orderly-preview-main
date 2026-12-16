#!/bin/sh
set -e
cd "$(dirname "$0")/.."
KEEP=".vercel-keep"
rm -rf "$KEEP"
if [ -d build/.vercel ]; then mv build/.vercel "$KEEP"; fi
rm -rf build/api
npm run build:secure
cp -R serverless/api build/api
cp serverless/vercel.json build/vercel.json
printf '{"private":true}\n' > build/package.json
if [ -d "$KEEP" ]; then mv "$KEEP" build/.vercel; fi
cd build
if [ ! -d .vercel ]; then npx vercel link; fi
npx vercel deploy --prod --yes
