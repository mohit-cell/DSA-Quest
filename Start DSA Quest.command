#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url="http://localhost:4173/"
if /usr/bin/curl -fsS --max-time 2 "$url" 2>/dev/null | /usr/bin/grep -q '<title>DSA Quest'; then
  /usr/bin/open "$url"
  exit 0
fi
if [[ ! -x node_modules/.bin/vite ]]; then
  npm ci
fi
if [[ ! -f dist/index.html ]]; then
  npm run build
fi
echo "Keep this window open while practicing. Press Control-C when finished."
exec npm start -- --open
