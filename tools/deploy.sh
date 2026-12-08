#!/usr/bin/env bash
# Upload the site to a web server and check that what is live matches the local files.
# Run from the repository root:
#   ATK_DEPLOY_TARGET=user@host:/path/to/site  ATK_SITE_URL=http://host:8080  bash tools/deploy.sh
#
# Authentication is your own SSH key or the password prompt from scp.
# Never put a password in this script, in the repository or in a skill.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${ATK_DEPLOY_TARGET:?Set ATK_DEPLOY_TARGET, for example user@host:/home/user/agent_toolkit_site}"

node tools/validate-site.mjs
node tools/build-simpledoc.mjs

host="${ATK_DEPLOY_TARGET%%:*}"; dir="${ATK_DEPLOY_TARGET#*:}"
html=(*.html)
assets=(assets/app.js assets/data.js assets/styles.css assets/architecture-light.svg assets/architecture-dark.svg)

ssh "$host" "mkdir -p '$dir/assets' '$dir/examples'"
scp "${html[@]}" "$ATK_DEPLOY_TARGET/"
scp "${assets[@]}" "$ATK_DEPLOY_TARGET/assets/"
scp examples/*.py "$ATK_DEPLOY_TARGET/examples/"
scp -r simpledoc "$ATK_DEPLOY_TARGET/"
mapfile -t docs < <(find simpledoc -type f | sort)
echo "uploaded ${#html[@]} pages, ${#assets[@]} assets, examples/, ${#docs[@]} simpledoc files"

if [ -n "${ATK_SITE_URL:-}" ]; then
  bad=0
  for f in "${html[@]}" "${assets[@]}" examples/*.py "${docs[@]}"; do
    a=$(md5sum < "$f" | cut -d' ' -f1)
    b=$(curl -s --noproxy '*' "${ATK_SITE_URL%/}/$f" | md5sum | cut -d' ' -f1)
    [ "$a" = "$b" ] || { bad=1; echo "MISMATCH $f"; }
  done
  [ "$bad" = 0 ] && echo "verified: every live file matches the local copy" || { echo "some live files differ from local"; exit 1; }
else
  echo "ATK_SITE_URL not set: upload done, live files not verified"
fi
