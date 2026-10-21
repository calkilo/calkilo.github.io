# Live evidence — 2026-10-21

Read-only web retrieval returned readable pages at https://calkilo.com/, https://calkilo.com/fa/ and https://calkilo.com/fa/photo-calorie-calculator/. Persian photo title/H1 used “کالری شمار با عکس رایگان”; visible body already distinguished app analysis, in-app purchases and the illustrative reference-data sample. These web-rendered reads do not expose reliable complete HTTP headers, redirect chains, deployment identity or all sitemap URLs; tool caching/freshness cannot establish the exact deployed commit.

Direct curl HTTPS robots.txt: timed out after 25 seconds, zero bytes; deployment.txt also timed out. Python's three bounded probes failed (see crawl.json); remaining URLs explicitly unverified. An IPv4-only curl probe also timed out. robots.txt/deployment.txt could not be retrieved by web tool. None of these failures is classified as a site outage.

DNS at about 2026-10-21 14:58 Asia/Tehran returned A 172.67.212.66 and 104.21.42.237; AAAA 2606:4700:3033::6815:2aed and 2606:4700:3033::ac43:d442. This is consistent with a Cloudflare edge; the active origin remains unverified. Repo workflow deploys by SSH to Nginx; old GitHub Pages reports do not establish current hosting.

No Search Console/GA4/CDN account, authenticated crawler logs, release identifier or current entitlement test was available. No write action to live services was performed.
