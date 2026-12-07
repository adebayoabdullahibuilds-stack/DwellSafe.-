# DwellSafe Shortlets — Phase 2A Frontend Implementation Approach

## Scope and guardrails

Implement a frontend-only discovery foundation inside the existing React 18, TypeScript, and Vite application. Preserve `/`, `/properties`, `/properties/:id`, their annual-rent query parameters and behavior, existing account flows, and the shared DwellSafe identity. Do not change backend APIs, Prisma, authentication, verification, booking, payments, availability, or host workflows.

The current frontend is a custom `window.location.pathname` SPA without a routing dependency. Existing property fixtures are fictional and stored separately from presentation in `frontend/src/data/listings.ts`; the shared shell provides DwellSafe branding, theme controls, PWA actions, navigation, responsive CSS, and footer. The frontend is not connected to the backend. The backend has no Shortlets endpoint.

## Implementation

1. Add typed shortlet-only demo records and an asynchronous data-access module under `frontend/src/data/`. Keep nightly price, currency, capacity, features, amenities, house rules, host demonstration status, and image alt text explicit. No verified or available status is inferred; visibly label all records as demonstration data.
2. Extend the existing pathname dispatcher with `/shortlets` (landing), `/shortlets/explore` (discovery results), and `/shortlets/:id` (details). Preserve `/shortlets/search` as a compatibility alias. Keep the existing Rental route handlers and filters intact.
3. Add a shared Rentals/Shortlets experience switch to the existing platform navigation and homepage, reusing `BrandLink`, `ThemeToggle`, PWA controls, and footer rather than creating a separate brand or app.
4. Build shortlet-specific search, result filters/sort, cards/grid, details, gallery, host disclosure, and pricing summary in focused `frontend/src/components/shortlets/` modules. Use semantic forms and links, URL-backed search state, native date/guest inputs, touch-friendly mobile layouts, keyboard-accessible gallery controls, reduced-motion support, and honest loading/error/empty states.
5. Add shortlets CSS alongside existing conventions in `frontend/src/styles.css`; retain current design tokens, DM Sans/Manrope typography, green identity, and existing theme behavior.
6. Document mock-data/API boundaries and phase limitations. Keep shortlet search dates as search criteria only; they do not represent synchronized inventory or availability, and the detail date/guest panel is explicitly a non-booking demonstration.

## Validation

Run the frontend TypeScript/Vite production build and focused frontend tests. Verify the three Shortlets routes, Rentals/Shortlets navigation, URL-restored search/filter/sort state, matching/empty results, property-detail navigation, gallery controls, and representative desktop/mobile viewports in the browser. Inspect the final diff and confirm no backend files or unrelated pre-existing changes were altered.

## Known backend dependencies

Production Shortlets needs separately designed and implemented listing/terms APIs, durable media, authorized listing publication, and reviewed trust-state contracts. The current mock boundary is deliberately replaceable and makes no live-inventory, host-verification, or booking claim.
