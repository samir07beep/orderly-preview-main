#!/bin/sh
set -e
cd "$(dirname "$0")/.."
rm -rf build/api
npm run build:secure
cp -R serverless/api build/api
cp serverless/vercel.json build/vercel.json
printf '{"private":true}\n' > build/package.json
echo "build/ is ready to upload"
