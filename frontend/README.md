# DwellSafe Frontend

This frontend provides a responsive marketplace interface for property discovery and verification.

## Routes

- `/` — homepage with a search form, popular locations, featured sample homes, and an explanation of verification.
- `/properties` — searchable and filterable sample listings. Search values are read from URL query parameters such as `location`, `type`, `minRent`, and `maxRent`.
- `/properties/:id` — shareable property detail links.
- `/shortlets` — Shortlets discovery landing page with sample stays, destination shortcuts, and location/date/guest search.
- `/shortlets/search` — shortlet-specific results, filters, sorting, and shareable query parameters for location, dates, guests, nightly price, property type, and amenities.
- `/shortlets/:id` — shortlet detail page with an accessible image gallery, sample host disclosure, amenities, house rules, nightly pricing, and a clearly disabled future-booking panel.
- `/register` — choose a tenant or landlord account type.
- `/register/tenant`, `/register/landlord`, and `/register/agent` — role-specific demo registration forms.
- `/login` and `/forgot-password` — authentication UI states.
- `/tenant/dashboard` — current demo apartment and tenant request status.
- `/landlord/dashboard` — demo apartment portfolio, occupants, incoming tenant requests, and apartment creation.
- `/agent/dashboard` — agent dashboard placeholder.

The listings in `src/data/listings.ts` are fictional demonstration data. They are labelled as demo listings and pending verification; none are represented as genuinely verified or available properties.

Shortlets use a separate typed model in `src/data/shortlets.ts`, fictional fixtures in `src/data/shortletsDemo.ts`, and a replaceable read boundary in `src/data/shortletsRepository.ts`. No Shortlets API currently exists. Shortlet nightly prices are not Rental annual rents; all Shortlets data is labelled as demonstration content, host verification and availability are not claimed, and search dates do not check inventory. No booking or payment action is implemented.

## Motion and transitions

The shared motion timings, easing, reveal variant, and observer helpers live in `src/motion.ts`. The CSS uses transform and opacity for motion and disables the motion treatment when `prefers-reduced-motion: reduce` is enabled. No animation dependency is required.

Where supported by the browser, route navigation uses native View Transitions, listing-card images share a transition name with their detail hero, and filter changes animate the listing layout. Listing cards reveal as they enter the viewport, and the verification steps receive a scroll-progress line. The detail page shows a mobile contact bar after its hero leaves the viewport. Browsers without View Transitions or IntersectionObserver keep the content usable without these effects.

The current demo has no asynchronous listing loader, saved-listing control, statistics panel, or asynchronous submit state. Those controls are intentionally not simulated by the motion system.

Property cards and detail pages can share a direct DwellSafe listing link through WhatsApp. Landlord-created demo listings also offer agent inquiry through the assigned agent's saved phone number when it uses an international format or a Nigerian number starting with `0`. To provide a WhatsApp inquiry-group invite as a fallback, set `VITE_DWELLSAFE_WHATSAPP_GROUP_URL` to its `https://chat.whatsapp.com/...` invite URL. No group link is configured by default. WhatsApp sharing lets the user choose a conversation or group; it does not post messages automatically.

## Property gallery and simulated landlord confirmation

Each curated sample listing has its own three-image collection. Landlord-created demo apartments can store up to eight HTTPS image URLs in local storage; leaving the field empty assigns a property-specific sample collection. The detail page provides touch-swipe, previous/next, count, thumbnail, and native fullscreen controls. Images are demonstration content; an unavailable image is replaced by an accessible fallback.

Landlord-created demo apartments receive a pending simulated confirmation record. A landlord can review the listing, image set, assigned saved agent, and confirmation text from the landlord dashboard, then approve or reject it. Approved records can be revoked. State, status, timestamps, account/property IDs, optional rejection/revocation reasons, confirmation text, and a generated demo reference are persisted in the existing `dwellsafe-demo-state-v1` localStorage record. Existing saved apartments are migrated to a property-specific image set and a pending review record when read.

The detail view shows agent identity only when the property record links to that saved demo agent account. Curated sample listings have no landlord or agent identity and are not given one by inference. The landlord confirmation badge appears only for an `approved` record. Every approval is labelled simulated and is not evidence of ownership, identity, legal title, property condition, availability, or a real-world verification.

WhatsApp share links contain the listing title, location, yearly rent, bedroom/bathroom count, linked agent name (or “No agent assigned”), simulated confirmation status, and public property URL. The detail page updates document title, description, and Open Graph fields in the browser. WhatsApp crawlers generally fetch the initial HTML without executing React, so those client-updated Open Graph tags are **not guaranteed to be crawler-accessible**. Reliable previews require the hosting layer to return property-specific HTML metadata at the public property URL. The smallest compatible production option is a lightweight SSR/edge route or static prerender for curated properties, backed by public listing records; localStorage-only landlord listings cannot be rendered for crawlers until their data is available server-side. No automatic WhatsApp posting is performed.

## PWA status

The Vite PWA plugin generates the web app manifest, icons, and a prompt-registered service worker for production builds. Static app-shell assets are precached; API responses and browser-only demo records are not. Install prompts are browser-dependent, and offline status does not imply backend availability. The theme color is DwellSafe green (`#165f45`). See the PWA implementation notes below for scope and behavior.

## Production migration notes

Replace localStorage approvals with server-owned listing/verification records and an authenticated, authorized landlord review API. Keep immutable review events (including rejection/revocation reasons and actor IDs), enforce property ownership server-side, validate and persist image assets through controlled storage, and never treat a demo reference as a verification credential. Serve crawlable Open Graph metadata from the canonical property route. Review PWA manifest and service-worker caching rules separately when introducing private server-backed data.

## Demo account and data status

The tenant and landlord flows are browser-only prototypes. Demo account profiles, landlord-created apartments, tenant requests, and assignments are stored in the current browser's `localStorage`; they are not sent to the backend or shared across devices. Registration does not store passwords. Demo sign-in selects a saved profile by email and does not authenticate or verify identity. Clearing this site's browser storage removes demo data. Do not enter real personal or property information.

Landlords can add demo apartments and accept or decline tenant requests. Accepting a request assigns the tenant as the apartment's occupant. The listings page can filter sample and landlord-created demo apartments by category, location, and rent. These actions are not suitable for real-world use.

Before enabling production account and property flows, configure a trusted server-side identity provider or implement equivalent backend services for:

- account registration with role assigned and persisted by the server;
- sign-in and sign-out using secure, `HttpOnly`, `Secure`, `SameSite` session cookies;
- server-derived roles and authorization checks for each dashboard/API request;
- password-reset tokens with expiry, rate limits, and a real email delivery service;
- consent and published privacy/terms policies.

The existing backend does not provide authentication, apartment-management, or tenant-request endpoints. A production implementation should use server-side storage and authorization for accounts, listings, apartment occupancy, and request decisions. Dashboard authorization must be enforced on the server for protected data and actions. Password-reset must only report success after the configured mail provider accepts the request. Keep provider secrets and signing keys on the server; never expose them through `VITE_*` variables.

Do not treat a client-selected role or registration as verification. Do not request identity or property evidence until secure storage, access controls, retention rules, and the review workflow are implemented.

## Run locally

```bash
npm install
npm run dev
```

## PWA foundation

Production builds generate `manifest.webmanifest`, PWA icons, `sw.js`, and Workbox precache assets. The service worker registration is prompt-based: users are asked before an available update reloads the app. Development does not register or generate the PWA worker.

Phase 1 precaches static application assets only. It does not cache API responses, authentication, demo account data, private dashboards, payments, or verification documents.

## Phase 2 PWA experience

- Supported Chromium browsers show an `Install DwellSafe` action when the native install prompt is available.
- iPhone and iPad users receive Safari Home Screen installation guidance. Dismissal is remembered.
- Installed standalone applications hide unnecessary install actions.
- Service worker updates appear as an explicit notification with Update now and Later controls.
- The interface shows offline and connection recovery status. This indicates browser connectivity only, not backend availability.
- PWA notifications and the iOS bottom sheet support mobile safe-area insets and reduced-motion preferences.
