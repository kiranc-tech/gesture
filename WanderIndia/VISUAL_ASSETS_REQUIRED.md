# Visual assets required for WanderIndia

## Current asset review

- The active India UI has six region-specific Unsplash fallback images in `Frontend/src/data/mediaRegistry.js`. Their image URLs are already configured, but their `sourceUrl` values point to Unsplash search pages and the records do not name individual photographers. Treat them as existing fallbacks, not as verified commercial campaign photography.
- Package and destination records accept an image URL, but the inspected schemas do not record its source, licence, or attribution. The actual database entries therefore need an owner-side rights check before prominent reuse.
- The frontend contains a large set of legacy Ethiopia-era images. Their suitability and usage rights for an India-focused commercial site are unknown; they must not be repurposed for India pages.
- No new image URLs or unverified photos should be added during the redesign. Use existing live record images only when the owner has confirmed usage rights; otherwise show a neutral branded fallback.

## Owner-supplied or rights-verified assets needed

| Page / placement | Asset needed | Preferred specification | Search brief if sourcing independently | Rights information required |
|---|---|---|---|---|
| Home hero | One authentic India travel image suitable for a wide, text-overlay composition | Landscape, 2400 × 1200 px or larger, subject remains legible with a dark overlay | “India travel landscape with open negative space for headline, authentic destination photography” | Original source page, creator, licence/permission, attribution text, and confirmation of commercial use |
| Package cards and package detail cover | One verified cover image for each live package | Landscape, 1600 × 1200 px or larger; consistent crop | Search using the actual package destination and activity from the live catalogue, e.g. “Kerala backwaters houseboat travel” or “Rajasthan heritage fort travel” | Same fields per image; link image to the package record |
| Destination highlights | One verified image per destination shown on the homepage | Landscape, 1200 × 900 px or larger | Search using each actual active destination name/state in the database, e.g. “Ladakh mountain landscape travel” | Same fields per image; link image to the destination record |
| Brand identity (only if the current mark is not the final approved brand) | Approved logo and compact mark | SVG preferred; transparent PNG fallback, at least 512 px square for mark | Not applicable; provide final brand artwork | Owner confirmation of trademark/brand ownership |
| Optional story/editorial imagery | Only where an existing, published memory or content record needs a missing image | Landscape, 1600 × 1000 px or larger | Search using the actual story subject and location; do not fabricate trip photos | Creator/source/licence/attribution, plus subject consent when applicable |

## Delivery checklist

- [ ] Provide the actual active package and destination catalogue so requests can be tied to real entries.
- [ ] For every supplied file, include source URL, photographer/creator, licence or written permission, attribution text, and commercial-use confirmation.
- [ ] Confirm whether the supplied images may be cropped, compressed, and displayed in responsive layouts.
- [ ] Provide the approved logo/brand mark if the current mark is not final.
- [ ] Do not provide customer-identifiable photos without documented consent.

The current package schema supports only one image per package. A multi-image gallery would require a separately approved schema/API change; this redesign must not simulate one with invented images.
