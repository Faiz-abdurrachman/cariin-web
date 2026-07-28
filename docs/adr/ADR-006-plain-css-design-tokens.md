# ADR-006 — Plain CSS Design Tokens

## Status
Accepted

## Context

W2 membekukan brand palette, typography, spacing, radius, shadow, focus, dan
responsive direction, tetapi tidak membekukan Tailwind atau UI framework. W3
hanya membutuhkan fondasi styling, bukan final UI library.

## Decision

Gunakan semantic CSS custom properties dan plain CSS. Jangan menambah utility
framework atau component library besar tanpa kebutuhan W4 yang terukur.

## Alternatives Considered

- Tailwind CSS.
- CSS Modules per component.
- CSS-in-JS.
- Prebuilt design-system library.

## Consequences

Token mudah diaudit dan tidak menambah client runtime. Discipline diperlukan agar
component styles tidak kembali ke hardcoded values yang berulang.

## Security Impact

Tidak ada runtime styling atau third-party script tambahan. CSP dan dependency
surface tetap lebih kecil.

## Revisit When

Plain CSS menimbulkan duplication nyata atau kebutuhan component variants tidak
lagi maintainable.
