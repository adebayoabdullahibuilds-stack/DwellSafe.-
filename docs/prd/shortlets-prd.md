# DwellSafe Shortlets Product Requirements

## Status and scope

This is the product brief for adding short-term accommodation discovery to the existing DwellSafe marketplace. It is a product proposal, not evidence that the described workflows or verification services already exist.

Phase 0 is repository and architecture discovery only. It does not implement shortlet listings, booking, payments, reservations, or availability calendars.

## Product direction

DwellSafe Shortlets is a second accommodation experience within one DwellSafe platform. It must preserve the existing verified long-term Rentals experience, brand, identity system, and trust principles. It is not a separate app or an Airbnb-style booking clone.

The homepage will give visitors two clear entry points:

- **Rentals** — the current long-term rental experience.
- **Shortlets** — short-term accommodation discovery.

## Goals

- Let people distinguish annual rentals from short stays before they search.
- Reuse DwellSafe accounts, profiles, property information, media, location data, and platform trust processes where those services are genuinely available.
- Keep annual rent and nightly rates separate in storage, APIs, filters, and presentation.
- Initially permit existing landlord and agent accounts to manage shortlet listings only when their identity and property authority are established by a real server-side process.
- Make verification scope and limitations visible without implying that DwellSafe guarantees a stay or transaction.
- Preserve existing Rental routes, content, and behavior.

## Users

| User | Shortlets need |
|---|---|
| Property seeker / guest | Discover short-term accommodation, understand its terms and trust status, and compare it with other shortlets. |
| Existing landlord | Manage shortlet offers for property they own or control, using the existing account rather than a new host account type. |
| Existing agent | Manage only properties for which the landlord has given the agent current, explicit authority. |
| Platform reviewer / administrator | Review identity, property authority, property evidence, and shortlet-specific claims before publication. |

No separate host registration system is in scope. Guest registration requirements are not decided here.

## Product requirements

### Entry and discovery

1. The homepage must expose Rentals and Shortlets as clear, equally understandable paths.
2. The current Rentals experience remains available at its existing route and keeps its annual-rent semantics.
3. Shortlets must have a distinct discovery route, detail presentation, filters, and price language.
4. Shortlet prices must be explicitly per night (or another separately approved short-stay unit); they must never be shown or interpreted as annual rent.
5. Search links and browser history must retain the selected experience and its own filters.
6. Verification status must be accompanied by what was checked, when, and by whom where supported. “Verified” must not mean guaranteed, currently available, or risk-free.

### Listing management and eligibility

1. Listing management uses existing landlord and agent account identities.
2. A landlord must have a recorded relationship to the property.
3. An agent must have an active, property-scoped authorization from the relevant landlord; an `AGENT` role alone is insufficient.
4. Pending, revoked, or absent authorization must not grant listing-management permission.
5. A user’s role or ownership claim alone must not publish a listing or confer a verification badge.
6. A shortlet listing must receive the required human/platform approval before appearing as approved inventory.
7. Property verification and shortlet-offer review are distinct trust decisions. A verified property does not automatically validate nightly price, guest capacity, included fees, house rules, or current availability.
8. No verified-host claim may be made until production identity review and persisted eligibility state are implemented. The current UI identity and landlord-confirmation flows are simulations.

### Shared experience

- Reuse the DwellSafe identity and user profile foundation; do not duplicate accounts, login, or registration.
- Reuse property media and location capability only after their persistence and access boundaries are made suitable for server-backed listings.
- Retain the existing brand system and accessible responsive interaction patterns.
- Keep long-term rental terms and shortlet terms as separate business domains, even if they share property facts, images, and account relationships.

## Out of scope for Phase 0

- Booking, reservation, inquiry-to-book, or checkout flows.
- Availability calendars, date-range inventory, or real-time availability claims.
- Payments, deposits, refunds, payouts, or payment provider integration.
- Guest screening, check-in workflows, reviews, messaging, host onboarding, or new identity verification.
- Production property CRUD, media storage, or notification functionality that the repository does not currently provide.
- Changes to the existing Rentals user experience or production configuration.

Future availability and reservation requirements are recorded in the technical architecture document; they are not Phase 0 deliverables.

## Success measures for a later release

Agree measurable targets before launch. At minimum, instrument and review:

- Visitors selecting Rentals versus Shortlets and successful route entry.
- Search result correctness and separation of annual versus per-night pricing.
- Listing approval outcomes and the rate of listings with complete required facts.
- Existing Rental route, filter, and detail behavior remaining unchanged.
- Accessibility and mobile usability for both entry paths.
- Support reports involving unclear verification, authority, price units, or availability.

## Decisions still required

- Whether one physical property can expose both Rental and Shortlet offers at the same time.
- Whether a shortlet represents an entire property, an individual unit, or a room; this determines inventory and capacity ownership.
- Initial geography, booking/search audience, and currency support.
- Price unit and amount representation, included fees/taxes, deposits, minimum/maximum stay, and cancellation disclosure.
- Required shortlet-specific verification/review evidence and who may approve it.
- The operational definition of an already verified landlord or agent, including whether any eligible production accounts exist.
- Whether guests may browse anonymously and what future reservation data would require an account.

