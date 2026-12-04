# DwellSafe PWA Technical Audit

## 1. Executive summary

DwellSafe is an existing React 18 and Vite 6 frontend with a separate NestJS backend and PostgreSQL/Prisma foundation. The frontend is already a responsive, installable-code candidate, but Phase 1 status was missing before this work: it had no web app manifest, PWA icons, service worker, or update handling. The application is also a browser-only demo in most user workflows, so PWA foundations must not be interpreted as production authentication or data persistence.

## 2. Existing architecture

- The root workspace is an npm workspace containing `frontend` and `backend`; dependencies are locked in `package-lock.json`.
- The frontend is React 18.3.1 and Vite 6.4.4. Entry is `frontend/src/main.tsx`, with application routing and pages in `frontend/src/App.tsx`.
- Routing is custom pathname-based rendering, not React Router. It supports `/`, `/properties`, `/properties/:id`, login and registration routes, privacy/terms, forgot-password, and role dashboards.
- The backend is NestJS with Swagger, validation, Helmet, CORS, and a global API prefix of `/api` in `backend/src/main.ts`.
- PostgreSQL and Prisma are configured. The listing provider remains demo-only, and payment models exist without public payment APIs.

## 3. Frontend findings

- `frontend/src/main.tsx` mounts `App` in strict mode.
- `frontend/src/App.tsx` contains the public marketplace, search/filter state, property detail rendering, and route dispatch.
- Search/filter values are read and written through URL query parameters, which supports direct and shareable links.
- `frontend/src/components/Dashboard.tsx` implements tenant, landlord, and agent demo dashboards.
- `frontend/src/data/demoStore.ts` stores demo accounts, apartments, requests, ratings, and active account state in `localStorage`.
- `frontend/src/components/Theme.tsx` stores the theme separately in `localStorage`.
- Authentication in the UI is demo-only and does not validate passwords or use the backend session cookie.
- The application has responsive CSS and mobile navigation in `frontend/src/styles.css`.
- Loading, error, and empty states are implemented selectively; the Phase 1 PWA work does not add or alter data fetching behavior.

**Status:** Partially ready for PWA integration; no architectural change is required.

## 4. Backend integration findings

- Authentication endpoints exist for register, login, logout, and current-session lookup, using opaque HttpOnly session cookies. The implementation is documented in `docs/implementation/API_SPECIFICATION.md`.
- Production cookies require HTTPS and `Secure`; session hashes are stored rather than raw tokens.
- CORS is explicitly allowlisted and credentialed in `backend/src/main.ts`.
- The frontend currently does not use the backend authentication flow; demo sign-in remains browser-only.
- Public demo listing and verification endpoints are under `/api`.
- Payment models and access rules exist, but no payment API or provider workflow is enabled.
- Sensitive documents, identity categories, payment details, account records, and private dashboard data must not be cached.

**Status:** Requires improvement as a production backend, but PWA integration can remain frontend-only in Phase 1.

## 5. Branding and asset findings

- The existing mark is `frontend/public/dwellsafe-brand.png`, a 60 x 60 PNG.
- `frontend/public/favicon.png` is a 61 x 60 PNG.
- Both assets use the existing DwellSafe shield/house-style green mark; no unrelated logo was introduced.
- `frontend/src/components/Brand.tsx` is the existing brand implementation.
- The primary brand color is `#165f45`; the application paper/background is `#f7f8f6`; light page backgrounds are `#ffffff`.
- `docs/design/asset-registry.md` documents the design asset system. Phase 1 adds scaled variants only, preserving the existing mark.

**Status:** Ready, subject to the source mark being enlarged from small raster assets.

## 6. Security considerations

- The service worker precaches build assets only. No runtime API cache is configured.
- Authentication, login, registration, dashboard, listing mutations, payments, verification evidence, and private identity data must remain network-only.
- `localStorage` demo data is not secure account storage and must not be presented as server authentication.
- The backend uses Helmet, validation pipes, and CORS restrictions.
- Production deployment must use HTTPS; PWA installation and service worker registration require a secure origin.
- SW updates must not silently reload active sessions.

## 7. Deployment findings

- The declared production target remains `https://dwellsafe.pxxl.pro/`.
- No repository deployment manifest or SPA rewrite rule was found for this hostname.
- Vite builds to `dist/` by default.
- The app uses absolute route links and `/src/main.tsx` during development, so the host must serve the SPA entry for direct nested-route requests.
- The PWA scope is `/` and must remain at the root of the deployment.
- Phase 1 does not change the domain or deployment provider.

**Status:** HTTPS and host fallback must be confirmed by the hosting provider before installability testing.

## 8. PWA readiness assessment

| Requirement | Classification |
|---|---|
| HTTPS | Potential risk / host-dependent |
| Web app manifest | Ready after Phase 1 |
| Application icons | Ready after generated variants |
| Service worker registration | Ready after Phase 1 |
| Installability | Requires host verification |
| Standalone display | Ready in manifest |
| Offline fallback readiness | Partially ready; app shell precaching only |
| Update strategy | Ready: prompt-based |
| Mobile responsiveness | Ready / existing |
| Accessibility | Requires improvement / needs broader audit |
| Performance | Requires improvement / needs Lighthouse measurement |

## 9. Identified risks

1. **Asset scaling:** the existing brand PNG is small; generated large icons may reduce edge quality if the source is resampled too aggressively.
2. **Hosting fallback:** nested routes fail if `pxxl.pro` does not rewrite unknown paths to `index.html`.
3. **Service worker scope:** a stale root-scoped worker on the domain could conflict with future deployments.
4. **Client demo state:** service worker caching must not create a misleading offline/dashboard guarantee.
5. **API caching:** broad or default Workbox runtime rules could expose private data or stale auth responses.
6. **Update timing:** a reload must remain user-controlled.

## 10. Recommended architecture

Use `vite-plugin-pwa` with generated Workbox output. Keep the React/Vite structure unchanged. Precache only production static build assets and register the worker in production. Do not add runtime caching in Phase 1. Keep API calls network-first or untouched in a future dedicated caching design.

## 11. Implementation recommendations

- Use a manifest with root start URL and standalone display.
- Generate standard 192 px and 512 px icons plus a 512 px maskable icon.
- Register a prompt-based worker.
- Precache HTML, JS, CSS, and static image assets.
- Clean obsolete worker caches.
- Add iOS metadata without claiming feature parity with Chromium install prompts.
- Measure installability and Lighthouse in the deployed HTTPS environment.

## 12. Phase 1 prerequisites

1. Compatible Node, Vite, and plugin versions.
2. Existing brand mark retained.
3. Production build emits `manifest.webmanifest`, worker assets, and icons.
4. HTTPS hosting and SPA fallback confirmed.
5. No API runtime caching introduced.
