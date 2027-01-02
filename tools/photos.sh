#!/bin/bash
# Reference photos from Wikimedia Commons: bash tools/photos.sh <folder> "File name.jpg" ["Another.jpg" ...]
# Find names on the page https://commons.wikimedia.org/wiki/Category:<subject>. Wikimedia allows a cloud machine about one file a minute,
# so run this in the background and build meanwhile. Two or three photos are enough: the front, the whole from above, one detail.
dir=$1; shift; mkdir -p "$dir"
for name in "$@"; do
  f=${name// /_}; h=$(printf '%s' "$f" | md5sum); to="$dir/$(printf '%s' "$f" | tr -c 'A-Za-z0-9._-' '_')"
  for try in 1 2 3 4 5 6 7 8 9 10; do
    code=$(curl -sL -A 'generic-client/1.0' --max-time 60 -o "$to.part" -w '%{http_code}' "https://upload.wikimedia.org/wikipedia/commons/thumb/${h:0:1}/${h:0:2}/$f/960px-$f")
    if [ "$code" = 200 ]; then mv "$to.part" "$to"; echo "$to"; break; fi
    rm -f "$to.part"; [ "$code" = 404 ] && { echo "No such file, or smaller than 960 pixels: $name" >&2; break; }; sleep 20
  done
done
