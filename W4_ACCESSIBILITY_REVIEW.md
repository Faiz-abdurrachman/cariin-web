# W4 Accessibility Review — Cari.In Web

> Target: WCAG 2.2 AA baseline  
> Scope: design primitives, global shell, static landing, unavailable report page

## Review result

The W4 baseline passes static semantic/component tests and manual browser keyboard
checks performed during implementation. This is not a substitute for a full
screen-reader and assistive-technology release audit, which remains a later gate.

## Semantics and navigation

| Requirement | W4 result |
|---|---|
| Skip link | First focusable link targets unique `#konten-utama` |
| Landmarks | Semantic header, nav, main, section, article, and footer |
| Heading hierarchy | One H1; sections use H2; cards/features use H3 |
| Active navigation | `aria-current="page"` plus visible underline, not color only |
| Mobile menu | Native button, `aria-expanded`, `aria-controls`, Escape close |
| Focus restoration | Escape returns focus to the mobile menu trigger |
| Focus visibility | Shared outline and semantic focus-ring token |
| Touch targets | Buttons, links, summary controls, and nav targets ≥44px |

The mobile menu is non-modal and expands within document flow. It does not cover
or inert the rest of the page, so a modal focus trap and body scroll lock are not
used. Keyboard focus moves to the first menu link on open and returns to the
trigger on Escape.

## Forms

- Search has a visible label and explanatory description.
- Description/error IDs are composed into `aria-describedby`.
- Invalid state uses `aria-invalid`, `aria-errormessage`, text, and an alert role.
- Empty search routes safely to `/laporan`; short and PII-shaped values receive
  human-readable errors before URL navigation.
- Placeholder text is an example, never the only accessible label.

## Color and state

- Muted normal text was raised from the inaccessible baseline to `#64748b`.
- Warning and danger roles use dark foreground tokens on light surfaces.
- Lost, found, resolved, preview, active navigation, and invalid states all include
  text or shape indicators in addition to color.
- Focus is shown with both an outline and a low-opacity ring.
- No CSS blur is used as a privacy control.

## Media and motion

- W4 preview fixtures use no image URLs and render a labelled no-photo state.
- Decorative hero illustration is hidden from the accessibility tree.
- Meaningful icons are paired with text; decorative SVGs use `aria-hidden`.
- `prefers-reduced-motion` disables transitions and decorative rotations.
- No autoplay, carousel, parallax, or time-based interaction is present.

## Responsive and zoom review

| Reference width | Review outcome |
|---|---|
| 320px | Single column, full-width actions, in-flow menu, no horizontal overflow |
| 375px | Mobile content/gutters and touch targets remain usable |
| 768px | Two-column preview/safety layout, adaptive 24px gutters |
| 1024px | Desktop navigation and four-step flow, adaptive 32px gutters |
| 1440px | Content capped at 1200px; text measure does not stretch indefinitely |

CSS uses wrapping grids, `minmax(0, 1fr)`, `overflow-wrap`, and a 320px minimum
viewport baseline. Browser zoom is not disabled.

## Remaining release-level checks

- Manual screen-reader pass on NVDA/VoiceOver/TalkBack.
- 200% and 400% zoom checks across supported browsers.
- Automated axe/WCAG scan if an approved lightweight test dependency is added.
- Cross-browser contrast review after real public media and dashboard states exist.
