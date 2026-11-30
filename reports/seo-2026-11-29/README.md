# Calkilo SEO and performance audit — 29 November 2026

## Assessment

The technical SEO foundation is strong. The highest-value work is improving mobile loading on the Persian entry pages and increasing the usefulness and search relevance of existing content. There is no evidence here of a sitewide indexing block or a confirmed Google penalty.

This was a read-only audit of the live website, the local export/source, and the supplied Search Console workbook. No application files, redirects, production settings, or spreadsheet cells were changed. Existing uncommitted work was preserved.

## Search performance

Source: `/Users/mohammad/Downloads/calkilo.com-Performance-on-Search-2026-11-29.xlsx`, Chart!A1:E93; Web search, 28 August–27 November 2026. The export ends two days before this audit.

| Metric | Full export | Previous 28 days: Oct 3–30 | Latest 28 days: Oct 31–Nov 27 | Change |
|---|---:|---:|---:|---:|
| Clicks | 2,017 | 642 | 618 | −3.7% |
| Impressions | 67,597 | 20,934 | 24,774 | +18.3% |
| CTR | 2.98% | 3.07% | 2.49% | −0.57 percentage points |
| Average position, approximately | 9.12 | 8.78 | 9.23 | 0.45 positions worse |

CTR is calculated from total clicks divided by total impressions. Position is impression-weighted from the export's rounded daily values; it is approximate. More impressions are not producing more clicks. This is consistent with a less favorable mix of rankings/queries, but the export cannot distinguish that from snippet changes or other causes.

The latest seven days have 93 clicks and 3,795 impressions, versus 136 and 5,414 in the previous seven days: declines of 31.6% and 29.9%. Treat the newest daily figures cautiously because the export does not identify whether they are finalized. Do not attribute this decline to the November server incident without page-level trends and crawl evidence.

### Where the traffic comes from

- Mobile: 1,892 clicks, **93.8%** of total clicks. Desktop: 114; tablet: 11. Source: Devices!A1:E4.
- Iran: 1,729 clicks, **85.7%** of total clicks. Italy: 170; United States: 44. Source: Countries!A1:E167.
- `/fa/photo-calorie-calculator/`: **1,357 clicks**, 18,917 impressions, 7.17% CTR, position 5.66. This is 66.5% of the clicks in the exported Pages rows. Source: Pages!A2:E2.
- The query `کالری شمار با عکس رایگان` contributes 401 clicks, with 37.23% CTR and position 1.79. Protect this existing strength. Source: Queries!A2:E2.

**Aggregation limits:** Queries and Pages each contain exactly 1,000 data rows and are not complete inventories. Page rows sum to 2,042 clicks and 69,279 impressions, while Chart totals are 2,017 and 67,597. Query rows sum to 1,137 clicks and 30,000 impressions. Different aggregation, privacy omissions, and row limits mean these dimensions must not be summed together or used interchangeably. Use Chart for site totals. The export has no query-by-page joins, page-level daily series, conversions, indexing coverage, or Core Web Vitals report.

## Priority actions

### 1. Improve mobile loading on the Persian homepage and photo guide

Three fresh-browser Lighthouse mobile tests gave `/fa/` a median performance score of **88**, with median LCP **3.28 seconds**. The photo guide scored **94**, with median LCP **2.93 seconds**. Both deserve attention because Iran/mobile dominate actual search traffic.

- On the Persian homepage, the LCP element is the hero dashboard image. It already has early HTML discovery, high fetch priority, responsive sources, and eager loading. Adding another preload is not the first fix. Investigate image delivery latency and appropriately sized AVIF variants; one run spent about 4.28 seconds fetching this image.
- On the photo guide, the LCP element is introductory text. Investigate CSS/font delivery and render delay. The source already uses font preloads and `font-display: swap`; avoid redundant requests or indiscriminate font changes.
- Lighthouse flags about 13–19 KiB of unused CSS and 25–26 KiB of unused JavaScript across sampled routes. Split shared landing-page styling/code where it materially reduces critical work.
- The Italian photo page has approximately 140 KiB of potential image-delivery savings. Optimize the identified images while preserving sharpness.
- HTML responses were `Cache-Control: no-cache` and Cloudflare `DYNAMIC`. Consider short edge caching for public static HTML only if deployment invalidation and freshness are handled. Versioned assets already have long-lived caching in the deployment configuration.

Acceptance: repeat mobile tests after each targeted change, then confirm field LCP ≤2.5s, INP ≤200ms, and CLS ≤0.1 at the 75th percentile. Lab TBT does not measure field INP. [Google's Web Vitals guidance](https://web.dev/articles/vitals).

### 2. Improve high-impression pages before adding more URLs

| Page | Clicks | Impressions | CTR | Avg. position |
|---|---:|---:|---:|---:|
| `/it/ai-calorie-tracker/` | 33 | 4,220 | 0.78% | 10.94 |
| `/it/photo-calorie-calculator/` | 55 | 3,357 | 1.64% | 7.10 |
| `/fa/calories/adas-polo/` | 21 | 1,965 | 1.07% | 7.74 |
| `/fa/calories/fesenjan/` | 6 | 1,609 | 0.37% | 7.26 |
| `/fa/calories/ghormeh-sabzi/` | 3 | 1,377 | 0.22% | 7.57 |

Source: Pages sheet. These are opportunities, not proof that the title or description alone is defective. Ranking, query intent, and search-result features affect CTR.

For Persian dishes, the pages already contain calorie answers, weight tables, calculators, source disclosures, and related links. Improve the differentiated information: recipe-specific ingredient weights, cooking yield, oil assumptions, and realistic weighed portions. Use defensible calculations and visible review details. The sampled adas-polo page identifies its figure as a cooking-source estimate, not laboratory data; preserve that distinction. Test concise titles/descriptions against the actual page-query combinations in Search Console, one group at a time.

For Italian content, obtain page-filtered query data before deciding whether the AI tracker and photo guide overlap. Existing redirects already consolidate the old free-photo landing pages; their presence in a three-month report does not establish current cannibalization.

### 3. Localize and curate the food-reference collection

The live sitemap contains **7,790 USDA reference detail URLs**. The source has **15 Persian food-name mappings**, of which 12 apply to reference detail URLs (the other three apply to preserved legacy food routes). The other **7,778 reference pages** fall back to English names. For example, the Abiyuch page combines Persian boilerplate with the English food name. This is a substantive relevance/usability opportunity for an audience that searches predominantly in Persian.

The 743 reference URLs appearing in the capped Pages export total only **23 clicks and 2,006 impressions**. This is not the complete collection's performance and does not establish that the remaining pages are unindexed. Publication age also differs across pages.

Start with foods supported by Persian query demand. Add accurate Persian names and synonyms, preserve precise raw/cooked distinctions and the original USDA identity, and provide useful serving context. Keep useful reference data accessible; do not blanket-delete or noindex thousands of pages based on this export alone. Review indexing coverage and user value first. Google's guidance emphasizes added value, clear sourcing, and demonstrable expertise: [helpful-content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).

### 4. Match the promise of “free” and “online” accurately

Many leading queries ask for free/online calorie calculation. The photo guide is an app download guide and demonstration, not an in-browser photo analyzer. It currently explains this clearly, including in-app purchases; preserve that honesty. The Persian homepage offers a working browser calculator based on food weight.

Make the browser calculator easy to reach from photo-related search entries. If product scope permits, a real browser photo trial would address a different user need, but it is a product decision, not a metadata fix. Do not advertise unlimited free photo analysis unless that is actually available.

### 5. Small cleanup and operational follow-up

Seven historical GSC URLs returned 404. They collectively contributed only **one click and seven impressions** in the export and are absent from the current sitemaps, so they are low priority:

- `/calorie-coder/`
- `/calorie-planner/`
- `/photo-calorie-counter/`
- `/it/calcolo-calorie-con-foto/`
- `/it/calcolo-calorie-foto-gratis/`
- `/it/calcolo-calorie-gratis/`
- `/zh/blog/practical-high-protein-meal-planning-simple-strategies-and-sample-day/`

Add a permanent redirect only when a genuinely equivalent replacement exists. A correct 404 is preferable to redirecting unrelated content to the homepage. Verify the intended replacements against the route map. [Google canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

The existing November 21 incident note records disk exhaustion and remediation, but explicitly does not prove the particular historical Google fetch failure. Validate recovery in Search Console and correlate any remaining 5xx timestamps with origin/Cloudflare logs. This audit did not inspect current server disk usage or access logs.

The Snappfood route exists in current uncommitted work and the local sitemap, but is absent from the live sitemap and returns 404 live. Treat it as an undeployed feature, not an existing live sitemap error. The legacy `/en/` directory returns 403; it is not a current canonical sitemap URL and is not linked in the audited inventory.

## Technical coverage and results

The live sitemaps list **8,108 unique canonical URLs**: 102 main pages, 42 blog pages, and 7,964 food URLs. The local sitemap includes one additional in-progress Snappfood URL.

The local exported HTML for all 8,108 live sitemap URLs was checked for titles, descriptions, H1s, canonicals, robots directives, document language, hreflang reciprocity, JSON-LD parsing, image alt attributes, and internal links. No failures or duplicate titles/descriptions were found. Every sitemap page was reachable through HTML links from the English homepage, with a maximum shortest-path depth of five links. Existing food audits also passed nutritional source/value and pagination checks for 7,969 local food pages; this local build is supporting evidence, not a substitute for live checks.

The completed live crawl covers the 8,108 sitemap URLs plus 81 additional URLs from Search Console. **All 8,108 current sitemap URLs returned HTTP 200 directly**, without redirects. They passed the same metadata, H1, canonical, language, reciprocal-hreflang, JSON-LD syntax, and alt-attribute checks, with no duplicate titles/descriptions or orphaned sitemap pages. The 81 historical URLs comprise 74 redirects ending in HTTP 200 and seven 404s. No 5xx responses or unresolved network failures were recorded. The only internal-link target outside the inventory is Cloudflare's email-protection utility. See `live-crawl-summary.json` for final status totals and findings. JSON-LD parsing verifies syntax, not Google rich-result eligibility or guaranteed appearance.

Other verified behavior:

- `robots.txt` permits Googlebot and advertises all three sitemaps.
- HTTP, `www`, missing trailing slash, and `/index.html` representative variants permanently redirect to canonical HTTPS URLs.
- A deliberately nonexistent route returns a real 404 with `noindex`.
- Six representative existing pages at 390px had no horizontal overflow, broken loaded images, or uncaught JavaScript errors. The seventh tested route was the undeployed Snappfood page.
- The Persian homepage calculator accepts Persian numerals: 200g of its default rice sample returned 260 kcal; a negative weight produced validation feedback.
- Main headings/content and crawlable links remained available without JavaScript on the Persian homepage, photo guide, and adas-polo page.
- Homepage reveal animations make an unscrolled full-page screenshot look blank below the fold; scrolling revealed the content. That screenshot artifact was not treated as missing content or a duplicate-page defect.
- English/Persian homepages have a low-resolution App Store badge flagged by Lighthouse. This is a minor visual-quality fix.

## Live mobile performance measurements

| Route | Runs | Performance score | LCP | Notes |
|---|---:|---:|---:|---|
| `/fa/` | 3 | 88 median | 3.28s median | LCP range 2.22–5.08s |
| `/fa/photo-calorie-calculator/` | 3 | 94 median | 2.93s median | LCP range 1.94–3.34s |
| `/` | 1 | 99 | 2.06s | Single lab sample |
| `/it/photo-calorie-calculator/` | 2 | 100 median | 1.50s median | Direct canonical URL |
| `/fa/calories/adas-polo/` | 1 | 97 | 2.50s | Single lab sample |
| `/calorie-calculator/` | 1 | 94 | 2.54s | Single lab sample |
| Old Italian free-photo URL | 1 | 96 | 1.98s | Redirect overhead; not comparable to direct load |

All twelve Lighthouse runs scored 100 for the automated SEO category. That category is a basic technical checklist, not a measure of rankings, authority, indexing, or content quality. CLS was 0–0.008 on these tests.

Method: Lighthouse 13.4.1, headless Chrome, fresh browser per run, default simulated mobile throttling (150ms RTT, approximately 1.6Mbps throughput, 4× CPU slowdown), live site, third parties not deliberately blocked. This is lab data from this machine/network, not measurements of actual Iranian mobile visitors. Network variability was substantial. The PageSpeed API returned quota error 429, so current CrUX/field data was not obtained. No field Core Web Vitals pass/fail claim is made.

## Recommended next sequence

1. Optimize and remeasure the two Persian entry pages; confirm actual mobile field metrics when available.
2. Improve the five opportunity pages above, using page-filtered Search Console queries and accurate content.
3. Localize a focused group of high-demand reference foods and strengthen useful internal links from relevant hubs.
4. Add equivalent redirects for valuable retired URLs, validate the previous crawl-error recovery, and publish Snappfood only when the feature is ready.
5. Compare finalized 28-day page/query trends after changes, tracking organic visits through calculator use and app-store clicks. Do not infer install/conversion performance from search clicks alone.

Remaining visibility gaps: Search Console Page Indexing/Crawl Stats/URL Inspection, Google-selected canonicals, real-user Core Web Vitals, backlink quality, and installation/conversion analytics were not available in the supplied export. A crawlable HTTP 200 page is not proof that Google indexes it.

Evidence files in this directory: `live-crawl-summary.json`, compressed `live-crawl.jsonl.gz` and `local-inventory.json.gz`, the three downloaded sitemaps, `gsc-data.json`, `performance*.json`, `lighthouse*.json`, `browser.json`, `interaction.json`, `redirects.json`, and the local audit logs. Full-inventory checks were automated; manual content and browser review sampled the key page templates and search entry pages.
