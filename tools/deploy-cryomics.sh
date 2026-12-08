#!/bin/bash
# Deploy Manitoba Micro and its chat relay to https://cryomics.org/manitoba-micro/ (DreamHost, ssh alias "dreamhost").
# The OpenRouter key is NOT deployed: it lives in ~/.config/manitoba-micro/openrouter.key on the server.
set -euo pipefail
cd "$(dirname "$0")/.."
DEST=dreamhost:cryomics.org/manitoba-micro/
ssh -o BatchMode=yes dreamhost 'mkdir -p ~/cryomics.org/manitoba-micro ~/.config/manitoba-micro && chmod 700 ~/.config/manitoba-micro'
rsync -a --delete --exclude chat.php --exclude .user.ini --exclude .htaccess \
  index.html style.css .nojekyll js "$DEST"
rsync -a relay/chat.php relay/.user.ini relay/.htaccess "$DEST"
echo "deployed to https://cryomics.org/manitoba-micro/"
