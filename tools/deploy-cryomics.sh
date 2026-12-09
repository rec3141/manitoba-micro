#!/bin/bash
# Deploy Manitoba Micro and its chat relay to https://cryomics.org/manitoba-micro/ (DreamHost, ssh alias "dreamhost").
# The OpenRouter key is NOT deployed: it lives in ~/.config/manitoba-micro/openrouter.key on the server.
set -euo pipefail
cd "$(dirname "$0")/.."
DEST=dreamhost:cryomics.org/manitoba-micro/
ssh -o BatchMode=yes dreamhost 'mkdir -p ~/cryomics.org/manitoba-micro ~/.config/manitoba-micro && chmod 700 ~/.config/manitoba-micro'
# textbook/: built pages, fonts, figures and PDFs (python3 tools/build_textbook.py); the Markdown sources stay home
rsync -a --delete --exclude /sw.js --exclude chat.php --exclude .user.ini --exclude .htaccess --exclude /textbook/src --exclude /textbook/SPEC.md --exclude /textbook/review \
  index.html style.css .nojekyll manifest.webmanifest sw.js icons js textbook "$DEST"
# sw.js gets a fresh version on every deploy: installed apps see a changed service worker, update, and reload
STAMP=mm-$(date -u +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD); TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
sed "s/^const VERSION = '[^']*'/const VERSION = '$STAMP'/" sw.js > "$TMP/sw.js"; grep -q "'$STAMP'" "$TMP/sw.js"
rsync -a "$TMP/sw.js" "$DEST"
rsync -a relay/chat.php relay/.user.ini relay/.htaccess "$DEST"
echo "deployed $STAMP to https://cryomics.org/manitoba-micro/"
