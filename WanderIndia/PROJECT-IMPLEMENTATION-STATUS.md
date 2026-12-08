# WanderIndia implementation status

## Audit scope

This is the Phase 0 audit required by the WanderIndia Copilot Master Prompt. The audit inspected the React/Vite frontend, Express/Mongoose backend, route and model inventory, public homepage, admin workspace, documentation, package manifests, and available data sources. The first implementation pass is now complete for CMS-backed spotlight video playback, package-detail review/enquiry surfaces, and local frontend/backend origin compatibility.

The repository does not contain a database seed or migration file. MongoDB-backed package, destination, booking, review, customer, itinerary, and content records therefore could not be enumerated from source alone. The six packages listed below are the homepage fallback records that are explicitly present in `Frontend/src/pages/IndiaHome.jsx`; they are not proof that the same records exist in MongoDB.

## Status legend

- **Complete**: implemented in the current code and connected to its stated surface.
- **Partial**: some implementation exists, but an important integration, security, or product requirement is missing.
- **Missing**: no implementation was found.
- **Blocked**: cannot be verified or completed from the repository snapshot without an external dependency, such as live MongoDB or verified media/content.
- **Broken/risk**: current implementation has a concrete defect or unsafe behavior.

## Executive summary

| Area | Status | Audit finding |
|---|---|---|
| React/Vite application shell | Complete | `App.jsx` mounts the India homepage and admin route and provides a custom 404 route. |
| India public homepage | Complete for implemented surfaces | Homepage includes API-backed packages/destinations, search/filtering, separate booking/details actions, active CMS spotlight/Gen-Z sections, authenticated booking gating, comparison, and responsive navigation. Fallback cards remain explicitly illustrative when live data is unavailable. |
| Express/MongoDB API | Partial | Health, packages, destinations, bookings, reviews, newsletter, contact, questions, registration, and admin endpoints exist. Live database behavior was not verified in this audit. |
| Admin workspace | Partial | JWT-gated dashboard, package/destination/itinerary/content CRUD, booking status changes, review moderation, inbox, reports, walk-in payments, receipts, spotlight management, and CMS publishing exist. Staff roles, rate limiting, and printable/PDF receipts remain outstanding. |
| Customer authentication | Complete for core account flow | Registration hashes passwords with bcrypt, login issues a customer-scoped JWT, logout clears the client session, `/api/customer/me` is protected, and customer bookings are ownership-scoped. Rate limiting and password recovery remain production hardening work. |
| Package details | Complete for available data | Package cards now expose separate `Book now` and `Explore trip` actions. A dedicated route renders package overview, itinerary, accommodation, logistics, activities, inclusions/exclusions, charges, policies, safety, and disclaimer sections from database fields, with explicit unavailable states for missing records. |
| Trip memories | Complete for verified-content workflow | Historical memory model, source/rights fields, gallery, map, and admin approval workflow are implemented; no verified historical records currently exist. |
| Hotel research | Missing/blocked | No hotel model, research register, source/verification workflow, or admin approval state exists. Research must not be invented without verified sources. |
| Spotlight video/CMS | Partial for rights-reviewed content | `SiteContent` supports spotlight videos and Gen-Z sections, the public homepage consumes active records, and admins control publication, ordering, copy, imagery, fallback posters, and rights metadata in Content Studio. Direct licensed videos now lazy-load, autoplay muted when visible, loop, and fall back to the poster; YouTube URLs use muted loop embeds. No external media is approved automatically: admins must provide source, licence, attribution, and verified/owner-provided rights. |
| Payments | Prepared, not live | Server-priced UPI checkout, signed/idempotent webhook processing, automatic paid-booking confirmation, customer payment-status return page, and failure-state tests are implemented. Requires deployed gateway credentials and end-to-end testing; refunds, email acknowledgements, and printable/PDF receipts remain outstanding. |

## Implementation pass: CMS media and package trust surfaces

- Added the reusable `Frontend/src/Components/DestinationVideo.jsx` component for lazy, muted, looping direct videos and YouTube embeds with poster/fallback behavior.
- Wired active `spotlight-video` records from `GET /api/content/home` into the public homepage without requiring YouTube-only URLs.
- Added approved review loading to package details, including verified-booking labeling only when the backend has verified the booking, plus a WhatsApp enquiry link.
- Fixed API CORS to accept both `localhost:5173` and `127.0.0.1:5173` in development and production configurations.
- Validation: `npm run build` passes; targeted Pylance/problems checks report no errors; backend entry/content/review route syntax checks pass. The repository has no ESLint configuration, so the existing `npm run lint` script cannot run.

## Typography update

- Normalized the public, shared, admin, booking, contact, and legacy page styles to use Lato with system-font fallbacks.
- Replaced the previous mix of Arial, DM Sans, and Playfair Display declarations with a consistent travel-guide type hierarchy: readable regular body text, bold section headings, and heavier destination hero headings.
- Added consistent letter spacing and responsive sizing through the existing India stylesheet while preserving the WanderIndia color palette and layouts.
- Validation: frontend production build passes and browser computed styles confirm Lato is applied to body text and the homepage hero heading.

## Existing package, destination, and price records

### Homepage fallback packages

These are defined in `Frontend/src/pages/IndiaHome.jsx` and are used only when `GET /api/packages` returns an empty list or fails to provide an array.

| Package | Location/region | Category | Duration | Fallback price |
|---|---|---|---|---:|
| Kerala Backwaters | Kerala | Nature | 4 days | INR 18,999 |
| Royal Rajasthan | Rajasthan | Culture | 6 days | INR 24,999 |
| Kashmir Valley | Kashmir | Mountains | 5 days | INR 27,999 |
| Goa Coast | Goa | Beach | 3 days | INR 12,999 |
| Ladakh Escape | Ladakh | Adventure | 7 days | INR 35,999 |
| Varanasi Heritage | Uttar Pradesh | Culture | 2 days | INR 8,999 |

### MongoDB package and destination records

The live package model is `Backend/models/TourPackage.js`:

- `title`, `region`, `category`, `duration`, `price`, `image`, `description`, `active`
- `price` is a non-negative number and currency is not stored on the package record.

The live destination model is `Backend/models/Destination.js`:

- `name`, `state`, `category`, `image`, `summary`, `featured`, `active`

Public reads are `GET /api/packages` and `GET /api/destinations`, both returning active records. Admin creation is available through protected endpoints. No repository seed data was found, so the actual MongoDB record count, package names, destination names, prices, and durations remain **blocked pending a live database query**.

The older `Frontend/src/API.jsx` contains Ethiopian tour/destination mock data and placeholder Promise helpers. It is legacy/unwired data, not current WanderIndia India package data.

## Existing itinerary and booking functionality

### Itineraries

`Backend/models/Itinerary.js` stores one unique day per package with:

- package reference and copied package title
- day number
- title and description
- activities
- accommodation text

The admin API can create, update, and delete itinerary days. The public homepage does not load or display these itineraries. There is no daily schedule schema for meals, transport, pickup/drop, hotel location, room category, optional activities, fees, policies, safety, or disclaimers.

### Online payment bookings

The homepage and package-details booking forms submit a published package ID and traveller count to `POST /api/bookings`. The server validates the signed-in customer and active package, calculates the INR total from the database price, creates a server-owned reference, and requests a hosted UPI checkout order.

The booking is confirmed only when `/api/bookings/webhooks/upi` verifies the gateway's timestamped signature, order identity, amount, currency, environment, event ID, and sequence. Failed, timed-out, expired, pending, or review states never confirm a booking. Duplicate and out-of-order events are guarded; successful payments create one online transaction record. The customer return page polls only bookings owned by the signed-in account.

The integration remains non-live until the self-hosted gateway is deployed, its API/webhook credentials are configured in `Backend/.env`, and sandbox plus production end-to-end tests pass. Admins can complete/cancel trip bookings but cannot manually mark online bookings paid or confirmed. Offline payment recording still auto-confirms a walk-in booking when full payment is recorded.

## Existing brand, theme, and UI

The current India-facing visual system is defined mainly in `Frontend/src/india.css`:

- Fonts: Google Fonts `DM Sans` for body/UI and `Playfair Display` for display headings.
- Primary dark green: approximately `#263f2d` / `#2d4833`.
- Deep hero/review green: approximately `#263d2d` / `#314934`.
- Warm off-white surface: `#f8f7f2`.
- Sage accents: approximately `#68814d`, `#7b9369`, `#c6d8b3`.
- Light sage surfaces: approximately `#e5eddd`, `#e4eadf`.
- Logo: text `WanderIndia`, a circular `✦` mark, and the tagline `FIND YOUR KIND OF INDIA`.

The existing homepage already follows the requested green/sage WanderIndia identity. The legacy `index.css` and `App.css` still contain older Ethiopian/blue/coral styles used by older pages, so future work must avoid unintentionally mixing the legacy and India theme systems.

## Feature inventory

| Feature | Status | Existing implementation | Remaining work |
|---|---|---|---|
| Public package browsing | Partial | API-backed active packages with six fallback cards, search, and category filters. | Remove silent failure behavior, expose data state clearly, and make package records the source of truth. |
| Separate Book Now / Explore Trip actions | Complete | Card image and `Explore trip` navigate to details; `Book now` opens the booking modal. | Add analytics and stronger booking semantics in later phases. |
| Complete package details | Complete for available data | Dedicated details route renders database-backed fields and explicit unavailable states. | Populate and administer verified hotel, policy, fee, and itinerary records. |
| Booking request | Partial | Public form posts to MongoDB and returns a booking ID. Phase 1 keeps the request flow available from both the card and detail page. | Server-generated reference, validation, confirmation UX, customer ownership, and clear enquiry/booking semantics. |
| Reviews | Partial | Public submission, pending moderation, approved-only public list, verified-booking check. | Stronger validation, customer identity integration, and operational testing. |
| Newsletter | Complete/partial | Public signup and subscriber count endpoints/components exist. | Public/admin integration and validation should be tested against live MongoDB. |
| Destination catalogue | Partial | Active public list and admin CRUD. | Connect destination records to package details and CMS/public sections. |
| Admin package/destination CRUD | Partial | Protected create/update/delete endpoints and dashboard UI. | Audit field validation, avoid destructive deletion where records are referenced, and add approval/status workflows as needed. |
| Admin itinerary CRUD | Partial | Protected day-wise records linked to packages; Phase 1 adds public package-detail reads and day-wise rendering. | Richer itinerary fields and admin editing for all detail sections. |
| Content Studio | Complete for homepage CMS | Admin save/delete and active/draft publication support slider, theme, page, company, about, spotlight video, and Gen-Z records; homepage consumes active spotlight and Gen-Z records. |
| Admin reports/inbox | Partial | Dashboard aggregation, reports, contact/question inbox. | Verify queries and permissions with live data. |
| Customer registration/login | Complete for core account flow | Bcrypt registration, signed customer login/logout, protected profile/dashboard, and customer-owned booking queries are implemented. |
| Offline booking | Complete for core workflow | Admin-authorized walk-in booking creation, source tracking, payment ledger, balance calculations, receipt JSON, and payment UI are implemented. Printable/PDF delivery remains deferred. |
| Spotlight videos | Complete for verified-content workflow | CMS-controlled active YouTube embeds are rendered on the homepage; unsupported providers are ignored and source-backed records remain an admin responsibility. |
| Trip memories/map | Complete for verified-content workflow | Added separate historical memory records, verified media/rights fields, visited stops, admin review/publish controls, public gallery/video rendering, and an interactive historical stop map. No unverified record is shown publicly. | Actual memories remain unpublished until source-backed records are added and approved. |

## Files likely to change by phase

### Phase 1

- `Frontend/src/App.jsx`
- `Frontend/src/pages/IndiaHome.jsx`
- `Frontend/src/india.css`
- New package-details page/component and related styles
- `Backend/models/TourPackage.js`
- `Backend/models/Itinerary.js`
- New package-detail/public itinerary endpoint(s)
- `Backend/routes/packageRoute.js`
- `Backend/routes/adminRoute.js` if admin fields must be managed

### Phase 2

- New memory, media, and visited-stop Mongoose models
- New public/admin routes and admin dashboard sections
- New memories page/components and map integration
- `Frontend/src/india.css` or dedicated styles
- `CONTENT-RESEARCH-REGISTER.md` maintained with source/licence evidence

### Phase 3

- `Backend/models/RegistrationModel.js`: unique normalized email and bcrypt-only password selection.
- `Backend/routes/registrationRoute.js`: validated registration with bcrypt hashing and duplicate-email handling.
- `Backend/middleware/customerAuth.js`: customer-role JWT verification.
- `Backend/routes/customerRoute.js`: login, logout, protected profile, and ownership-scoped bookings.
- `Backend/routes/bookingRoute.js` and `Backend/models/bookingModel.js`: authenticated booking creation and `customerId` ownership.
- `Frontend/src/pages/CustomerLogin.jsx`, `CustomerRegister.jsx`, and `CustomerDashboard.jsx`: customer account screens.
- `Frontend/src/App.jsx`, `IndiaHome.jsx`, and `india.css`: routes, sign-in/dashboard navigation, booking authentication gate, and responsive styling.
- Rate limiting, password recovery, token revocation, and live MongoDB integration remain Phase 7/production hardening items.
- Local development CORS accepts both configured frontend origins and the common `localhost`/`127.0.0.1` Vite origins; production remains restricted to `FRONTEND_URL`.

### Phase 4

- `Backend/models/bookingModel.js`: added `bookingSource`, `amountPaid`, and a computed `balanceDue`; legacy records remain readable because customer ownership is optional for historical/admin records.
- `Backend/models/PaymentTransaction.js`: added an auditable payment ledger with method, reference, note, received date, recorded staff identity, and void status.
- `Backend/routes/adminRoute.js`: added admin-only walk-in creation, payment recording, paid-status protection, transaction dashboard data, and receipt JSON generation.
- `Frontend/src/pages/AdminDashboard.jsx`: added the walk-in booking form, source/balance columns, payment recording, and recent transaction history.
- Online customer bookings are tagged `online`; admin walk-ins are tagged `walk-in`.
- Amounts are validated server-side; payments cannot exceed the remaining balance.

### Phase 5

- `Backend/models/SiteContent.js`: extended CMS types with `spotlight-video` and `genz-section`.
- `Backend/routes/contentRoute.js`: added active/public homepage content API.
- `Backend/routes/adminRoute.js`: added spotlight URL validation to the protected Content Studio create flow.
- `Frontend/src/pages/IndiaHome.jsx`: added published-only spotlight video cards and CMS-controlled Gen-Z travel sections while preserving the existing palette and package/booking sections.
- `Frontend/src/pages/AdminDashboard.jsx`: added Spotlight video and Gen-Z travel section content types.
- `Frontend/src/india.css`: added responsive spotlight/video and Gen-Z layouts using the existing green/cream visual system.
- No video, creator, destination, or traveller content was fabricated; the new sections remain absent until an admin publishes source-backed records.

- `Backend/models/SiteContent.js` extension or dedicated content models
- Admin content routes/dashboard
- Public homepage data-loading and section rendering
- Spotlight video model/routes/components
- Homepage styles and SEO metadata integration

### Phase 6-7

- Customer wishlist/comparison/referral/coupon/community/emergency features
- Validation, security, accessibility, responsive, integration, and production-readiness tests
- Documentation updates after every verified phase

## Phase 1 implementation

### Changed files

- `Frontend/src/App.jsx`: added `/packages/:packageId`.
- `Frontend/src/pages/IndiaHome.jsx`: replaced the card's single booking interaction with separate `Book now` and `Explore trip` actions.
- `Frontend/src/pages/PackageDetails.jsx`: added the dedicated package details page and booking CTA.
- `Frontend/src/india.css`: added package-detail, itinerary, accommodation, responsive, and action-button styles.
- `Backend/routes/packageRoute.js`: added `GET /api/packages/:id`, returning an active package and sorted itinerary records.
- `Backend/models/TourPackage.js`: added optional, database-backed detail fields for accommodation, meals, transport, activities, inclusions, exclusions, charges, policies, instructions, safety, and disclaimers.

### Phase 1 behavior

- `Book now` opens the existing booking request modal and does not navigate away.
- `Explore trip` navigates to a dedicated package details route and does not open the booking modal.
- Existing fallback packages also have details pages. Their known code-defined fields are shown; missing itinerary, hotel, fee, policy, and safety content is explicitly marked as not provided rather than invented.
- Database packages load their details and itinerary from MongoDB. Unpublished/inactive packages return an error state.
- The details page booking CTA uses the same booking request endpoint and makes the same “not an instant payment or confirmed reservation” boundary explicit.

## Phase 2 implementation

### Changed files

- `Backend/models/TripMemory.js`: added historical memory records, media attribution/licence fields, verification/publication states, and actual visited stop coordinates.
- `Backend/routes/memoryRoute.js`: added approved-only public reads; unverified media is filtered from the public response.
- `Backend/routes/adminRoute.js`: added authenticated draft/create, verify, publish, and delete memory operations plus dashboard loading.
- `Backend/index.js`: mounted `/api/memories`.
- `Frontend/src/pages/TripMemories.jsx`: added the public real-experiences gallery, photo/video rendering, and interactive historical map.
- `Frontend/src/pages/MemoryManagement.jsx`: added admin draft/review/publish workflow using source and media JSON fields.
- `Frontend/src/App.jsx`: added `/memories`.
- `Frontend/src/pages/IndiaHome.jsx`: added a Trip memories footer link.
- `Frontend/src/india.css`: added responsive memory gallery and map styling.

### Phase 2 content integrity

- No fake memories, locations, dates, photographs, videos, hotel claims, or traveller history were added.
- Public memories require both `verificationStatus: verified` and `publicationStatus: published`.
- Public media additionally requires `rightsStatus: verified` or `owner-provided`.
- Historical stops are stored in `TripMemory.stops` and are rendered only on the historical memory map.
- Planned package itineraries remain in `Itinerary` and are rendered only on package details pages; the two data paths are not merged.
- The repository currently has no verified historical records or licensed India memory media, so the public page correctly shows an empty verified-content state once the API is available.

## Validation performed

| Check | Result | Notes |
|---|---|---|
| Frontend production build | Passed | `npm run build` in `Frontend`; Vite completed successfully. |
| Phase 1 homepage flow | Passed | Dev-server browser check confirmed six cards, separate Explore links, and navigation to a fallback package details page. |
| Phase 1 details-page flow | Passed | Browser check confirmed overview, itinerary, accommodation, logistics, activities, inclusions/exclusions, policies, safety/disclaimer, price, and booking CTA sections render. |
| Phase 1 booking CTA flow | Passed | Browser check confirmed the details-page Book now CTA opens the booking modal with the selected package and request fields. |
| Backend JavaScript syntax | Passed | `node --check` passed for all backend `.js` files outside `node_modules`. |
| Phase 2 source diagnostics | Passed | No diagnostics in changed frontend and backend files. |
| Phase 2 public route | Passed | Browser navigation reached `/memories`; the page rendered its verified-content heading and handled the unavailable API state explicitly. |
| Phase 2 content gating | Source-verified | Public route filters parent records and media rights before returning content; publish endpoint rejects unverified memories. |
| API integration tests | Not run | Requires a running backend and MongoDB configured from `Backend/.env`; the browser environment exposed an existing localhost/127.0.0.1 CORS mismatch. |
| Database record inventory | Blocked | No seed/migration file found; live MongoDB access was not assumed. |
| Authentication flow | Not run | Existing implementation is identified as insecure from source inspection; no production behavior is claimed. |
| Frontend lint | Blocked | `npm run lint` fails before linting because the repository has no ESLint configuration file. |
| Responsive/browser validation | Partial | Desktop memory route checked; responsive CSS added but mobile layout was not visually checked in a mobile browser viewport. |
| Phase 3 frontend production build | Passed | `npm run build` in `Frontend`; Vite completed successfully after customer auth/dashboard changes. |
| Phase 3 backend syntax | Passed | `node --check` passed for all backend `.js` files outside `node_modules`. |
| Phase 3 source diagnostics | Passed | No diagnostics in changed customer auth, booking, registration, dashboard, or stylesheet files. |
| Phase 3 live auth/database integration | Not run | Requires configured `Backend/.env`, running MongoDB, and test customer data. No credentials or fake records were created. |

## Recommended implementation plan

1. **Phase 1:** Add a package details route and a database-backed details shape; separate `Book Now` from `Explore Trip`; expose itinerary and only verified/populated fields; add server-side booking-reference generation.
2. **Phase 2:** Completed verified memory/media/visited-stop records, approval states, attribution, and a map explicitly separate from package itineraries. Populate only after source-backed content is supplied.
3. **Phase 3:** Completed core customer registration/login/logout, bcrypt password storage, signed customer sessions, customer-owned booking creation/listing, and a protected dashboard. Add rate limiting, password recovery, and live integration coverage before production.
4. **Phase 4:** Completed authorized staff walk-in booking creation, booking source tracking, payment transaction history, balance calculations, receipt data, and admin payment recording. Add printable/PDF receipt delivery and live financial integration coverage before production.
5. **Phase 5:** Completed the publishable homepage CMS, spotlight-video workflow, and CMS-controlled Gen-Z travel sections while preserving the existing WanderIndia palette. Add richer media-provider validation and analytics only if required by later production work.
6. **Phase 6:** Implemented authenticated live-package wishlists, customer dashboard saved-trip management, and a client-side comparison flow for up to three package records. Referral rewards, coupon rules, community features, and provider-backed emergency services remain deferred because no business rules, moderation model, or external provider is present.
7. **Phase 7:** Completed available source/build/browser checks and a static security review. Full MongoDB/API, payment-provider, email, rate-limit, and multi-device production tests remain blocked until configured external services and test credentials are supplied.

## Phase 6 implementation

- `Registration` now stores a customer-owned wishlist of package references.
- Protected customer endpoints provide wishlist read, add, and remove operations.
- Wishlist population is limited to active package records and never exposes password fields.
- The homepage exposes `Save` for live packages and clearly rejects fallback cards as non-live records.
- The customer dashboard displays and removes saved trips.
- The homepage exposes comparison actions and `/compare` stores up to three package snapshots in browser storage.
- Comparison uses live package fields or explicit fallback labels and does not create booking or pricing claims.

## Phase 7 validation and production-readiness review

| Check | Result | Honest limitation |
|---|---|---|
| Frontend production build | Passed | Vite build completed after Phase 6 changes. |
| Backend JavaScript syntax | Passed | `node --check` passed for all backend JavaScript files outside `node_modules`. |
| Changed-file diagnostics | Passed | No editor diagnostics were reported for the changed frontend files. |
| Responsive smoke check | Passed for available browser | Mobile viewport at 390px showed no horizontal overflow on `/` and `/compare`; visual/device coverage is not equivalent to a full device matrix. |
| Public route smoke check | Passed | `/compare` rendered its empty state and `/` rendered six comparison controls when fallback packages were active. |
| Authenticated API integration | Blocked | Requires MongoDB, `JWT_SECRET`, and test customer credentials. |
| UPI payment integration | Prepared, not live | Server-calculated order totals, hosted checkout, signed/idempotent webhook handling, automatic confirmation, payment-return status polling, and failure/out-of-order unit tests are implemented. Requires deployed gateway, sandbox credentials, webhook setup, and end-to-end validation. Refunds/email acknowledgement remain unconfigured. |
| CMS active/draft integration | Blocked | Requires live MongoDB records; no fabricated CMS records were added. |
| Security source review | Partial | Customer ownership, role checks, bcrypt hashing, server-derived booking email, and active-package wishlist checks are present. Rate limiting, password recovery, token revocation, CSRF strategy, security headers, audit logging, and email verification remain production work. |
| Frontend lint | Blocked | No ESLint configuration exists, so `npm run lint` cannot run. |
| Production readiness | Not certified | External services, database backups, monitoring, HTTPS deployment, secrets rotation, provider webhooks, and end-to-end integration remain unverified. |

## Repository-wide audit — 2026-11-04

### Confirmed healthy

- All active backend route modules load successfully.
- Backend syntax checks pass for all 32 JavaScript files outside `node_modules`.
- Frontend production build passes.
- Changed frontend files have no editor diagnostics.
- The current source backend starts successfully against the configured MongoDB on a diagnostic port.
- Current-source route probes return the expected boundaries: health and homepage content are public; customer wishlist/bookings require authentication; admin dashboard requires admin authentication; invalid package IDs are rejected.
- Mobile smoke checks at 390px found no horizontal overflow on the homepage, comparison page, or fallback package detail page.
- Direct fallback package detail URLs render correctly after the refresh regression fix.

### Confirmed issues and operational risks

1. The already-running process on port 4000 was started before the latest route changes. It returned 404 for current-source routes such as `/api/content/home`, `/api/customer/wishlist`, and `/api/bookings`, while the current source on port 4100 returned the expected responses. Restart the supported backend process after source changes.
2. `npm audit --omit=dev` reports unresolved advisories in both manifests:
   - Backend: 3 critical, 5 high, 2 moderate, and 3 low findings.
   - Frontend: 1 critical, 8 high, and 2 moderate findings.
   The lockfiles need a dependency update and a regression build before production.
3. Frontend lint cannot run because no ESLint configuration exists.
4. Live package inventory is empty in the configured MongoDB, so the homepage currently uses illustrative fallback cards. No live package, destination, customer, booking, CMS, or memory records were created during this audit.
5. Full API integration, payment, email, backup, monitoring, HTTPS, and multi-device testing remain unverified.

### Security cleanup completed during audit

The disabled legacy `Backend/BookingBackend.js` previously contained a hard-coded email password, permissive CORS, a separate database, and a separate payment stack. It is now an explicit deprecated entrypoint and cannot be mistaken for the supported API. Use `Backend/index.js`.
