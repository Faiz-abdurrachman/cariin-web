# W4D Catalog Redesign Plan

Reference: supplied liquid-glass catalog screenshot. This plan changes presentation only. No database, Supabase, authentication, chat, or public data projection behavior is changed.

| Section / component | Current problem | New direction | Glass level | Layout |
|---|---|---|---|---|
| `/laporan` shell | Flat background and isolated blocks | Atmospheric catalog scene with blue/mint light and rounded footer transition | None | Full-width backdrop; constrained content |
| Page header | Result count competes as white card | Editorial title left, compact translucent count chip right | Medium | 8/4 split at desktop |
| Search toolbar | Form fields read as admin controls | One large frosted control surface: search, sort, arrow submit, privacy line, quick filter rail | Strong | Full width; stack at 768 px |
| Filter panel | Generic outlined sidebar | Frosted “Filter” surface, reset utility, select pills, thin internal rules | Medium | Sticky 16/84 desktop; details on mobile |
| `PublicReportCard` | Generic `Card` box with table metadata | Custom image-first object card, one type badge, status chip, title, location/date line, category, detail link, save affordance | Subtle | 3-column desktop, 2-column tablet, 1-column mobile |
| `ReportMedia` | Striped no-photo state | Soft radial field with category object cue and privacy label; photo mode stays public URL only | None/Subtle | 11–13rem desktop, responsive ratio |
| Active filters | Heavy blue chips | Compact translucent utility pills with clear icon | Subtle | Inline rail |
| Empty/error states | Generic box after toolbar | Keep semantic state, reduce surrounding chrome and preserve safe copy | None | Content width |
| Pagination | White bordered mini-cards | Quiet pagination rail with one blue current state | None | Centered |
| Site footer on catalog | Dark block disconnected from light scene | Keep content, add catalog-specific rounded top and ambient bleed | None | Full width midnight scene |

## Glass Budget

Strong is reserved for the search/filter control surface. Medium is limited to the header, result count, and sidebar. Normal report cards use a hybrid surface; no blur is applied to every item. No animated blur is introduced.

## Responsive Intent

- 320–430 px: header remains compact, search surface stacks, quick filters scroll only within their own row, sidebar becomes native details, cards keep readable media ratio and 44 px targets.
- 768 px: two-column report grid and controlled toolbar; no horizontal page overflow.
- 1024–1440 px: 16/84 split with sticky sidebar, three-column report grid, spacious title/search rhythm, and atmospheric light extending beyond the container.

## Interaction and Accessibility

- Search remains a native GET form with existing safe query normalization.
- Quick filters are links with current state exposed through `aria-current`.
- Filter selects keep labels and keyboard behavior; mobile details remains native disclosure.
- Save/bookmark affordance is explicitly labelled and does not replace the detail link.
- Media fallback never reveals private fields and uses visible text for the privacy state.
- Focus rings, contrast, reduced motion, and opaque fallback remain global requirements.
