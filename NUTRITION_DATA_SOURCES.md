# Nutrition data sources and import record

Updated 28 November 2026. This release preserves existing starter foods as estimates and adds a separate, traceable reference library. It does not claim complete coverage of Pakistani foods or current restaurant menus.

## Shipped datasets

- **3,093 USDA SR Legacy foods**, April 2018 release. [Official downloads](https://fdc.nal.usda.gov/download-datasets/), [API and CC0 terms](https://fdc.nal.usda.gov/api-guide/). The reproducible importer is `scripts/import-usda.py`. Source ZIP SHA-256: `b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0`. Full category counts, nutrient coverage and rejection report: `public/data/usda-import-report.json`. Zero rejected records from the selected categories; this is a selected subset, not the entire USDA database.
- Categories: 814 vegetables, 109 historical US restaurant foods, 216 fats/oils, 291 dairy/eggs, 383 poultry, 290 legumes, 355 fruit/juice records, 181 grains/pasta, 137 nuts/seeds, 63 spices/herbs, 254 soups/sauces/gravies. These counts are records, not unique varieties.
- **18 authored Pakistani-style example recipes**, calculated with quantities and FDC ingredient IDs in `scripts/build-regional-foods.py`. Biryani, pulao, dal, khichdi, chana masala, vegetable dishes, chicken karahi/keema/palak, chapati and paratha. These are estimates, not laboratory measurements or a standardized authentic recipe. They omit added salt unless explicitly listed. They assume ingredients and cooking liquid are retained. Heat-sensitive vitamins are omitted because retention is not modeled. No cooked yield or water density is invented: only fractional recipe servings can be logged. Users can create a recipe matching their actual ingredients in Recipe Studio.
- English, Urdu and Roman Urdu search aliases include amrood/امرود, aam/آم, khajoor, amlok/japani phal, bhindi, palak and yakhni. Yakhni can find broth/stock; chicken feet remains a separate record. No unverified collagen or bone-mineral extraction values were generated. Fruit search does not make unsupported seasonal availability claims.

## Live, user-initiated providers

**NIH Dietary Supplement Label Database:** [API documentation](https://api.ods.od.nih.gov/dsld/v9/), public CC0 label records. Searches return candidate US labels, not guaranteed exact matches. The user reviews brand, label date, serving and ingredient quantities, then explicitly confirms saving. Labels are manufacturer declarations, not independent testing. Only an explicit elemental magnesium nutrient row contributes magnesium; compound weight never substitutes. Variable-serving labels and unsupported units fail safely. IU is not assumed to equal micrograms. Half a label serving scales every known amount once.

**Open Food Facts:** [API documentation](https://openfoodfacts.github.io/openfoodfacts-server/api/), ODbL database attribution retained. Barcode lookups are community data, not verified manufacturer claims. Weight and volume bases are separate; volume entries cannot be converted to grams. Ambiguous serving bases require manual entry. No provider image assets are copied.

Public lookups send only the query or barcode, never health logs. Fixed HTTPS host allowlist, 15-second timeout, 2 MB response limit, no redirect following, no credentials, runtime validation, request spacing and a bounded 10-minute memory cache. No API secrets or paid dependencies are needed. Provider availability and CORS are external dependencies; manual entry remains available.

## Blocked or deliberately not imported

- [IFCT 2017](https://www.nin.res.in/ebooks/IFCT2017.pdf): the official publication restricts electronic reproduction/product use without written permission. No third-party mirror license overrides that restriction.
- [Pakistan composition tables directory](https://www.fao.org/infoods/infoods/tables-and-databases/pakistan/en/): no machine-readable import or sufficiently clear redistribution authorization was established in this work. Regional examples use disclosed USDA ingredient calculations instead.
- [McDonald’s Pakistan guide](https://www.mcdonalds.com.pk/nutritional-guide/): publicly viewable, but reproduction permission was not established and conflicting burger values were observed. The app links to the official guide and supports manual label entry. The USDA US restaurant subset is explicitly historical and country-specific. KFC and other Pakistani chains are not represented as official imports.
- Free Soul Magnesium Glycinate: an exact current manufacturer label was not established. NIH search can return unrelated products; the app requires review and supports manual exact-package entry rather than assigning another brand’s magnesium value.

## Data integrity

Unknown core nutrients are flagged with `missing`; a numeric internal placeholder does not mean a measured zero. Micronutrients remain absent when unknown. Copper units are normalized to micrograms; vitamin A RAE and folate DFE are not conflated with incompatible totals. Saved food and dose snapshots retain their original values and provenance. Editing a saved supplement’s identity or nutrient label removes provider attribution from future entries; existing dose snapshots remain unchanged.

## Verification and remaining limits

Automated tests cover label normalization, half-servings, elemental magnesium, unknown nutrients, volume/weight rejection, source IDs, Urdu and typo search, save/undo, day moves, supplement collection separation and exercise energy. The synthetic-account integration check passed live sign-in, save, fresh sign-in/reload, source/time snapshots, half-serving magnesium, unknown flags, active workout metadata, daily net totals and persisted undo. Test-created records were removed and cleanup verified. Live browser search and review of NIH label 25018 also passed; this verifies provider connectivity, not the correctness of every external label. Offline data is not automatically refreshed. No medical dosing advice, universal food coverage, seasonal calendar or current restaurant completeness is claimed.
