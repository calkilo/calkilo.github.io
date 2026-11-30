# Server disk exhaustion investigation — 2026-11-21

Investigated the Search Console 5xx report for the Persian reference route ending
`duck-young-duckling-domesticated-white-pekin-breast-meat-and-skin-boneless-cooke-171510/`.

## Evidence and limits

- Root filesystem was 100% full, with zero available space. Docker occupied about
  15 GiB. Many untagged images were retained from previous builds.
- Nginx and rsyslog reported `No space left on device`; access logging was failing.
  Retained Nginx error logs show disk exhaustion on November 20. The November 21
  journal also records an access-log write failure for this exact URL at 15:27:04 UTC.
- Available access logs showed successful responses and slash redirects for the
  affected route, not a recorded 5xx. Logs have retention limits and gaps during
  disk exhaustion. An access-log write failure does not itself establish a 5xx.
- Therefore disk exhaustion is a confirmed operational incident, but the specific
  historical Google fetch failure remains unproven. Correlate the Search Console
  last-crawled time with Cloudflare request/error data if the issue recurs.
- Production Nginx errors go to `/var/log/calkilo-nginx/error.log` through syslog;
  `/var/log/nginx/error.log` is not the active error log. Access logs use `$uri`,
  so internally resolved static pages appear with `/index.html`.

## Applied remediation

Ran `docker image prune --force --filter until=168h`, reclaiming 6.348 GB.
Root usage dropped to 84%, with about 6 GiB available. This removes only dangling
images older than seven days; images referenced by containers, tagged rollback
images, volumes, and application data are preserved.

Installed these repository files on the origin:

- `deploy/docker-image-maintenance.sh` → `/usr/local/sbin/calkilo-image-maintenance`
- `deploy/calkilo-image-maintenance.service` → `/etc/systemd/system/`
- `deploy/calkilo-image-maintenance.timer` → `/etc/systemd/system/`

The enabled daily timer performs the same age-limited cleanup. The service fails
if less than 2 GiB remains after cleanup, exposing the condition through systemd.
This is local maintenance, not an external notification service. It cannot prevent
disk exhaustion from unrelated growth or growth faster than the retention window.
Keep rollback images explicitly tagged or available in the registry.

## Verification

- Shell syntax and `systemd-analyze verify` passed.
- Maintenance service completed with `Result=success`, `ExecMainStatus=0`.
- Timer is enabled and scheduled.
- `nginx -t` passed; no Nginx restart or application deployment was needed.
- Exact affected route returned 200 both through Cloudflare and directly over
  HTTPS to the local origin with certificate verification.
- Both verification requests were written successfully to the access log.

Inspect maintenance using `systemctl status calkilo-image-maintenance.timer`
and `journalctl -u calkilo-image-maintenance.service`.
To disable it, run `systemctl disable --now calkilo-image-maintenance.timer`.

Remaining investigation requires the Search Console failure timestamp and, if the
origin did not receive the failed request, Cloudflare-side evidence. The root disk
still has limited capacity; maintenance does not replace capacity planning.
