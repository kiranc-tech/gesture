# WanderIndia visual redesign plan

## Scope and guardrails

- Redesign only the currently routed India customer and admin experience in `Frontend/src/App.jsx`. Legacy Ethiopia-era pages and assets are not part of the active redesign.
- Keep the existing React routes, API contracts, authentication, payment result handling, booking flows, and admin operations. Visual work must not change their business rules.
- Use live API/database content where it exists. Do not invent packages, prices, reviews, customer details, departure dates, or remaining seats. Show clear empty and error states when live content is absent or unavailable.
- Preserve the current booking model: package, traveller count, customer details, and payment initiation. The data model has no departure schedule or seat inventory, so the interface must not imply date-specific availability or seat counts.
- Use existing brand and regional imagery only where its source is already configured. New commercial imagery requires owner-supplied or rights-verified files; see `VISUAL_ASSETS_REQUIRED.md`.
- Keep customer-facing travel discovery distinct from the denser admin workspace. Maintain accessible focus, labels, contrast, keyboard use, and responsive layouts.

## Page-by-page plan

| Route / surface | Current responsibility | Redesign approach | Existing behavior to preserve |
|---|---|---|---|
| `/` — India home (`IndiaHome.jsx`) | Discover packages and destinations; search/filter; start booking; browse editorial sections | Premium editorial hero, high-contrast search, clear live package cards, destination highlights, trust and planning content, responsive section rhythm | API-fed content, package filters and links, booking entry points, no invented stock or reviews |
| `/packages/:packageId` — package details (`PackageDetails.jsx`) | Package information, itinerary, inclusions, policy and booking checkout | Legible itinerary and policy sections, strong price/booking summary, mobile-sticky booking action where appropriate, explicit loading/error states | Real package and itinerary data, traveller count and total calculation, login requirement, checkout/error feedback |
| `/info/:section` — about, destinations, experiences, contact, reviews and policy pages (`IndiaInfoPage.jsx`) | Render information by section, load destinations/reviews/content, accept relevant enquiries | Distinct page headers and content layouts per section; clear contact/review forms and honest empty states; responsive reading widths | Existing API-backed content, form submission behavior, moderation and legal wording |
| `/compare` — package comparison (`ComparePackages.jsx`) | Compare selected packages | Clear side-by-side comparison that becomes stacked on narrow screens; helpful no-selection/empty states | Existing selection and compare behavior; only actual package values |
| `/memories` — trip memories (`TripMemories.jsx`) | Browse verified, published travel memories | Editorial story cards with visible verification context, responsive media, and a useful empty state | Only approved/published memories and existing media attribution/rights metadata |
| `/login` — customer sign-in (`CustomerLogin.jsx`) | Authenticate a customer | Calm, accessible sign-in layout consistent with brand; responsive form and clear errors | Existing authentication, session handling, and redirects |
| `/register` — customer registration (`CustomerRegister.jsx`) | Create a customer account | Chunked, clearly labelled form; explain optional passport field; responsive form and validation | Existing fields, validation, password handling, and optional passport behavior |
| `/dashboard` — customer account (`CustomerDashboard.jsx`) | Profile, bookings, and wishlist | Booking-first overview, readable payment/booking states, clear next actions, empty and loading states | Authenticated API data, wishlist actions, booking/payment status meaning |
| `/payment/return` — payment result (`PaymentReturn.jsx`) | Report payment success, pending, cancellation, or failure | Strong status-specific visual hierarchy and safe next steps; avoid claiming success until verified by the backend | Existing backend verification, status polling, and retry/support behavior |
| `/admin` — operations (`AdminDashboard.jsx`, `MemoryManagement.jsx`) | Manage bookings, packages, destinations, itinerary, site content, reviews, customers, inbox, reports, and memories | Distinct operations shell with predictable navigation, compact data tables/cards, responsive forms, and clear destructive/action states | All existing API-backed CRUD and admin workflows; online payment confirmation remains webhook-driven |
| `*` — not found (`App.jsx`) | Recover from invalid routes | Branded, accessible recovery page | Link back to home |

## Implementation sequence

1. Establish shared visual tokens, typography, spacing, focus states, buttons, form controls, cards, and responsive navigation.
2. Refine home and package discovery/details without changing data or checkout semantics.
3. Apply the system to information, comparison, and memory pages.
4. Refine sign-in, registration, dashboard, and payment-result states.
5. Apply the separate responsive admin workspace treatment without changing its operations.
6. Validate the frontend production build and exercise the core routes and booking/payment states with available local data; note any environment-dependent checks.

## Data or backend requirements intentionally deferred

- **Scheduled departures and seat inventory:** no schedule, capacity, or seat-count model exists. Do not display dates/seat availability or add it as part of a visual-only change. Adding this requires a separate data/API design and approval.
- **Package image galleries:** current package data exposes a single image URL and no image-rights metadata. Multiple curated images and rights auditing require owner-supplied assets; do not extend the schema or API in this redesign.
- **Live payment confirmation:** preserve the existing server-verified payment flow. Gateway deployment/configuration and provider end-to-end testing are operational prerequisites, not visual redesign work.
