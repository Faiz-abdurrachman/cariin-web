# Cari.In Web UI/UX Specification

## Landing Information Flow

1. **Orient:** floating header and hero statement.
2. **Act:** Spotlight search is the primary task; app/browse CTAs are secondary to the search surface.
3. **Recognize:** latest report previews show how public information is structured.
4. **Understand:** timeline explains the web-to-app journey.
5. **Trust:** navy capabilities and pale-blue privacy sections explain boundaries.
6. **Resolve uncertainty:** FAQ exposes concise answers with explicit expanded state.
7. **Continue:** closing CTA and footer provide app/browse paths.

## Responsive Behavior

| Range | Behavior |
|---|---|
| 320–767 px | Single column, menu sheet, stacked CTA, product visual after actions, vertical timeline |
| 768–895 px | Spacious single flow, two-column content where useful, mobile navigation retained |
| 896–1023 px | Editorial privacy/FAQ splits may activate; desktop navigation available |
| 1024–1359 px | Split hero and horizontal timeline; visual layers stay within viewport |
| 1360 px+ | Controlled grid breakout for hero visual; container remains 1240 px |

No breakpoint may introduce horizontal page scrolling. Hero layers may overlap only inside an overflow-clipped atmospheric section.

## Navigation

- Active state uses text weight, light surface, and underline—not color alone.
- Mobile trigger exposes `aria-controls` and `aria-expanded`.
- Opening menu focuses the first navigation link.
- Escape closes the menu and restores trigger focus.
- Route change, scrim click, app link, or navigation link closes the menu.

## Search

- Field label and privacy description remain programmatically associated.
- Placeholder gives concrete object/location examples.
- Blank query may open the report catalog; invalid or unsafe query is rejected by existing search route validation.
- Quick filters are optional direct links, never required to complete search.

## Latest Reports

- Segmented control uses two tabs: Hilang and Ditemukan.
- Pointer click or Arrow Left/Right changes selected state and panel.
- `aria-selected`, `aria-controls`, named `tabpanel`, and focus transfer reflect state.
- Fixtures are visibly labeled as demo and never link to fake detail IDs.
- Cards show only type/status, title, short description, Location, Date, and Category.

## FAQ

- Each question is a native button with at least 44 px target.
- `aria-expanded` and `aria-controls` always reflect the controlled answer.
- One answer is open initially; opening another closes the previous one.
- Closed answers are `aria-hidden`; animation uses grid rows and is removed by reduced motion.

## Accessibility Baseline

- One H1; section headings use H2; nested item headings use H3.
- Skip link targets `#konten-utama`.
- All icon-only meaning is accompanied by text or an accessible label.
- Color is never the only report/status signal.
- Focus ring remains visible across glass and solid surfaces.
- Primary text targets WCAG AA; accessible strong semantic colors are used for text/action fill.
- Native links, buttons, forms, lists, `nav`, `section`, and time elements are preferred.

## Motion and Performance

- No parallax, scroll hijacking, animated blur, bounce, or looped floating motion.
- Hero may enter once within 420 ms.
- Hover movement maximum 2 px; press feedback uses approximately 0.98 scale.
- Client state is isolated; page composition remains server-rendered.
- Use CSS/SVG-native visuals before adding raster assets; any future report photo uses `next/image` with dimensions/sizes.
