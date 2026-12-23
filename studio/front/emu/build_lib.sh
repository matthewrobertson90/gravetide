#!/bin/sh
# Rebuild gravetide/lib/firebase.js and write its content hash into account.js (LIB = 'xxxxxxxx'), so browsers fetch a new copy only when it changed
cd "$(dirname "$0")" && G=/home/claude/gravetide
V=$(node -p "require('firebase/package.json').version")
npx esbuild fb_entry.js --bundle --minify --format=iife --global-name=FB --platform=browser --target=es2020 --legal-comments=none --banner:js="/* Firebase JS SDK $V (app, auth, firestore/lite). Copyright Google LLC, Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0 */" --outfile=$G/lib/firebase.js
H=$(sha1sum $G/lib/firebase.js | cut -c1-8); sed -i "s/LIB = '[0-9a-f]*'/LIB = '$H'/" $G/account.js; echo "$V $H $(wc -c < $G/lib/firebase.js) bytes, $(gzip -9c $G/lib/firebase.js | wc -c) gzipped"
