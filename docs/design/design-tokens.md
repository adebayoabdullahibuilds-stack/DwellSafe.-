# DwellSafe Design System 2.0 — Design Tokens

**Status:** Phase 1B audit complete; implementation-observed values
**Important:** Values below are extracted from the current implementation. They are not presented as numeric brand specifications approved by the supplied icon-system PDF.

## 1. Token architecture
1. **Reference values:** raw colour, type, spacing, and motion values.
2. **Semantic tokens:** purpose-based roles such as primary action, page surface, text, border, and status.
3. **Component tokens:** only when a component genuinely needs a controlled exception.

Components should consume semantic tokens. Avoid referencing raw palette values directly in component styles.

## Phase 1B audit summary

The implementation inventory is complete for the active frontend stylesheet:

- 242 unique hex values and 541 hex-value occurrences.
- 25 unique `rgba()` values and 32 `rgba()` occurrences.
- 53 unique CSS custom-property names.
- 68 semantic/legacy custom-property declarations in the root token block and 20 dark-theme overrides in the first theme block; additional theme overrides also remain selector-specific.
- 86 unique font-size declarations, 5 font weights, 17 line-height values, 15 border-radius values, 12 box-shadow declarations.
- 4 responsive breakpoints: 980px, 900px, 760px, and 420px; the 760px rule is duplicated for Rentals and Shortlets.
- 1,060px, 1,120px, and 1,200px existing content-width regions, with additional dashboard/auth widths.

The audit is implementation-observed, not an approval of every literal value. High-frequency semantic values are mapped below; isolated component and asset values remain classified as intentional one-offs or unresolved decisions.

## 2. Existing colour values

### Light theme — observed CSS variables
| Existing variable | Value | Initial semantic role |
|---|---|---|
| `--green` | `#165f45` | Brand primary / primary action |
| `--green-dark` | `#104c38` | Brand primary strong |
| `--green-soft` | `#eaf3ee` | Brand primary subtle surface |
| `--ink` | `#202a25` | Primary text |
| `--muted` | `#68746d` | Secondary text |
| `--line` | `#e4e9e5` | Subtle border |
| `--paper` | `#f7f8f6` | Neutral page/surface background |

The root stylesheet also sets document text to `#202a25` and body background to `#fff`. These are separate literals and must be reconciled during CSS token migration.

### Dark theme — observed CSS variables
| Existing variable | Value | Initial semantic role |
|---|---|---|
| `--ink` | `#edf2ef` | Primary text |
| `--muted` | `#aebbb4` | Secondary text |
| `--line` | `#304337` | Subtle border |
| `--paper` | `#0d1b2a` | Main dark page surface |
| `--green-soft` | `#1c3328` | Brand-tinted dark surface |
| `--green-readable` | `#91c9a6` | Readable green emphasis on dark surfaces |

The complete dark palette must be inventoried from theme selectors before migration. Do not assume every light-theme literal has a simple dark equivalent.

## 3. Initial semantic token mapping
| Semantic token | Light theme | Dark theme | Usage |
|---|---|---|---|
| `--ds-color-brand-primary` | `#165f45` | To inventory | Primary actions and brand emphasis |
| `--ds-color-brand-primary-strong` | `#104c38` | To inventory | Hover/pressed emphasis |
| `--ds-color-brand-primary-subtle` | `#eaf3ee` | `#1c3328` | Soft brand surface |
| `--ds-color-text-primary` | `#202a25` | `#edf2ef` | Main text |
| `--ds-color-text-secondary` | `#68746d` | `#aebbb4` | Supporting text |
| `--ds-color-border-subtle` | `#e4e9e5` | `#304337` | Dividers and subtle boundaries |
| `--ds-color-surface-page` | `#f7f8f6` (observed paper token) | `#0d1b2a` | Main page surface |
| `--ds-color-surface-raised` | To inventory | To inventory | Cards, menus, panels |
| `--ds-color-focus` | `#104c38` | `#91c9a6` | Keyboard focus; uses existing high-contrast green values |
| `--ds-color-status-success` | To classify | To classify | Success/approved/completed |
| `--ds-color-status-warning` | To classify | To classify | Pending/caution |
| `--ds-color-status-danger` | To classify | To classify | Error/rejected/destructive |
| `--ds-color-status-info` | To classify | To classify | Informational state |

**Do not collapse `#fff` body background and `--paper: #f7f8f6` into one token without inspecting page-level surfaces and theme overrides.**

## 4. Typography tokens
Observed font imports:
- DM Sans: 400, 500, 600, 700.
- Manrope: 400, 500, 600, 700, 800.

Observed family assignments:
- root/body: `'DM Sans', 'Segoe UI', sans-serif`;
- brand and prominent headings: `'Manrope', sans-serif`.

Proposed semantic names:
- `--ds-font-family-body`, `--ds-font-family-display`;
- `--ds-font-size-display`, `--ds-font-size-heading-1`, `--ds-font-size-heading-2`, `--ds-font-size-heading-3`;
- `--ds-font-size-body`, `--ds-font-size-body-small`, `--ds-font-size-label`, `--ds-font-size-caption`;
- `--ds-font-weight-regular`, `--ds-font-weight-medium`, `--ds-font-weight-semibold`, `--ds-font-weight-bold`;
- `--ds-line-height-tight`, `--ds-line-height-normal`, `--ds-line-height-relaxed`.

Populate exact values from a complete usage inventory and responsive review rather than guessing from a partial stylesheet sample.

## 5. Motion tokens
| Token | Current value |
|---|---|
| `--motion-duration-fast` | `180ms` |
| `--motion-duration-standard` | `260ms` |
| `--motion-duration-route` | `320ms` |
| `--motion-easing-standard` | `cubic-bezier(0.2, 0.65, 0.3, 1)` |

Additional observed values in `frontend/src/motion.ts`: reveal offset 10px; stagger step 35ms. Reduced-motion behaviour must remain supported.

## 6. Layout and spacing token names
Reserved names:
- `--ds-space-1` through `--ds-space-n`;
- `--ds-size-control-sm`, `--ds-size-control-md`, `--ds-size-control-lg`;
- `--ds-container-content`, `--ds-container-wide`;
- `--ds-layout-gutter`, `--ds-layout-section-gap`;
- `--ds-grid-gap-sm`, `--ds-grid-gap-md`, `--ds-grid-gap-lg`.

Current stylesheet evidence includes 1,200px, 1,120px, and 1,060px maximum-width regions and multiple gutter values. Rationalise these into a measured container/gutter scale in the layout phase.

## 7. Shape and elevation token names
Reserve:
- `--ds-radius-control`, `--ds-radius-card`, `--ds-radius-panel`, `--ds-radius-pill`;
- `--ds-border-width-default`, `--ds-border-width-strong`;
- `--ds-shadow-card`, `--ds-shadow-popover`, `--ds-shadow-overlay`.

Do not populate a token with a new value until existing component usage has been inventoried and exceptions understood.

## 8. Implementation rules
1. Define canonical semantic tokens in one maintainable source.
2. Keep light and dark values adjacent in the token source.
3. Map legacy variables to semantic tokens during migration rather than changing every component at once.
4. Avoid new literal hex values in component rules when a semantic token applies.
5. Keep browser theme metadata and PWA theme/background colours aligned with the same approved values.
6. Comment intentional component-specific exceptions.
7. Do not delete a legacy variable until all references have been migrated and tested.

## 9. Completion criteria
- The active stylesheet inventory is classified between semantic, component-specific, legacy compatibility, intentional one-off, and unresolved values.
- Light and dark mappings exist for all semantic roles used by the product.
- Status colours are contrast-checked and paired with text/icon cues.
- Typography, spacing, radius, border, shadow, and container values are measured and approved.
- CSS, theme metadata, and PWA configuration share the same source of truth.
- Tokenisation introduces no visual regression.

## 10. Legacy-variable migration map

| Legacy variable | Semantic replacement | Migration status |
|---|---|---|
| `--green` | `--ds-color-brand-primary` | Retained alias; migration can proceed one component family at a time |
| `--green-dark` | `--ds-color-brand-primary-strong` | Retained alias |
| `--green-soft` | `--ds-color-brand-primary-subtle` | Retained alias |
| `--ink` | `--ds-color-text-primary` | Retained alias |
| `--muted` | `--ds-color-text-secondary` | Retained alias |
| `--line` | `--ds-color-border-subtle` | Retained alias |
| `--paper` | `--ds-color-surface-page` | Retained alias |
| `--motion-duration-fast` | `--ds-motion-duration-fast` | Retained compatibility alias |
| `--motion-duration-standard` | `--ds-motion-duration-standard` | Retained compatibility alias |
| `--motion-duration-route` | `--ds-motion-duration-route` | Retained compatibility alias |
| `--motion-easing-standard` | `--ds-motion-easing-standard` | Retained compatibility alias |
| `--green-readable` | Semantic dark brand emphasis | Dark-only compatibility value; migrate or document as the dark action/emphasis role before removal |

Do not remove compatibility variables until repository-wide references are migrated and build/test checks pass.
