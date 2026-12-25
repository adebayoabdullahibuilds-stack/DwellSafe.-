# DwellSafe Design System — Repository Audit

**Audit date:** 2026-12-19  
**Audited branch:** `main`  
**Working branch:** `docs/design-system-foundation`  
**Status:** Phase 0 — baseline audit  
**Scope:** Existing frontend, brand assets, theme implementation, and design documentation.

## 1. Executive summary

DwellSafe has an established visual implementation, but it does not yet have a complete, enforceable design system. The current interface is built around a green identity, deep navy surfaces in dark mode, neutral backgrounds, and a DM Sans-led typographic treatment. These decisions are expressed mostly as component-specific CSS rather than as a documented token system.

The repository contains an authoritative icon-system PDF and a separate older concept sheet that conflict in places. The PDF should remain the brand reference until the design owner explicitly approves any alternative. Numeric palette values are not legible/defined in the audited PDF, so values currently present in CSS must be recorded as **implementation-observed**, not as PDF-approved brand specifications.

## 2. Repository baseline

| Area | Current state | Audit finding |
|---|---|---|
| Frontend | React 18, TypeScript, Vite | Existing UI is a single frontend application. |
| Styling | One `frontend/src/styles.css` stylesheet | 103,369 characters, 1,719 lines, approximately 874 selector blocks. |
| CSS colour usage | 247 distinct hex values | Colour usage is highly distributed and needs semantic consolidation. |
| CSS custom properties | 12 defined properties | Only a small subset of the visual system is tokenised. |
| Theme support | Light and dark themes | Theme overrides are largely selector-specific. |
| Components | Shared brand, shell, theme, auth, dashboard, property and shortlet components | Reusable foundations exist, but a documented component system is missing. |
| Motion | `frontend/src/motion.ts` | Central motion timings and easing exist and respect reduced-motion preferences. |
| Design documentation | `docs/design/README.md`, `docs/design/asset-registry.md` | Principles and asset history exist; comprehensive tokens and component guidance do not. |
| Brand assets | PDF reference, transparent mark, favicon, concept-sheet PNG | Mark and favicon are implemented; several production variants remain unavailable. |

## 3. Existing visual foundations

### 3.1 Implemented CSS values

The following values are present in the current light-theme root styles:

| Current CSS variable | Current value | Interpretation for audit |
|---|---|---|
| `--green` | `#165f45` | Existing primary green implementation |
| `--green-dark` | `#104c38` | Existing darker green implementation |
| `--green-soft` | `#eaf3ee` | Existing soft green surface |
| `--ink` | `#202a25` | Existing primary text colour |
| `--muted` | `#68746d` | Existing secondary text colour |
| `--line` | `#e4e9e5` | Existing border/divider colour |
| `--paper` | `#f7f8f6` | Existing page/surface neutral |

Dark-theme root styles currently include:

| Current CSS variable | Current value |
|---|---|
| `--ink` | `#edf2ef` |
| `--muted` | `#aebbb4` |
| `--line` | `#304337` |
| `--paper` | `#0d1b2a` |
| `--green-soft` | `#1c3328` |
| `--green-readable` | `#91c9a6` |

These are observed implementation values, not yet the final approved token catalogue. The stylesheet contains many additional literal colours, including dark surfaces and status colours, which need semantic classification before consolidation.

### 3.2 Typography

The stylesheet declares `DM Sans` as the primary family with system fallbacks. The asset registry notes that the older concept sheet mentions Poppins, but that source conflicts with the supplied PDF and must not silently override the live implementation.

The final typography specification still needs to define:
- approved font family and fallback stack;
- type scale and semantic text roles;
- weights and line heights;
- heading/body/label/caption usage;
- responsive type behaviour.

### 3.3 Motion

`frontend/src/motion.ts` currently defines:
- fast duration: 180ms;
- standard duration: 260ms;
- route duration: 320ms;
- standard easing: `cubic-bezier(0.2, 0.65, 0.3, 1)`;
- reveal movement from 10px vertical offset;
- stagger step: 35ms.

The reveal hook checks `prefers-reduced-motion`. These values should be retained as the baseline and documented as motion tokens, subject to accessibility review.

### 3.4 Theme implementation

Theme state is managed in `frontend/src/components/Theme.tsx` and applied through `data-theme` on the document root. The theme component separately hardcodes theme-colour metadata values. The PWA manifest in `frontend/vite.config.ts` also defines theme and background colours.

The design-system implementation should centralise these values so CSS, browser metadata, and PWA configuration do not drift apart.

## 4. Existing component foundations

Current reusable component files include:
- `Brand.tsx` — brand mark, asset paths, and brand link;
- `SiteShell.tsx` — shared header, Rentals/Shortlets experience switcher, navigation, footer;
- `Theme.tsx` — theme provider and toggle;
- `AuthShared.tsx` and `AuthPages.tsx` — authentication UI foundations;
- `Dashboard.tsx` — dashboard experience;
- `PropertyPresentation.tsx` — property presentation patterns;
- `PropertyImageManager.tsx` — property image management;
- `PWAExperience.tsx` — install/update/network UI.

The component catalogue should describe these existing patterns before introducing new abstractions. The first shared primitives to formalise should be buttons, links, form controls, surfaces/cards, badges/status indicators, navigation, alerts, and property cards.

## 5. Brand source-of-truth findings

The root-level `DwellSafe icon system.pdf` is the stronger brand reference. It describes:
- navy as a reliability cue;
- signature green as an emphasis cue;
- warm neutral as a subtle/premium supporting colour;
- light and dark background treatments;
- the home/safety mark with verification integrated into its form.

The PDF does not provide reliable numeric colour values in the audited pages. It also does not supply standalone editable SVG source or a complete production icon set.

`frontend/image.png` is a concept/contact sheet and contains a different logo direction, additional badge concepts, and Poppins/hex values not established by the PDF. It must remain reference-only until the design owner confirms otherwise.

The existing `asset-registry.md` records the extracted transparent mark and favicon. It also documents missing exports and brand-specification gaps.

## 6. Main design-system gaps

1. No canonical colour-token hierarchy (primitive, semantic, component).
2. No complete light/dark semantic token mapping.
3. 247 literal hex values make colour drift likely.
4. No documented spacing, sizing, radius, border, shadow, or elevation scales.
5. No formal typography scale or semantic text styles.
6. No standardised component variants, states, and usage guidance.
7. No centralised token source shared by CSS and runtime metadata.
8. No complete accessibility specification for focus, contrast, keyboard, and reduced motion.
9. No documented responsive breakpoints or layout/container rules.
10. Brand source conflict and missing production assets need owner decisions.

## 7. Recommended design-system structure

The completed documentation should live under `docs/design/` and include:

- `README.md` — system overview, principles, governance, and source of truth.
- `foundations.md` — colour, typography, spacing, sizing, layout, radius, border, elevation, and motion.
- `tokens.md` — complete token catalogue with names, values, semantic purpose, and light/dark mappings.
- `components.md` — component anatomy, variants, states, responsive behaviour, and usage guidance.
- `accessibility.md` — contrast, focus, keyboard, labels, status communication, and reduced-motion requirements.
- `asset-registry.md` — retain and update the existing brand asset record.
- `implementation.md` — mapping from documented tokens to CSS variables, TypeScript, and PWA/browser metadata.

Implementation should introduce a canonical token layer first, then migrate existing styles incrementally. Avoid a wholesale visual redesign during tokenisation: preserve current layouts and behaviour unless a documented defect requires a change.

## 8. Proposed execution sequence

| Phase | Deliverable | Exit condition |
|---|---|---|
| 0 | Repository audit | Existing sources, conflicts, and gaps recorded. |
| 1 | Foundation decisions | Brand source, palette roles, typography, spacing, and theme rules resolved. |
| 2 | Token specification | Primitive and semantic tokens documented for light and dark themes. |
| 3 | Component specification | Existing shared components and their variants/states documented. |
| 4 | Implementation foundation | Central CSS token files and runtime metadata consume the same source values. |
| 5 | Incremental migration | Existing components use tokens without layout regressions. |
| 6 | Validation and governance | Responsive, accessibility, visual-regression, and contribution checks documented. |

## 9. Guardrails

- Do not invent brand-approved hex values from the concept sheet.
- Do not replace the existing interface wholesale as part of design-system work.
- Do not introduce a component library or styling framework without a demonstrated need.
- Preserve Rentals and Shortlets as experiences within one coherent DwellSafe system.
- Keep verification, demo, pending, approved, rejected, and warning states semantically distinct; never communicate trust status through colour alone.
- Keep the system responsive, keyboard accessible, and compatible with reduced-motion preferences.

## 10. Audit conclusion

DwellSafe has enough implemented UI and brand material to build a useful design system without starting over. The main work is to extract, reconcile, name, document, and centralise the decisions already present. Phase 1 should resolve the source-of-truth questions before any large-scale CSS migration.
