# DwellSafe Design System 2.0 — Foundations

**Status:** Phase 1 foundation specification  
**Direction:** Refined Visual Language, Preserved Brand Identity

## 1. Product design intent
DwellSafe helps people make more confident housing decisions. Its interface should feel dependable, clear, calm, and practical. The visual system should support trust without making unsupported promises or turning every screen into a verification advertisement.

This is an evolution of the existing product, not a visual reset. Existing page structure and interaction patterns remain the baseline until an audit identifies a concrete usability or consistency problem.

## 2. Brand foundations

### Identity to preserve
- Signature green remains the primary brand action and emphasis colour.
- Deep navy remains part of the platform's reliability-oriented identity, particularly in dark-theme surfaces.
- Warm and cool neutrals provide supporting surfaces and readable content hierarchy.
- Retain the currently implemented DwellSafe brand mark and favicon.
- Keep the established light and dark theme capability.

The supplied `DwellSafe icon system.pdf` is the stronger brand reference for the intended relationship between navy, signature green, warm neutrals, and the home/safety mark. It does not provide dependable numeric colour specifications. Existing CSS values are therefore implementation-observed rather than certified brand values.

### Brand expression
- Dependability: stable layouts, clear ownership and status information, predictable actions.
- Transparency: explain what has and has not been verified.
- Approachability: plain language, welcoming empty states, low-friction forms.
- Practicality: make property details, price, location, and next steps easy to scan.

Avoid excessive glow, ornamental gradients, noisy backgrounds, and decorative effects that compete with property content or trust information.

## 3. Colour foundations

### Semantic roles
| Role | Intended use |
|---|---|
| Brand primary | Main calls to action, key links, selected controls, limited emphasis |
| Brand primary strong | Hover/pressed emphasis and stronger brand contrast |
| Brand primary subtle | Soft brand-tinted surfaces and low-emphasis highlights |
| Brand secondary / navy | Reliability-oriented dark surfaces and selected structural emphasis |
| Text primary | Headings and primary content |
| Text secondary | Supporting information and descriptions |
| Text muted | Metadata and low-priority labels, only where contrast remains sufficient |
| Surface canvas | Main page background |
| Surface raised | Cards, panels, menus, and form surfaces |
| Border subtle | Dividers and low-emphasis boundaries |
| Border strong | Inputs, selected boundaries, high-contrast separation |
| Focus | Visible keyboard focus indicator |
| Status success | Successful, approved, or completed states |
| Status warning | Pending, caution, or needs-attention states |
| Status danger | Errors, rejected states, destructive actions |
| Status info | Neutral informational states |

Status colours must not be confused with brand colours. A green brand button does not automatically mean a workflow has been approved.

### Theme behaviour
Light and dark themes are two complete expressions of the same semantic system. Components should consume semantic roles such as page surface, raised surface, primary text, border, and brand action—not hard-coded assumptions about white or black backgrounds.

Dark theme should retain the existing deep-navy foundation and green-tinted supporting surfaces. Do not invert every light-theme colour mechanically.

### Accessibility
- Verify text and control contrast against their actual surfaces.
- Do not use muted text for essential instructions if it becomes difficult to read.
- Pair status colour with a text label and, where useful, an icon.
- Ensure hover, focus, selected, disabled, and error states remain distinguishable in both themes.
- Never encode meaning using colour alone.

## 4. Typography foundations

The current stylesheet imports DM Sans and Manrope. DM Sans is the root/body family; Manrope is used for brand and prominent heading treatments. This is the observed baseline and should be retained during the first tokenisation pass.

| Role | Intended use |
|---|---|
| Display | Large landing-page headline or one key promotional statement |
| Heading 1 | Page title |
| Heading 2 | Major page section |
| Heading 3 | Card, panel, or subsection title |
| Body | Main explanatory and descriptive text |
| Body small | Supporting descriptions and compact content |
| Label | Form labels, filters, and control names |
| Caption | Metadata, timestamps, and helper text |
| Numeric emphasis | Rent, totals, counts, and decision-critical values |

Use Manrope selectively for brand/heading emphasis and DM Sans for general interface content unless a later font audit justifies a change. Exact type sizes, weights, and line heights should be consolidated after a complete stylesheet inventory.

## 5. Spacing and layout foundations

- Use a consistent content container system rather than unrelated widths on each page.
- Keep property grids aligned and allow cards to expand naturally with content.
- Maintain clear separation between global navigation, page content, and footer.
- Avoid horizontal overflow at narrow widths.
- Use responsive grid changes based on available space, not device labels alone.
- Maintain adequate touch target size and spacing between interactive controls.

The current stylesheet uses recurring content widths around 1,200px, a 1,120px search panel, and a 1,060px verification section. These are evidence for a future container scale, not yet an approved layout specification. Existing gutter patterns should be rationalised during the responsive/layout phase rather than changed blindly.

Use consistent spacing for stack gaps, component padding, and section spacing. Prefer layout gap and shared spacing tokens over repeated ad hoc margins. Use tighter spacing for related metadata and larger spacing to separate distinct content groups.

## 6. Shape, borders, and elevation
The existing interface uses restrained corner radii, fine neutral borders, and low-intensity shadows. Preserve this understated character.
- Use shape consistently within component families.
- Use borders for structure before adding shadows.
- Reserve stronger elevation for overlays, menus, and elements that genuinely sit above page content.
- Avoid excessive rounding that changes the current brand character.
- Define radii and elevation as tokens after usage inventory.

## 7. Interaction and motion
Current motion baseline:
- fast: 180ms;
- standard: 260ms;
- route: 320ms;
- easing: `cubic-bezier(0.2, 0.65, 0.3, 1)`;
- reveal offset: 10px;
- stagger step: 35ms.

Preserve reduced-motion support. Motion should clarify state changes or spatial relationships, not delay a user's task.

Standardise default, hover, focus-visible, active/pressed, selected, disabled, loading, success, warning, and error states where applicable.

## 8. Rentals and Shortlets
Both experiences share brand identity, global navigation and account patterns, typography, colour, spacing, component foundations, theme behaviour, and accessibility expectations. They may have different content models, search controls, listing details, and task-specific components. Shared foundations do not require identical page layouts.

## 9. Trust and verification language
Trust states must describe the actual underlying workflow. Do not imply that a listing, landlord, agent, property, or payment is verified unless product data and process support that claim. Use explicit labels such as pending review, under review, verified, not verified, or demo where appropriate. Include explanatory copy when a status could affect a user's decision.

## 10. Decisions still to resolve
Do not invent numeric brand palette values, full dark-theme mappings, status colours, spacing/breakpoint scales, radius/shadow scales, or final typography assignments. Resolve them by inventorying current usage, checking contrast, and mapping existing patterns to semantic tokens before migrating production styles.

## 11. Phase 1B findings

### Semantic coverage
The root stylesheet now defines semantic brand, text, surface, border, status, focus, font, spacing, radius, and motion tokens. Legacy aliases remain for safe migration.

### Theme parity
Light and dark overrides cover the main page, raised surfaces, text, borders, forms, navigation, status states, and Shortlets surfaces. Additional selector-specific overrides are present and should be treated as migration debt, not removed automatically.

### Accessibility
- Light primary text on canvas: 14.8:1.
- Light secondary text on canvas: 4.88:1.
- Light status pairs: success 5.7:1, warning 5.0:1, danger 5.4:1, info 4.94:1.
- Dark primary text on dark navy: 15.36:1.
- Dark secondary text on dark navy: 8.75:1.
- Dark status pairs: success 8.3:1, warning 9.34:1, danger 7.5:1, info 7.93:1.
- The previous warm focus outline was 2.63:1 against white and did not meet the 3:1 interface contrast target. It now uses `#104c38` in light theme and `#91c9a6` in dark theme.
- Status components use text and icon/label cues in the existing verification and request implementations.
- Reduced motion now disables/reduces global animations and transitions, including the previously uncovered form, card, route, and view-transition motion.

### Remaining issues
- 242 unique hex values and 25 unique rgba values remain in the stylesheet; many are component-specific neutrals, image overlays, or unresolved duplicates.
- The dark-theme implementation is partly variable-based and partly selector-specific.
- Typography, spacing, radius, shadow, and container scales are not fully consolidated.
- The warm and form-specific status literals need component-level contrast review before wholesale migration.
- PWA manifest and browser theme metadata still contain literal values aligned to the current implementation; they are outside the first token-source migration.

### Phase 1B acceptance
No new brand palette values were invented. Existing green-and-navy identity and assets are preserved. Phase 2 should begin only after the audit is approved.
