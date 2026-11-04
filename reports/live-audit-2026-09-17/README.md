# Calkilo live-site audit — 17 September 2026

Audited release: `bc3af51a009d91b43e8046e3d2841da861485e0a-35248696312-1`.

The site is functioning and its basic technical SEO is strong. The main improvements are mobile rendering speed, canonical redirects, search relevance, and the language used by outbound store links. This audit did not modify the production site.

## Coverage and results

| Check | Scope | Result |
| --- | --- | --- |
| Deployed route availability | All 8,379 directory-style exported routes, HTTP HEAD against Nginx with the production Host header | All returned 200 |
| Deployed canonical-page SEO | All 8,114 sitemap URLs from the active server release | No missing titles/descriptions, duplicate titles, canonical mismatches, sitemap noindex errors, H1-count errors, RTL errors, malformed JSON-LD, or broken reciprocal hreflang relationships |
| Public HTTPS sampling | 234 URLs through Cloudflare: all 108 main sitemap URLs, all 42 blog sitemap URLs, representative food/category URLs and diagnostic URLs | No unexpected failures; test nonexistent route returned 404; `/contact` redirected to `/contact/` |
| Existing export audits | Local static export and nutrition/crawlability checks | Both passed; the independent server audit above checks the deployed release directly |
| Browser rendering | 30 representative routes × 390/1440 px, across all seven languages and major page templates | No horizontal overflow, loaded broken images, or uncaught JavaScript errors observed |
| Accessibility | Automated axe WCAG A/AA checks on those 60 cases | No violations in this matrix; see Lighthouse discrepancy below |
| Interactions | 15 checks, including six additional 320 px layout cases | Passed menu/Escape/focus, download anchor, language/RTL switch, Persian food search, portion validation, BMI, calorie wizard, and invalid URL handling |
| Performance | Eight Lighthouse runs, four page types; two runs each for English/Persian mobile homepages | Mobile landing performance needs improvement; desktop homepages are fast |

The HTTP check covers every deployed route, but visual/interaction inspection samples shared templates rather than manually inspecting 8,379 pages. No account login, paid analysis, purchase, app installation, or support-message submission was performed. Search Console indexing, rankings, real-user Core Web Vitals and field INP were not measured.

## Speed measurements

Lighthouse 13.4.1 / Chrome 152. Mobile uses simulated 150 ms RTT, 1,638 Kbps throughput, 4× CPU slowdown and a 412×823 viewport. Desktop uses 40 ms RTT, 10,240 Kbps and no CPU slowdown. Each run launches a new browser. Google Analytics/Tag Manager requests were blocked to avoid polluting analytics; these runs therefore exclude that third-party cost. The browser bypassed the workstation proxy and used the current Cloudflare edge IP to avoid stale DNS from the migration. These are lab results, not visitor percentiles.

| Page | Device | Performance / 100 | LCP | CLS | Total blocking time |
| --- | --- | --- | --- | --- | --- |
| English home `/` | Mobile, two runs | 87–95 | 2.70–3.33 s | 0 | 86–119 ms |
| Persian home `/fa/` | Mobile, two runs | 81–84 | 3.84–4.15 s | 0 | 133–144 ms |
| Food directory `/fa/calories/` | Mobile | 98 | 1.96 s | 0.075 | 5 ms |
| USDA food detail, Applebee's sirloin sample | Mobile | 91 | 2.94 s | 0.013 | 72 ms |
| English home | Desktop | 100 | 0.73 s | 0 | 0 ms |
| Persian home | Desktop | 99 | 0.75 s | 0.002 | 0 ms |

Google's good LCP threshold is ≤2.5 seconds; the field assessment applies at the 75th percentile, so these individual lab runs do not establish a real-user Core Web Vitals pass/fail. [Web Vitals guidance](https://web.dev/articles/vitals).

The public sample's median TTFB was 0.330 s and p95 was 0.476 s across 230 successful HTML responses with canonicals. This was a single workstation sample, four concurrent requests, not a load test. Lighthouse root-document responses were generally around 0.12–0.20 s. The landing page's rendering work is a larger concern than consistently slow origin response.

## Prioritized findings

### 1. High: mobile landing content appears too late

The Persian homepage recorded LCP of 3.84–4.15 s; English recorded 2.70–3.33 s. Lighthouse identifies the hero image as the landing LCP element and reports substantial element-render delay. The code also applies opacity, blur and transform reveal effects through IntersectionObserver. That is a plausible contributor, not a proven attribution from an isolated experiment.

Recommended first changes: render above-the-fold text and hero art immediately; remove their reveal/blur delay; avoid unnecessary concurrent image work; then rerun the same mobile tests. Optimize responsive images next. Lighthouse estimates about 217 KiB of image savings on English and 227 KiB on Persian, including the hero, how-it-works artwork, app screens and small food thumbnails. These are estimates, not guaranteed load-time savings.

Evidence: [English mobile report](lighthouse-1-mobile.html), [Persian mobile report](lighthouse-8-mobile.html), [performance data](performance.json). Relevant implementation: `styles/globals.css:111` and `components/LandingPage.tsx:1749`.

### 2. Medium: HTTP and www do not redirect to the canonical host

`http://calkilo.com/`, `http://www.calkilo.com/`, and `https://www.calkilo.com/` return 200 rather than redirecting to `https://calkilo.com/`. `/index.html` also returns a duplicate 200 document. Canonical tags are correct, which reduces ambiguity, but the alternate entry points remain live duplicates and HTTP remains available to visitors.

Add permanent redirects that preserve path/query and normalize `/index.html`. Coordinate this with the deployment script: its current health check intentionally calls HTTP on localhost, so provide a loopback-only health endpoint or update the check before enforcing redirects. Keep ACME challenge handling functional. [Google's canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

Evidence: [public HTTP results](http.json); `deploy/nginx.conf:5`, `deploy/activate-release.sh`.

### 3. Medium: declared legacy redirects are not applied by Nginx

The exported `_redirects` file contains rules such as `/contact.html → /contact/`, but Nginx does not interpret that file. The live `/contact.html` returns 404. A sampled legacy blog alias returns 200 rather than its declared 301; its client-side redirect/canonical handling is not an HTTP redirect.

Generate an Nginx-compatible redirect map from the current build's redirect data, validate it and test representative legacy URLs. Keep legitimate nonexistent URLs returning 404. This is a verified routing gap; this audit does not establish how much traffic reaches those legacy URLs. [Google's redirect guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects).

### 4. Medium: Persian food search gives misleadingly broad results

Reproduction: open `/fa/calories/`, choose the global database, and search `شیر` (milk). The page returns **1,025 results**; the first results are a gluten-free dinner roll and multiple cookies. Matching searches across the entire category string using substring comparison allows `شیر` to match category terms such as `شیرینی`.

Prefer token-aware matching and rank food-name/alias matches above category matches. Offer explicit category filtering rather than silently giving category substring matches equal weight. Keep broader related foods lower in the result set. Searches for `برنج پخته` and `عدس` did return relevant-sized result sets of 21 and 9.

Evidence: [exact results](search-milk.json), [screenshot](search-milk.png). Relevant implementation: `components/FoodReferenceDirectory.tsx:32` and `lib/food-reference.ts`.

### 5. Medium: non-Persian visitors are sent to Persian Google Play pages

The global `GOOGLE_PLAY_URL` hardcodes `&hl=fa`. This URL is also used on English and other non-Persian landing pages. It creates a language mismatch at the installation handoff.

Remove the forced locale so the store respects the visitor's preferences, or construct the URL using the selected site language. Relevant source: `lib/app-links.ts:3`; observed outbound links are saved in [visual.json](visual.json).

### 6. Medium: static asset and food-data caching can be improved

Hashed `/_next/static/` assets correctly receive immutable long-lived caching. Other image assets currently show a four-hour public cache lifetime, while the origin's general location sets `no-cache`; a sampled Cloudflare response was `REVALIDATED`. Lighthouse estimates 251–321 KiB of repeat-visit caching opportunity on mobile landing pages.

The global food tab fetches **all 7,793 records**: 395,619 compressed bytes / 2,646,358 decoded bytes. In the unthrottled interaction check it took 780 ms to transfer and about 1,024 ms from clicking the tab until the search control was ready. It uses `Cache-Control: no-cache`. These interaction timings are not a slow-mobile benchmark.

Use versioned filenames and long-lived caching for images/fonts/data that are immutable, plus a compact search index or category chunks instead of downloading full nutrient records just to search. Do not apply indefinite immutable caching to mutable filenames without versioning/invalidation. Relevant source: `components/FoodReferenceDirectory.tsx:22`.

## UI/UX observations and accessibility follow-up

The inspected mobile layouts are coherent, RTL navigation works, and tested controls remain usable down to 320 px. The English homepage is roughly 17,230 CSS pixels tall at 390 px width. Reducing repeated product/guide blocks could make evaluation easier; this is a design recommendation, not a demonstrated conversion failure. Persian category cards preserve English USDA sample names accurately, but adding Persian display labels alongside the original names would improve scanning.

Lighthouse reported homepage accessibility scores of 96 and flagged footer contrast plus visible-label/accessibility-name differences on blog-card placeholders and the Bowora badge. These findings did **not** reproduce in the 60-case current axe matrix. A further normal-motion mobile check scrolled each footer into view: the actual English footer background was `#121212`, Persian `#13261b`, and focused footer axe checks passed. Lighthouse's contrast finding assumes a white background. Do not change colors solely to satisfy that unconfirmed result. Retain the raw Lighthouse reports and investigate the tool/state discrepancy if accessibility scoring is a release gate; the reports do not establish a confirmed footer contrast defect.

## Recommended implementation order

1. Improve mobile hero rendering and image delivery; repeat mobile LCP measurements.
2. Add canonical-host/HTTPS and legacy redirects, adapting the deployment health check safely.
3. Fix search ranking/token matching and locale-sensitive store URLs.
4. Version/cache assets and reduce food-search payload.
5. Review long mobile content and optional bilingual food labels; then recheck accessibility in normal and reduced-motion modes.

## Evidence and reproduction

- [All deployed route results](origin-all-routes.json)
- [Full deployed SEO results](origin-seo.json)
- [234 public HTTP responses](http.json)
- [60 browser cases and 15 interaction checks](browser.json)
- [Eight performance runs](performance.json)
- [Follow-up footer and reference-search checks](verified-findings.json)
- [Mobile English screenshot](view---390-top.png), [mobile Persian screenshot](view--fa--390-top.png), [category screenshot](view--fa-calories-category-dairy-eggs--390-top.png)

Audit scripts are saved beside this report. Browser dependencies were installed outside the application at `/tmp/calkilo-audit-runtime` (`playwright`, `@axe-core/playwright`, `lighthouse`, `cheerio`). The scripts pin the then-current Cloudflare edge address; re-resolve DNS before future reruns. The origin SEO script is intended to run over SSH against `/var/www/calkilo-landing/current`.
