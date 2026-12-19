# DwellSafe Design System 2.0
## Refined Visual Language, Preserved Brand Identity

DwellSafe Design System 2.0 formalises the visual and interaction language already emerging in the product. It improves consistency, hierarchy, accessibility, responsiveness, and implementation quality without replacing the existing brand identity or forcing a wholesale redesign.

### Purpose
Provide one shared design language for DwellSafe Rentals, DwellSafe Shortlets, authentication, and account experiences. The system should make interfaces recognisable as DwellSafe while allowing each experience to solve its own user needs.

### Design principles
1. **Preserve the identity.** Retain the existing green-and-navy direction, current brand mark, and established light/dark themes.
2. **Trust through clarity.** Explain verification, listing status, ownership, and user actions in plain language. Never rely on colour alone.
3. **Calm, useful hierarchy.** Prioritise property information, clear actions, readable content, and predictable navigation over decoration.
4. **Consistency with purpose.** Shared patterns should behave consistently; specialised workflows may use purpose-built components.
5. **Responsive by default.** Design for small screens first, then use available space deliberately at larger sizes.
6. **Accessible interaction.** Support keyboard use, visible focus, readable contrast, semantic controls, and reduced motion.
7. **Incremental evolution.** Improve existing layouts and components in controlled steps; preserve working behaviour unless a documented issue requires a change.

### Source of truth
Use sources in this order:
1. Current production implementation for observed behaviour and implemented values.
2. Root-level `DwellSafe icon system.pdf` for brand direction and mark principles.
3. This design-system documentation for approved system decisions as they are established.
4. Older concept imagery only as historical reference unless explicitly approved.

Numeric values found in CSS are **implementation-observed**, not automatically brand-certified. Do not copy colours from the older concept sheet into the product without approval.

### Scope and guardrails
- One coherent system across Rentals and Shortlets; do not make the experiences visually unrelated.
- Preserve existing routes, business logic, and working interactions during visual refinement.
- Do not introduce a new CSS framework or component library without a demonstrated need.
- Avoid one-off literal values when a semantic token exists.
- Verification and safety states must include text or icon cues in addition to colour.
- Keep light and dark themes equally intentional.
- Respect reduced-motion preferences.

### Change process
Every system change should identify the problem it solves, affected tokens/components, theme impact, responsive and accessibility impact, migration plan, and regression checks. Documentation does not mean a token or component is already implemented.

## Phase 1B audit status

Phase 1B is complete as an audit and documentation pass. It inventories active CSS colours, custom properties, typography, spacing, layout, radii, borders, shadows, motion, themes, breakpoints, and shared component usage. Existing aliases remain in place; they have not been removed or mechanically migrated.

An implementation-safe accessibility correction was made: keyboard focus now uses existing high-contrast green values instead of the 2.63:1 warm focus outline, and the reduced-motion media query now covers the complete frontend stylesheet rather than only Shortlets. See `design-tokens.md`, `foundations.md`, and `token-inventory-workbook.md` for the measured findings and outstanding decisions.
