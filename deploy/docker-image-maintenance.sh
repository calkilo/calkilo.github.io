#!/usr/bin/env bash
set -euo pipefail

# Reclaim only dangling images older than seven days. Docker preserves images
# referenced by any container; tagged rollback images and volumes are untouched.
exec 9>/run/lock/calkilo-image-maintenance.lock
flock -n 9 || exit 0
docker image prune --force --filter until=168h
df -h /
available_kb=$(df -Pk / | awk 'NR == 2 {print $4}')
if (( available_kb < 2097152 )); then
  echo 'Root disk has less than 2 GiB available after image cleanup; operator action required.' >&2
  exit 1
fi
