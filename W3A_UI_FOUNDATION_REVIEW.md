# W3A UI Foundation Review — Cari.In Web

> Scope: foundation only. No landing page, dashboard, report card system, or
> final production UI was created in W3A.

## UI Foundation Verdict

The current layout and token layer are suitable for incremental W4 work. `Logo`,
`SiteHeader`, and `SiteFooter` are reusable Server Components; final primitives
do not yet exist. The correct W4 approach is to evolve these composites and add
only the primitives consumed by landing/dashboard work, not introduce a large
component library.

The review used W2's design system as source of truth and the UI/UX review
checklist for accessibility, touch targets, responsive behavior, visual state,
and reduced motion.

## Accessibility Foundation

| Requirement | Current status | W4 action |
|---|---|---|
| Semantic landmarks | Pass: header/nav/main/footer | Add `section`/`aside` labels as content appears |
| Heading hierarchy | Pass on placeholders: one H1 | Keep H1 once per page; section titles H2, card titles H3 |
| Skip link | Pass | Preserve first-focus position and unique `#konten-utama` |
| Visible focus | Pass after patch for links, summary, buttons, and form controls | Component variants must not remove outline |
| Keyboard navigation | Pass for existing native links/details | Test mobile menu, search, accordion, and future filter sheet |
| Link vs button | Pass on existing navigation | Links navigate; buttons mutate/toggle/submit |
| Touch target | Current header/footer links patched to minimum 44px | Enforce on all W4 controls/chip dismiss buttons |
| Contrast | Most active pairs pass | Replace or constrain low-contrast muted/warning/error pairs |
| Reduced motion | Pass baseline | Every new animation must inherit reduced-motion behavior |
| Image alt | Not implemented | Use moderated item/category description; never raw text/path/identifier |
| Error message | Not implemented | Place near input, connect with `aria-describedby`, announce appropriately |
| Loading status | Not implemented | Preserve layout; polite live text; no full-screen spinner for filter refresh |
| Screen-reader text | Static status exists | Add result count, loading, current page, and photo treatment text |
| Color-only state | No current violation | Type/status badges require text and optional icon, never color alone |
| Active navigation | Missing | Add non-color indicator and `aria-current="page"` in W4 |
| Route focus | Not implemented | Move focus to main heading after stateful navigation where needed |

The native `<details>` menu is acceptable for the placeholder without client
JavaScript. If W4 replaces it with the specified mobile sheet, it must trap focus,
close on Escape, restore focus, and prevent background interaction.

## Design Token Audit

| Token area | Condition | Risk | Recommendation |
|---|---|---|---|
| Brand colors | Matches W2 blue/orange/emerald/violet | None | Preserve brand values |
| Semantic surfaces/text | Clear naming and light-only scope | `text-muted` contrast is 2.56:1 on white | Do not use for normal text; add accessible muted role |
| Status colors | Accessible text/background pairs: lost 6.88, found 7.29, resolved 8.19 | Base accent alone may not pass on white | Use defined `*-text` + `*-bg` pairs and text/icon labels |
| Error/warning | Raw values exist | White-on-error 3.76; white-on-warning 2.15 | Define accessible `on-error`/`on-warning` pairs before components |
| Typography | W2 stack and readable base line-height | Inter is not actually loaded; system fallback is used | Choose self-hosted/`next/font` strategy without remote build dependency |
| Spacing | Compact 4/8-based scale | None | Reuse; do not add arbitrary gaps |
| Radius | W2 scale complete | None | Map by component role |
| Shadow | Only used `sm`/`md` subset | No current need for full scale | Add larger roles only when a component needs them |
| Container | 1200px semantic token | None | Keep adaptive gutters at 375/768/1024/1440 checks |
| Breakpoints | Placeholder uses 640/896 behavior | Does not yet match dashboard 768/1024 freeze | W4 page/grid CSS must use frozen 768/1024 breakpoints |
| Focus ring | Semantic primary ring, offset 3px | W2 says 2px offset; current is still visible/accessibile | Standardize in primitive spec, avoid per-component overrides |
| Border | Semantic border roles available | One hardcoded green border in SetupNotice | Remove SetupNotice with placeholder; don't propagate hardcoded value |
| Dark mode | Correctly not implemented | None | Do not force dark mode outside scope |

No recurring hardcoded component style exists yet. The logo's brand SVG colors
and the temporary SetupNotice border are isolated, not a reason to expand tokens.

## W4 Component Foundation

Create/evolve only these components when their first real consumer is added:

| Component | W4 requirement |
|---|---|
| `Button` | Native button/link variants, 44px minimum, disabled/loading semantics, visible focus |
| `Container` | 1200px max width and frozen adaptive gutters |
| `Section` | Semantic element, optional labelled heading, consistent vertical rhythm |
| `Badge` | Type/status text plus optional decorative SVG; accessible status pairs |
| `Input` / `SearchField` | Visible label, helper/error IDs, submit behavior, no placeholder-only label |
| `Card` | Surface/border/radius roles; avoid making the whole card conflict with nested links |
| `Navbar` | Evolve `SiteHeader`; active route, mobile menu focus behavior, 44px targets |
| `Footer` | Evolve `SiteFooter`; keep privacy statement and semantic link groups |
| `EmptyState` | Needed by latest-report sections and future dashboard; message + in-scope recovery action |

Do not create filter sheet, pagination, lightbox, modal abstraction, carousel,
chart, toast, or theme provider before a real W4/W5 requirement consumes it.

## Responsive Requirements for W4

- Verify 375px, 768px, 1024px, and 1440px.
- No horizontal page scroll; do not disable browser zoom.
- Base mobile body size remains at least 16px.
- Text measure stays roughly 60–75 characters on desktop.
- Reserve image aspect ratio and dimensions before loading.
- Fixed/sticky UI must reserve content space.
- Landscape and 200% zoom remain operable.
- Do not rely on hover for any action.

## SEO/Content Foundation Requirements

- Keep W3/W3A placeholders noindex until replaced.
- Landing, about, FAQ, and privacy may opt into index only after final content
  review.
- Filter/search pages stay noindex/follow.
- Detail title/description/OG/alt must use validated moderated fields only.
- `blurred` images must never be used as OG images.
- Archived/taken-down pages must not repeat old content.
- Add canonical and sitemap only with a validated production site origin.

## Finding

## W3A-010 — Some Design Tokens and Interaction States Are Not Yet Accessible Components

**Severity:** Low  
**Area:** Accessibility  
**Location:** `src/app/globals.css`, `src/components/layout`  
**Evidence:** Muted/error/warning token pairings do not all meet normal-text contrast; active navigation, form error/loading behavior, final breakpoints, and mobile focus containment are not implemented.  
**Impact:** Reusing raw tokens or placeholder navigation without component rules could create contrast, orientation, keyboard, and status-understanding failures in W4.  
**Recommendation:** Use the W4 component requirements above; verify contrast and keyboard behavior in component tests before composing the landing/dashboard. Current focus/touch baseline was minimally patched.  
**Required Before W4:** No

## UI Decision

```text
Layout shell reusable: YES
Final primitive library exists: NO
Ready to build primitives incrementally: YES
Ready for final dashboard/detail UI: NO
Dark mode required: NO
Large UI dependency required: NO
```
