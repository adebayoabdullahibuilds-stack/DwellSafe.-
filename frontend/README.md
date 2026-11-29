# DwellSafe Frontend

This frontend provides a responsive marketplace interface for property discovery and verification.

## Routes

- `/` — homepage with a search form, popular locations, featured sample homes, and an explanation of verification.
- `/properties` — searchable and filterable sample listings. Search values are read from URL query parameters such as `location`, `type`, `minRent`, and `maxRent`.
- `/properties/:id` — shareable property detail links.
- `/register` — choose a tenant or landlord account type.
- `/register/tenant`, `/register/landlord`, and `/register/agent` — role-specific demo registration forms.
- `/login` and `/forgot-password` — authentication UI states.
- `/tenant/dashboard` — current demo apartment and tenant request status.
- `/landlord/dashboard` — demo apartment portfolio, occupants, incoming tenant requests, and apartment creation.
- `/agent/dashboard` — agent dashboard placeholder.

The listings in `src/data/listings.ts` are fictional demonstration data. They are labelled as demo listings and pending verification; none are represented as genuinely verified or available properties.

Property cards and detail pages can share a direct DwellSafe listing link through WhatsApp. Landlord-created demo listings also offer agent inquiry through the assigned agent's saved phone number when it uses an international format or a Nigerian number starting with `0`. To provide a WhatsApp inquiry-group invite as a fallback, set `VITE_DWELLSAFE_WHATSAPP_GROUP_URL` to its `https://chat.whatsapp.com/...` invite URL. No group link is configured by default. WhatsApp sharing lets the user choose a conversation or group; it does not post messages automatically.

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
