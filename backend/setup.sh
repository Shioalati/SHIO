#!/bin/bash
set -euo pipefail
test "$(id -u)" = 0
test -x /usr/local/bin/shio-counter
id shio >/dev/null
systemctl is-active --quiet shio-visits.service
dir=/opt/shio-counter
drop=/etc/systemd/system/shio-visits.service.d
rule=/etc/sudoers.d/shio-visits
test ! -e "$rule" && test ! -e "$drop/ci.conf" && test ! -e "$dir" || {
  echo "Existing CI configuration found. Stop and inspect before continuing."
  exit 1
}
install -d -m 755 "$dir" "$drop"
ln -s /usr/local/bin/shio-counter "$dir/current"
printf '[Service]\nExecStart=\nExecStart=/opt/shio-counter/current\n' > "$drop/ci.conf"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
echo 'shio ALL=(root) NOPASSWD: /usr/bin/systemctl restart shio-visits.service' > "$tmp"
visudo -cf "$tmp"
install -m 440 "$tmp" "$rule"
systemctl daemon-reload
chown shio:shio "$dir"
sudo -u shio sudo -n -l /usr/bin/systemctl restart shio-visits.service
echo "Ready. Existing service is still running."
