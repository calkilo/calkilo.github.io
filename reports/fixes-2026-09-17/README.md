# Live fixes and verification — 17 September 2026

Deployed commit: `baebb0fe493b47fbdc2b94154cc9d3252173cea1`.

[Successful deployment](https://github.com/calkilo/calkilo.github.io/actions/runs/35254082550) · [Live site](https://calkilo.com/)

## Changes shipped

- Canonical HTTPS/apex/index redirects and legacy URL redirects now work in Nginx. Redirect chains are flattened and query strings preserved.
- Content-hashed images, fonts, and food data receive immutable caching. Deployment retains assets needed by older pages, with atomic release activation and rollback.
- Optimized image dimensions/compression, removed expensive hero entrance effects, and load only the active feature image.
- Food search initially loads a compact index; full nutrition details load on demand by category. Initial search data fell from 2,646,358 to 612,810 decoded bytes (77% reduction), and measured wire transfer fell from 395,619 to 161,554 bytes (59% reduction).
- Persian food search no longer matches milk against the pastry category through a substring; token matching and ranking favor food names.
- Google Play links no longer force Persian for every language.
- Added search and redirect regression tests to CI. Installed restricted, validated server redirect reload helper and confirmed rollback on an invalid deployment fixture.

## Verification on the deployed release

- All **8,379 public URLs** checked over HTTPS through Cloudflare: 8,139 returned expected 200, 240 expected 301; no unexpected statuses.
- All **8,114 canonical pages** checked from deployed files for metadata, canonical URLs, language/direction, H1, structured data, and hreflang: no issues or duplicate titles.
- **272 redirect checks** passed, including HTTP, www, index.html, legacy URLs, and query preservation.
- **340 browser cases**: 170 routes at 390px and 1440px, covering all 108 main sitemap URLs, 42 blog pages, representative food/category pages, and auxiliary routes across English, Persian, Arabic, Italian, Dutch, Russian, and Chinese. No detected overflow, broken loaded images, browser errors, incorrect heading counts, forced-Persian store links, or axe WCAG A/AA violations. Language and direction matched final URLs.
- **15 interaction checks** passed: menu/focus, navigation, language switching, food search, portions, calculators, URL validation, and six 320px layout checks.
- **28 feature-image switches** passed across seven languages. Lazy nutrition details and Persian numeric input passed live smoke checks.
- Lint, production build, automated tests, and SEO checks passed before deployment.

This is exhaustive URL/metadata coverage, with browser testing of page templates and selected content. It is not a manual visual review of all 8,379 URLs.

## Live Lighthouse measurements

Chrome 152 / Lighthouse 13.4.1, simulated mobile throttling, analytics blocked. English and Persian home pages were repeated; other routes received one run. Results vary with network and CPU conditions and do not establish real-user Core Web Vitals.

| Page | Device | Performance | LCP | CLS |
|---|---|---:|---:|---:|
| `/` | mobile | 100 | 1.52s | 0 |
| `/fa/` | mobile | 90 | 3.27s | 0 |
| `/fa/calories/` | mobile | 92 | 3.05s | 0 |
| `/fa/calories/reference/applebee-s-9-oz-house-sirloin-steak-169831/` | mobile | 92 | 3.03s | 0 |
| `/` | desktop | 100 | 0.65s | 0 |
| `/fa/` | desktop | 100 | 0.51s | 0 |
| `/` | mobile | 95 | 2.35s | 0 |
| `/fa/` | mobile | 95 | 2.92s | 0 |
| `/ar/` | mobile | 94 | 2.69s | 0 |
| `/it/` | mobile | 92 | 2.72s | 0 |
| `/nl/` | mobile | 94 | 2.80s | 0 |
| `/ru/` | mobile | 100 | 1.59s | 0 |
| `/zh/` | mobile | 92 | 2.75s | 0 |

English mobile home improved from baseline score 87–95 / LCP 2.70–3.33s to 95–100 / 1.52–2.35s. Persian mobile improved from 81–84 / 3.84–4.15s to 90–95 / 2.92–3.27s. Both tested desktop home pages scored 100. All final measured pages had zero CLS.

## Remaining limitations

- Several simulated mobile LCP results remain above the 2.5s target. The Persian directory measured 3.05s versus a previous single 1.96s result; its layout shift improved from 0.075 to zero. This is not proof that every performance metric improved. Additional controlled font/render profiling would be needed to resolve that variance.
- Lighthouse continues to flag store badge raster resolution. Higher-resolution source badges would improve sharpness on high-density displays.
- Lighthouse reported footer contrast/accessibility-label warnings, while the 340-case axe browser matrix and direct footer inspection did not reproduce them. Treat these as unresolved audit discrepancies, not verified accessibility failures or guaranteed accessibility compliance.
- No claim is made about real-user field metrics or external app/API behavior beyond the exercised website flows.

## Evidence

See `all-live-routes.json`, `seo.json`, `redirects.json`, `browser-all-languages.json`, `browser.json`, `features.json`, `live-smoke.json`, and `performance.json`. Per-run Lighthouse HTML/JSON files and before/after screenshots are stored alongside this report. Baseline evidence is in `../live-audit-2026-09-17/`.
