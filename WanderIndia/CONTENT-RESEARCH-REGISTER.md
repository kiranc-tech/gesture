# WanderIndia content and research register

## Purpose

This register records what is already present, what is verified from the repository, and what still requires external research or owner approval. It intentionally does not invent hotels, prices, itineraries, customer memories, media rights, or partnerships.

## Existing package content

The following six fallback package records are explicitly present in `Frontend/src/pages/IndiaHome.jsx`. They are presentation fallback values, not verified live database records.

| Package | Destination/region | Duration | Display price | Source/status |
|---|---|---:|---:|---|
| Kerala Backwaters | Kerala | 4 days | INR 18,999 | Existing code fallback; not independently researched; not approved as a quote. |
| Royal Rajasthan | Rajasthan | 6 days | INR 24,999 | Existing code fallback; not independently researched; not approved as a quote. |
| Kashmir Valley | Kashmir | 5 days | INR 27,999 | Existing code fallback; not independently researched; not approved as a quote. |
| Goa Coast | Goa | 3 days | INR 12,999 | Existing code fallback; not independently researched; not approved as a quote. |
| Ladakh Escape | Ladakh | 7 days | INR 35,999 | Existing code fallback; not independently researched; not approved as a quote. |
| Varanasi Heritage | Uttar Pradesh | 2 days | INR 8,999 | Existing code fallback; not independently researched; not approved as a quote. |

## Live data verification

| Record type | Database model | Public/admin access | Current research status |
|---|---|---|---|
| Tour packages | `Backend/models/TourPackage.js` | `GET /api/packages`; admin create/update/delete | Live records cannot be enumerated from source; no seed/migration file found. |
| Destinations | `Backend/models/Destination.js` | `GET /api/destinations`; admin create/update/delete | Live records cannot be enumerated from source; no seed/migration file found. |
| Itineraries | `Backend/models/Itinerary.js` | Admin CRUD only | Records require live MongoDB; public site does not currently display them. |
| Hotels | No model found | No endpoint found | Missing; do not publish hotel claims until researched and approved. |
| Trip memories | `Backend/models/TripMemory.js` | `GET /api/memories`; authenticated admin CRUD/review | Workflow implemented; no verified records exist in the repository. |
| Media rights/attribution | `TripMemory.media` subdocuments | Admin draft/review fields; public rights filter | Workflow implemented; no media has been verified or published. |

## Hotel research register

No hotel research has been performed or imported into the repository during Phase 0.

Required fields before a hotel can be considered for publication:

- package and destination
- hotel name and accommodation tier
- official hotel website
- established booking-platform source, if used
- location and distance to relevant attractions
- facilities verified from source
- approximate price, currency, room category, and date checked
- whether the price is estimated or live
- availability disclaimer
- partnership status (must remain “not a WanderIndia partner” unless separately verified)
- admin approval status

Current status: **Missing/blocked pending source-based research and admin approval.**

## Trip memory and historical media register

Phase 2 adds the storage and publication workflow, but this repository contains no verified previous-trip source material. The public `/memories` page therefore must remain empty until a real traveller, owner, or rights-cleared source supplies records.

Required memory evidence:

- actual trip title, destination, and start/end dates
- source note and permission evidence for the story
- photo source URL, licence, attribution, and rights status
- YouTube video URL, title, creator/channel, attribution, and embed permission
- actual visited stop names, coordinates, descriptions, and visit dates
- admin verification timestamp and reviewer

Publication rule: a memory must be `verified` and `published`; each public media item must be `verified` or `owner-provided`. Planned package itinerary records are not valid substitutes for historical trip stops.

Current status: **Workflow complete; verified content missing.**

## Media research register

No verified photo, video, licence, or owner-permission records were found for the current India homepage imagery. The homepage currently references remote Unsplash image URLs and local legacy assets, but a formal source/licence register is absent.

No spotlight-video records, YouTube metadata, embeds, poster approvals, or fallback links are currently stored in MongoDB.

The repository now includes a rights-aware `SiteContent` model so every public media item must carry:

- `sourceUrl`
- `sourceOwner`
- `licence`
- `attribution`
- `rightsStatus` (`unverified | verified | owner-provided`)
- `verificationStatus` (`draft | pending | verified | rejected`)
- `fallbackUrl` for public media when the original asset is unavailable or needs a replacement

Required fields for future media:

- destination/package
- media type
- source URL and owner/channel
- title and creator/channel for video
- licence or permission evidence
- attribution text
- date checked
- publication status
- admin approver
- fallback URL for video

Current status: **Rights-aware admin workflow implemented; no verified external media is published yet.** Existing homepage imagery should not be treated as verified owner-provided travel media until its source and usage rights are recorded.

## External media rights register

| Media item | Source URL | Source owner | Licence / permission | Rights status | Public status |
|---|---|---|---|---|---|
| Kerala Backwaters | `images.unsplash.com/photo-1602216056096-3b40cc0c9944` | `https://unsplash.com/s/photos/kerala-backwaters` | Unsplash License | `verified` for fallback use | Used as illustrative fallback; not a historical memory |
| Royal Rajasthan | `images.unsplash.com/photo-1477587458883-47145ed94245` | `https://unsplash.com/s/photos/rajasthan-india` | Unsplash License | `verified` for fallback use | Used as illustrative fallback; not a historical memory |
| Kashmir Valley | `images.unsplash.com/photo-1595815771614-ade9d652a65d` | `https://unsplash.com/s/photos/kashmir-india` | Unsplash License | `verified` for fallback use | Used as illustrative fallback; not a historical memory |
| Goa Coast | `images.unsplash.com/photo-1512343879784-a960bf40e7f2` | `https://unsplash.com/s/photos/goa-beach` | Unsplash License | `verified` for fallback use | Used as illustrative fallback; not a historical memory |
| Ladakh Escape | `images.unsplash.com/photo-1566837497312-7be4a5e9bcbb` | `https://unsplash.com/s/photos/ladakh-india` | Unsplash License | `verified` for fallback use | Used as illustrative fallback; not a historical memory |
| Varanasi Heritage | `images.unsplash.com/photo-1561361513-2d000a50f0dc` | `https://unsplash.com/s/photos/varanasi-india` | Unsplash License | `verified` for fallback use | Used as illustrative fallback; not a historical memory |
| Legacy local imagery | Local app assets | Not registered in repo | Not recorded | `unverified` | Not used as a rights-verified fallback |
| Spotlight video cards | Admin-managed site content only | Must be entered by admin | Must be recorded before publication | `unverified` or `owner-provided` awaiting review | Only published if rights are verified or owner-provided |
| Gen-Z travel cards | Admin-managed site content only | Must be entered by admin | Must be recorded before publication | `unverified` or `owner-provided` awaiting review | Only published if rights are verified or owner-provided |

No unverified third-party media may be treated as verified WanderIndia content. Public homepage media remains blocked until research and admin approval are recorded.

## Real experiences and trip memories

No customer memory records, trip dates, actual visited stops, historical routes, galleries, or videos were found. The current review system only stores moderated text reviews and an optional booking reference; it does not establish a memory/trip-history record.

Current status: **Missing.** Do not create sample memories or fake historical map stops.

## Missing content requiring owner or verified-source input

- Package-specific destination descriptions
- Day-wise schedules beyond the basic admin itinerary text
- Hotel/accommodation options and verified pricing
- Room categories and stay durations
- Meals, transportation, pickup/drop, taxes, optional activities, and extra charges
- Package inclusions/exclusions and cancellation/refund policies
- Safety instructions and destination disclaimers
- Licensed destination photography and video
- Actual previous-trip memories and map stops
- Social links, contact details, homepage promotional content, and SEO records

## Approval rules

1. Existing code values are recorded as code facts, not as verified commercial claims.
2. Research prices are estimates unless obtained from a live provider check and must include the checked date.
3. A hotel must not be labeled a WanderIndia partner without explicit verification.
4. Media remains unpublished when rights or attribution cannot be verified.
5. Customer memories and visited locations require actual source records; no synthetic history is acceptable.
6. Admin approval must be represented in the future data model before researched content appears publicly.

## Phase 0 evidence

- Existing fallback packages: `Frontend/src/pages/IndiaHome.jsx`
- Package schema: `Backend/models/TourPackage.js`
- Destination schema: `Backend/models/Destination.js`
- Itinerary schema: `Backend/models/Itinerary.js`
- Generic content schema: `Backend/models/SiteContent.js`
- Public package/destination routes: `Backend/routes/packageRoute.js`, `Backend/routes/destinationRoute.js`
- Public homepage rendering: `Frontend/src/pages/IndiaHome.jsx`
- Project requirements and implementation boundaries: `PROJECT-REQUIREMENTS-MAP.md`, `README-WanderIndia.md`

## Register status

| Register section | Status |
|---|---|
| Existing code-defined package values | Complete for source audit |
| Live MongoDB package/destination inventory | Blocked pending database access |
| Hotel research | Not started |
| Photo/video source and licence verification | Partial: six Unsplash fallback assets are registered; admin workflow covers future CMS media |
| Real trip memories | Missing |
| Admin approval workflow | Partial: rights and verification states are tracked; no live verified records are published yet |

## Phase 6 product data boundaries

The customer wishlist and comparison features do not add travel claims or research records:

- Wishlist entries reference only active package records already stored in MongoDB.
- Comparison displays existing package title, region, duration, description, image, and price fields without reinterpreting them as verified supplier quotes.
- Fallback homepage cards remain illustrative and cannot be saved to the server wishlist.
- No referral reward, coupon discount, community post, emergency provider, hotel, review, traveller memory, or payment record was fabricated.

## Phase 7 verification register

| Area | Verification status | Evidence or limitation |
|---|---|---|
| Package and destination records | Blocked | Live MongoDB inventory is not available in the repository. |
| Wishlist records | Not populated | The schema and protected API are implemented; no customer records were created. |
| Comparison records | Browser-local only | Up to three existing package snapshots are stored in `wi_compare_packages`; no server-side claim is made. |
| CMS spotlight and Gen-Z content | Unpublished unless admin-sourced | No new campaign or media records were inserted. |
| Payment records | Not populated | Offline ledger behavior is implemented but requires live admin/database testing. |
| Media rights and historical memories | Unchanged | No unverified memory, photo, video, or historical stop was added. |
| External verification | Not run | Hotel, supplier, payment, email, SMS, and emergency-service integrations are not configured. |
