# CalNutriFit design system

The visual direction combines food photography, a clear daily energy gauge, a working week selector and distinct nutrient colors. Existing journal, authentication and calculation logic remains authoritative.

## Tokens

The final semantic palette is in `src/wellness.css`, loaded after legacy component geometry. Use variables rather than new literal colors in components.

| Token | Light | Dark |
|---|---|---|
| Canvas | #F6F8F3 | #111710 |
| Surface | #FFFFFF | #1B241C |
| Raised | #EDF2E9 | #243026 |
| Text | #20291E | #F1F5ED |
| Muted text | #596452 | #ABB7A8 |
| Border | #DBE3D5 | #354236 |
| Lime action | #ADE45B | #B8E86B |
| Soft lime | #D6F3A5 | #344720 |
| Text accent | #386515 | #B8E86B |
| Carbs / water | #E1EFF3 | #23383E |
| Fat | #FFEAD5 | #423224 |
| Fiber | #E8EEDF | #2B3826 |

Lime buttons use dark #20300F text in both themes. Do not place white text on lime. Protein uses soft lime. Color is always accompanied by a label and value.

## Typography and spacing

Manrope is the sole UI family, with a sans-serif fallback. Body 14px, supporting text 12px, section headings 17px, page headings 26–30px. Editorial hero 40–68px. Use tabular nutrition values where appropriate. Spacing follows approximately 4/8/12/16/24/32px; dense data labels may be smaller but must retain contrast.

## Components

Cards have 20–26px radii and restrained borders. Primary actions use lime, secondary actions a surface with a border. Touch targets are at least 44px for shared controls. Inputs retain visible labels, focus rings and errors. Dialogs retain Radix focus management and Escape dismissal. At phone widths they become bottom sheets. Empty food photos use one consistent utensil placeholder; never substitute unrelated meals. Recipe photos supplied by the user take precedence.

The calorie gauge caps its arc at 100%, while the number remains accurate above target. No target is an explicit state. Exercise stays separate from the food target to avoid double counting. The week selector uses journal-local dates and real date changes. Unknown nutrition stays unknown.

## Responsive behavior

Desktop: 224px navigation, a flexible main journal and supporting column. At 850px the dashboard stacks. At 768px navigation moves to a bottom bar with Home, Diary, quick food add, Trends and More; the full menu remains available. At 480px macros use two columns and dialogs become bottom sheets. Content reserves bottom space and device safe-area insets.

## Themes and motion

Theme preference retains the existing storage behavior. Both themes use semantic surfaces; no filter-based inversion. Hover feedback is 160ms, gauge transitions 220ms. Smooth scrolling and transitions respect prefers-reduced-motion. The old decorative Three.js scene is no longer imported or loaded by the landing page.

## Maintenance

Keep data operations in the existing journal/store modules. Use `FoodImage`, `WeekCalendar`, `CalorieGauge` and shared Card/Modal controls. New UI should use this stylesheet rather than adding another override file. Legacy styles still supply geometry for older screens; consolidate them incrementally when those components are refactored.
