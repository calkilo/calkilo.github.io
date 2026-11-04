# Persian calculator and food-page improvements — 4 November 2026

## Scope and existing behavior

Implemented the first Persian-focused priorities from the November Search Console analysis. The free homepage calculator, unique food titles/descriptions, self canonicals, reference citations, recipe-estimate labels, and falafel/pizza serving examples already existed. Existing URLs, nutrition source values, redirect mappings and crawler policy were retained.

## Changes

- Homepage hero now describes the free browser weight calculator separately from app photo analysis, diary and macros. The calculator includes its formula, a rice example, and the distinction between meal calories and daily energy requirements.
- Food search accepts common query spellings (قرمه سبزی, فسنجون), Arabic letter variants, spaces and Persian joining characters. Results select a matching food; an empty result disables selection and adding rather than retaining an unrelated food.
- Shared weight parsing accepts Persian/Arabic digits and decimals, and rejects empty, nonpositive, over-5000g, hexadecimal, scientific and malformed input across the homepage, portion calculator and reference nutrition calculator.
- Falafel, pizza, adas polo, ghormeh sabzi, fesenjan and kabab tabei now have semantic serving tables in initial HTML. Each uses existing per-100g source data and explicitly hypothetical serving weights. Added preparation-specific explanations and priority related-food links.
- Food pages link directly to the free meal calculator and use an explicit app-download CTA. Recipe-page FAQs now give a defined hypothetical 200g example instead of a generic answer.

## Validation

- `npx tsc --noEmit`, `npm run lint`, `npm test`: passed (6 JavaScript tests and 2 Python redirect tests).
- `CALKILO_OFFLINE_BUILD=1 npm run build`: passed, 8,415 static pages. Used the existing offline blog snapshot, without refreshing remote content.
- `npm run seo:audit`: passed for 8,108 canonical URLs and the six existing consolidations.
- `npm run seo:food-audit`: passed for 7,969 food pages, including source values, canonical URLs, schema, sitemap and crawlable links.
- Playwright on the production export: all six priority pages at 390px and 1440px had one H1, the expected canonical, three serving rows, no horizontal overflow, and no captured page errors. Tables remained readable with JavaScript disabled; homepage calculator markup was server rendered.
- Calculator checks: 200g rice = 260 kcal, 30g falafel = 99.9 kcal, total = 359.9 kcal; removal leaves 99.9 kcal. Persian decimal input, search aliases, unmatched searches and invalid weights passed. The kabab tabei calculator returned 354 kcal for 200g.
- Mobile screenshots visually reviewed for the calculator and fesenjan table. `git diff --check` passed.
- Pre-existing changes to `data/blog-manifest.json` and `public/_redirects` were byte-for-byte unchanged after the build.

## Deployment and measurement remaining

No production deployment or Search Console account changes were performed. Local preview success does not establish current Googlebot access, live redirects, Google-selected canonicals, analytics receipt or field Core Web Vitals. Verify those after deployment and annotate the actual deployment date. Compare full 28-day windows for the changed pages, with query, device and country segmentation; monitor calculator use and store-click conversion alongside clicks. Italian copy and performance profiling remain separate follow-up work.
