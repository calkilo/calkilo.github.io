# Italian SEO improvements — 4 November 2026

## Review and changes

Reviewed `/it/photo-calorie-calculator/` and `/it/ai-calorie-tracker/`. Distinct metadata, self canonicals, language alternates, permanent consolidation mappings, Italian food examples and photo-analysis limitations already existed. Retained the photo-page title and existing URLs.

- Localized example nutrition labels to Calorie, Proteine, Carboidrati and Grassi; corrected the illustration's Italian alt text.
- Replaced the ambiguous free-trial header CTA with “Scarica Calkilo” on both guides. Added visible download/purchase and app/internet conditions beside the introductory copy.
- Added contextual links between the photo workflow and daily diary near the top of each page.
- Added photo FAQs explaining free download versus scan access, and that the page itself does not analyze uploads.
- Refined the tracker title, introduction, highlights and illustrative workflow around daily records and totals. Its sample is explicitly one illustrative meal, not a daily total, personal target or actual analysis.
- Added diary pricing/access explanations and FAQs. No new free allowance, subscription price or entitlement was invented.
- Updated the Italian tracker link label to describe the diary; marked the linked English FAQ's language in its description.

## Checks

- `npm run lint`, `npm test`: passed (6 JavaScript tests and 2 Python redirect tests).
- `CALKILO_OFFLINE_BUILD=1 npm run build`: passed, including TypeScript and 8,415 static pages.
- `npm run seo:audit`: passed for 8,108 canonical URLs and all six existing consolidations.
- Production-export browser checks at 390px and 1440px: both pages return 200, one H1, Italian document language, correct self canonical/hreflang, schema title matching document title, Italian example labels, access disclosures and no horizontal overflow.
- Links between the two pages work during client navigation, with updated metadata and tracker content. Initial content and labels are present with JavaScript disabled. Both retired Italian aliases return a single 301 to the retained photo guide on the local preview.
- No page errors captured on final browser loads. Mobile tracker example visually reviewed.
- One initial browser assertion used rendered innerText for a CSS-uppercase kicker; it was corrected to textContent and passed. No product defect was involved.
- `git diff --check` passed. Hash checks confirmed existing Persian files, user-modified blog manifest and redirect file were unchanged.

## Remaining external checks

Not deployed. Live redirect/indexing verification, Search Console measurements, storefront entitlement confirmation and independent native-speaker review remain outside these local checks. Record the deployment date and compare full 28-day page/query windows, including the retired URLs in the photo group.
