# Nutrition upgrade verification — 28 November 2026

- `npm test`: 16 files, **99 tests passed**.
- `npm run build`: TypeScript, Vite production build and public HTML prerender **passed**. The existing large authenticated-app chunk remains a non-fatal warning (~604 KB minified, ~157 KB gzip); the USDA dataset is fetched on demand.
- `git diff --check`: passed.
- `node scripts/check-nutrition-sync.mjs`: **passed** using the existing synthetic account. Source provenance and meal time, half-serving elemental magnesium, unknown macro flags and active workout metadata survived a fresh sign-in and database read. Daily net total matched expectations. Undo persisted. All newly created synthetic records were removed and removal verified. No personal user records were used.
- Browser: local preview at port 5182; Roman Urdu “amrood” found USDA guava, displayed source ID 173044, household units and micronutrients. NIH search returned real label candidates; reviewing Metabolic Maintenance opened label 25018, 1 capsule, 125 mg magnesium and 10 mg vitamin C. Collection confirmation remains distinct from intake.
- Mobile/dark: fixed horizontal overflow caused by reusing a flex notice layout for label review. Retested at requested 390 × 844 viewport: document/client width both 375 px, no horizontal overflow. Reset viewport afterward.
- Public footer prerender regression from importing a separate component was found and fixed; final production prerender passed.
- Data: 3,093 imported USDA records, plus 18 ingredient-calculated regional example recipes. Missing values and unresolved exact products are not invented.

Not deployed during this continuation. No fresh Lighthouse score is claimed. Broader authenticated browser workflows, every-screen visual regression, seasonal produce calendar and an opt-in exercise-adjusted food target remain future work. Source-specific permission and exact-product limitations are recorded in NUTRITION_DATA_SOURCES.md.
