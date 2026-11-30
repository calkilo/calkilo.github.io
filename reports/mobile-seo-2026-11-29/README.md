# Mobile speed and SEO improvements — 29 November 2026

Implemented, verified in an isolated production build, and pushed to `main` in commit `255b697` on 29 November 2026. Deployment is left to the existing GitHub Actions workflow, as requested; no manual server deployment was performed. The existing uncommitted Snappfood work and server-maintenance files were preserved.

## Changes

- Resource guides now select their content and language alternatives in `getStaticProps`. The browser receives the current guide instead of the entire multilingual content collection. Lightweight navigation links live separately in `lib/resource-links.ts`.
- Shared header/footer and resource-page links no longer automatically prefetch other routes on viewport entry. Links remain crawlable and client-side navigation still works; the first navigation may fetch its destination on demand.
- Reduced the Vazir font pair from 87,712 to 56,884 bytes (35%). All original Unicode coverage and shaping tables are retained. Only hinting/unneeded font data is removed. Originals and the OFL license remain available. `scripts/optimize-fonts.py` documents regeneration; normal builds require no new dependencies.
- Reduced the 700px hero AVIF from 28,749 to 20,695 bytes (28%), keeping responsive sources and high-priority early discovery.
- Converted the resource proof illustration to a 760×480 WebP: 75,188 bytes instead of 172,756 bytes. Corrected its intrinsic aspect ratio and retained lazy loading.
- Reduced the Myket icon from 10,268 to 2,574 bytes (75%), retaining 2× resolution for its 40px display size.
- Added a prominent-in-content link from Persian resource guides to the free, weight-based browser calculator. The app photo-analysis and in-app-purchase disclosures remain accurate.
- Added 32 Persian food names, including preparation qualifiers, mapped to existing USDA IDs. There are now 47 mappings in total: 44 reference detail pages plus three legacy food routes. Original English source identities and nutritional values are unchanged. The remaining 7,746 reference pages still need selective localization.
- Added four equivalent permanent redirects, including slashless aliases, with noindex/canonical static fallbacks: the English photo-calorie-counter alias, two Italian photo-calculation aliases, and the retired Chinese high-protein article URL.
- Fixed blog image-link accessible names to include visible text and corrected the Persian brand text to respect the dark-theme color token.

## Controlled mobile comparison

Three runs before and three after the speed changes, using the same local gzip preview, fresh Chrome per run, Lighthouse 13.4.1 simulated mobile throttling, and analytics requests blocked in both conditions. Medians:

| Page | Performance before → after | LCP before → after | Transferred bytes before → after | Reduction |
|---|---:|---:|---:|---:|
| Persian homepage | 93 → 95 | 3.17s → 2.94s | 414,196 → 351,308 | 15.2% |
| Persian photo guide | 95 → 97 | 2.90s → 2.58s | 411,669 → 290,693 | 29.4% |
| Italian photo guide | 98 → 99 | 2.34s → 2.26s | 482,191 → 296,373 | 38.5% |

CLS was zero throughout these comparisons. A subsequent color-only correction was built and checked separately (`performancequality.json`); it fixed the Persian homepage's contrast finding and brought automated accessibility to 100. The quality run is not substituted into the three-run medians. The visible-label finding also cleared.

These are lab results, not live-site or Iranian real-user measurements. The Persian routes still exceed the 2.5-second LCP target in the median tests. Further work should target critical CSS and remaining JavaScript costs, then verify production latency and actual field Core Web Vitals after deployment. This change does not claim a field Core Web Vitals pass or a ranking increase.

## Validation

- Production static build passes using `CALKILO_OFFLINE_BUILD=1 npm run build` (checked-in blog content retained).
- TypeScript and ESLint pass; `git diff --check` passes.
- Existing Node tests and Python redirect tests pass.
- SEO export audit passes for all 8,109 canonical URLs, including the pre-existing in-progress Snappfood URL.
- Consolidation audit passes for all ten merged routes and 103 canonical static pages.
- Food SEO audit passes: source nutrient values, unique metadata, pagination, internal discovery and sitemap checks.
- Browser checks pass on eleven routes with no horizontal overflow, broken loaded images, or uncaught errors.
- Persian → Italian → English → Persian client navigation preserves the correct content, canonical and document direction.
- The new calculator link navigates correctly; Persian numerals and negative-weight validation work.
- Main content remains visible without JavaScript on the tested Persian/Italian templates.
- All ten configured permanent redirects return 301 locally and end at HTTP 200 pages.
- Mobile screenshots were visually reviewed: `home-mobile.png` and `photo-mobile.png`.

## Remaining work

- Deploy the built source through the existing release workflow, including regenerated `_redirects`/Nginx redirect map and versioned assets. No production settings were changed here.
- Check real-user mobile performance and Google-selected canonicals in Search Console. The supplied performance export cannot establish these.
- Continue focused food localization and recipe-specific improvements with defensible source data. No recipe measurements, reviewer credentials, or nutritional claims were invented.
- `/calorie-coder/`, `/calorie-planner/`, and `/it/calcolo-calorie-gratis/` retain 404s because an equivalent intended destination was not established. They had no clicks in the supplied export.
- The existing 120×40 App Store badge remains low resolution on high-density displays; replace it with an appropriate official high-resolution asset rather than upscaling it.
- The historical disk incident still requires Search Console/log correlation. It was not treated as the proven cause of the recent traffic decline.

Evidence: `comparison.json`, `performance*.json`, `lighthouse*.json`, `browser.json`, `build.log`, `test.log`, `lint.log`, `seo.log`, and `food-seo.log` in this directory.

## Follow-up completed

- Replaced the low-resolution App Store image with unmodified official Apple SVG artwork from https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg.
- Isolated release excludes unrelated Snappfood changes. Its build exports 8,419 pages; audits pass for 8,108 canonical URLs and all ten redirects. Tests, lint, TypeScript, eleven-route browser checks, calculator validation and language switching pass.
- Search Console Core Web Vitals (updated November 28): 72 good mobile URLs, zero poor or needing improvement. Desktop has insufficient data. This describes existing production field coverage, not the effect of this new release.
- Page Indexing (updated November 23): 5,244 indexed, 208 excluded, zero server-error URLs.
- The Persian photo guide is indexed; Google selected the inspected URL as canonical. Smartphone crawl on November 25 succeeded.
- Submitted the food and blog sitemaps. Food processed successfully with 7,964 discovered pages. Blog submission was accepted but still displayed “Couldn’t fetch” at the last check; both public and origin requests return 200, and the blog XML validates with 42 URLs. Successful Google processing remains unconfirmed.
- Read-only server checks: root disk 59% used, 15 GiB available; existing maintenance timer active, last service successful. The deployment account cannot read origin logs. The exact historical Google failure remains unproven, while current recovery is supported by Search Console and live checks.
- User requested “only push”; commit `255b697` was pushed to main. GitHub Actions deployment completion has not been confirmed in this report.

The three non-equivalent historical URLs remain intentional 404s. Broad catalog translation and recipe-specific measured nutrition remain editorial work requiring validated source data; this release does not claim to complete those or guarantee ranking improvements. Raw search analytics and local measurement reports were kept local, outside the public Git commit.
