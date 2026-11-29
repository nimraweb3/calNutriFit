# Nutrition and exercise synchronization

## Single journal, immutable nutrition snapshots

All screens derive from the same authenticated `Store`. Food entries save the chosen food, source ID, source metadata, quantity, unit and scaled nutrition. Supplements have two distinct collections: saved product definitions and dated consumed-dose snapshots. Saving a product alone contributes nothing. Legacy supplement checkboxes remain supported and are counted once through `dailyBalance`.

`portion` validates serving conversions; serving-only products reject gram conversions. `scaleNutrition` scales known values and retains unknown flags. `dailyBalance` sums dated food and supplement snapshots and subtracts logged exercise once for the displayed net balance. Exercise does not increase the profile food target automatically, avoiding an additional allowance on top of an activity-based target. Net balance is a journal calculation, not a measured energy deficit.

New MET-based workouts use `(MET − 1) × 3.5 × weight / 200 × minutes`, with nonnegative active energy. One MET is the conventional resting reference ([Compendium](https://pacompendium.com/corrected-mets/)); estimates are not individual measurements. New entries retain MET, body weight, method and `energyKind`. Existing saved values are not retroactively recalculated and may include resting energy; the workout list labels this limitation. Mixed historical totals should not be interpreted as uniformly active calories. Manual active-calorie overrides do not require body weight. Planned-exercise identity prevents duplicate entries and deletion also clears the corresponding tick.

## Writes and feedback

`App.update` guards authentication, loaded state, connectivity and in-flight writes. It persists through `saveJournal` before replacing state or showing a nutrition confirmation. The confirmation is derived from newly saved IDs, offers a nutrient breakdown and remains dismissible without a timer. Undo removes only records that still exactly match the saved snapshots; stale undo requests fail rather than delete edited records. Editing can change portions, meal, optional time and date or create a separate copy. The old day and new day derive immediately from the same entries.

Saved product label edits affect future doses only. Changed labels lose source attribution; source metadata stays attached to old consumed doses. New optional snapshot fields use the existing JSON backend structures without requiring a new database migration.

## Search and performance

The 3,093-record USDA reference dataset and 18 recipe estimates load on demand in food selection and recipe editing. They are not bundled into the public landing page. Requests share an in-memory promise; failures leave starter foods usable. Search indexes are cached per food object, normalize aliases and support bounded typo tolerance. Ingredient search results are limited to 100 rendered choices.

## Remaining work

Authenticated persistence and cleanup passed through `scripts/check-nutrition-sync.mjs` using the existing synthetic account. Live NIH search/review and Roman Urdu food search passed in the browser. A supplement-review overflow found at a 390 px mobile viewport was corrected and retested with document content width equal to client width (375 px excluding scrollbar). Light and dark previews were inspected; this is not a complete every-route visual audit. Cross-device conflicts were not re-audited in this change. Exercise-target opt-in and a source-backed seasonal calendar are not implemented. Exact products absent from public sources require manual package-label entry. Refer to `NUTRITION_DATA_SOURCES.md` for source permissions and known coverage limits.
