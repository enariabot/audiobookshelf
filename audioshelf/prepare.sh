#!/bin/sh
# AudioShelf for Audiobookshelf 3.0.0. Run in a fresh destination.
set -eu
cd "$(dirname "$0")/.."
dest=${1:-dist/web}
revision=eaefecf42530e93e1d604143c55d40b260f41847
tag=$(node -p "require('./package.json').clientReactRelease")
if [ "$tag" != v1.0.0 ] || [ -e "$dest" ]; then
  echo "Expected client v1.0.0 and an unused destination (got $tag, $dest)" >&2
  exit 1
fi
git clone --depth 1 --branch "$tag" https://github.com/audiobookshelf/audiobookshelf-client-react.git "$dest"
test "$(git -C "$dest" rev-parse HEAD)" = "$revision" || {
  echo "Unexpected upstream client commit. Review docs/UPSTREAM.md." >&2
  exit 1
}
git -C "$dest" apply --check < audioshelf/client.patch
git -C "$dest" apply < audioshelf/client.patch
cp -R audioshelf/src "$dest/src/audioshelf"
cp -R audioshelf/tests "$dest/cypress/tests/audioshelf"
echo "Prepared $dest. See docs/DEPLOYMENT.md for build and startup."
