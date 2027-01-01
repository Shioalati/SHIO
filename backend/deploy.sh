#!/bin/bash
set -euo pipefail
cd /opt/shio-counter
exec 9>.deploy.lock
flock -n 9
previous=$(readlink current)
test -x "$previous"
stage=$(mktemp -d)
trap 'rm -f "$stage/binary" "$stage/link"; rmdir "$stage"' EXIT
cat > "$stage/binary"
echo "$1  $stage/binary" | sha256sum -c -
chmod 755 "$stage/binary"
mv -T "$stage/binary" "$1"

switch_to() {
  ln -s "$1" "$stage/link"
  mv -Tf "$stage/link" current
}

restart_and_check() {
  sudo -n /usr/bin/systemctl restart shio-visits.service || return 1
  for attempt in {1..12}; do
    if curl -fsS --max-time 2 http://127.0.0.1:8787/api/visits | grep -Eq '^\{"count":[0-9]+\}$'; then
      return 0
    fi
    sleep 1
  done
  return 1
}

switch_to "$1"
if ! restart_and_check; then
  echo "Health check failed. Restoring previous binary." >&2
  switch_to "$previous"
  restart_and_check || echo "Rollback needs administrator attention" >&2
  exit 1
fi
ln -sfnT "$previous" previous
echo "Counter healthy"
