# Token Inventory Workbook — Phase 1B

This is the working checklist for extracting the complete token set from the current DwellSafe implementation. Record the exact selector/file and current value before proposing a replacement.

## Classification labels
- **Brand primitive:** identity colour or brand asset value.
- **Semantic:** value has a product-wide meaning such as primary text or danger.
- **Component-specific:** deliberate exception limited to one component.
- **Theme-specific:** value changes between light and dark modes.
- **Asset-only:** colour embedded in an image or illustration.
- **Legacy/obsolete:** no longer used or superseded; verify before removal.
- **Unclassified:** requires design-owner or engineering review.

## Inventory checklist

| Area | What to collect | Required decision |
|---|---|---|
| Colour | Every unique hex, rgb, rgba, hsl and named colour | Assign role and theme; identify duplicates |
| Typography | Family, size, weight, line-height, letter-spacing | Map to semantic text styles |
| Spacing | Margin, padding, gap, inset values | Identify scale and exceptions |
| Layout | Max widths, gutters, grid columns, breakpoints | Define containers and responsive rules |
| Shape | Border radius and border width | Define component shape tokens |
| Elevation | Box shadows and overlay treatment | Define elevation levels |
| Motion | Duration, easing, transform, keyframes | Preserve reduced-motion behaviour |
| Interaction | Hover, focus, active, disabled, loading, error | Standardise state treatment |
| Theme | Light/dark overrides and metadata | Ensure complete semantic mapping |

## Phase 1B exit criteria
- No unclassified high-frequency colour remains.
- Every semantic colour has a light and dark decision.
- All status colours are distinguished from brand-action colours.
- Typography roles and scales are supported by actual usage.
- Spacing and layout values are measured, not guessed.
- Theme metadata and PWA configuration are included in the audit.
- Proposed changes are reviewed before production CSS migration.

## Phase 1B measured inventory

| Category | Measured result |
|---|---|
| Unique hex colours | 242 |
| Hex occurrences | 541 |
| Unique rgba colours | 25 |
| rgba occurrences | 32 |
| Custom-property names | 53 |
| CSS declarations sampled | 2,974 |
| Font-size declarations | 86 unique values |
| Font weights | 400, 500, 600, 700, 800 |
| Line-height values | 17 unique values |
| Border-radius values | 15 unique values |
| Box-shadow declarations | 12 unique values |
| Breakpoints | 420px, 760px, 900px, 980px; reduced-motion media query |
| Content widths | 1060px, 1120px, 1200px plus full-width and page-specific widths |

## Classification record

| Classification | Representative values/areas |
|---|---|
| Semantic token | Brand, text, surfaces, borders, focus, success, warning, danger, info |
| Component-specific token | Verification/request statuses, property/image badges, auth fields, dashboard metrics |
| Legacy compatibility value | `--green`, `--green-dark`, `--green-soft`, `--ink`, `--muted`, `--line`, `--paper`, motion aliases |
| Intentional one-off | Gallery backdrop, photo-overlay rgba values, 140ms menu animation, image aspect ratios, fixed chart dimensions |
| Unresolved | Full typography scale, spacing scale, elevation scale, container/padding scale, remaining neutral literals, PWA literal alignment |

## Legacy migration map

See `design-tokens.md` for the exact legacy-variable aliases and replacement names.
