# W4 Component Inventory — Cari.In Web

> Architecture: Server Components by default, small Client Components only for
> browser interaction.

| Component | File | Runtime | Main contract |
|---|---|---|---|
| `Button` | `src/components/ui/button.tsx` | Server-compatible | `primary`, `secondary`, `ghost`; button/internal/external link |
| `Container` | `src/components/ui/container.tsx` | Server | centered default/narrow container |
| `Section` | `src/components/ui/section.tsx` | Server | semantic H2 section with copy/action/tone/spacing |
| `Badge` | `src/components/ui/badge.tsx` | Server | semantic tones and frozen report label helpers |
| `Input` | `src/components/ui/input.tsx` | Server-compatible | labelled native input with description/error wiring |
| `SearchField` | `src/components/ui/search-field.tsx` | Client | local input state and safe `/laporan?q=...` routing |
| `Card` | `src/components/ui/card.tsx` | Server | article/div, title, description, media, footer, action-safe link |
| `EmptyState` | `src/components/ui/empty-state.tsx` | Server | friendly status copy plus optional recovery action |
| `Icon` | `src/components/ui/icon.tsx` | Server-compatible | small typed inline SVG set, decorative by default |
| `Logo` | `src/components/layout/logo.tsx` | Server-compatible | home link and Cari.In brand mark |
| `SiteHeader` | `src/components/layout/site-header.tsx` | Client | active route and accessible mobile navigation |
| `SiteFooter` | `src/components/layout/site-footer.tsx` | Server | brand, navigation, privacy, FAQ, and app CTA |
| `ReportPreviewCard` | `src/components/landing/report-preview-card.tsx` | Server | presentation-only consumer of frozen public DTO |

## Composition rules

- `Button` renders a native button for actions, Next Link for internal navigation,
  and native anchor for the mobile scheme/external targets.
- `Card` never makes its entire surface interactive when footer actions or other
  controls may be present. Only the optional title link is interactive.
- Type/status wording comes from centralized frozen mappings, not ad-hoc card
  strings.
- `Input` requires `id` and visible `label`; description/error are optional but
  always connected when present.
- `Section` owns H2 semantics. Content inside a section begins at H3.
- `SearchField` delegates normalization and PII checks to the public-data contract
  utilities instead of maintaining a second security pipeline.

## Styling tokens

W4 retains the W2 palette and adds only semantic aliases needed by components:
brand/strong brand, background/surface, accessible muted text, warning/danger
foreground/background pairs, focus ring, and existing status pairs. Responsive
gutter changes follow 768px and 1024px references.

## Deferred components

Filter sheet, pagination, modal/dialog abstraction, carousel, chart, toast,
lightbox, theme provider, dashboard report card, and detail media component remain
deferred until a permitted sprint has a real consumer.
