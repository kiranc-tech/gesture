# WanderIndia — Tours & Travel Management Platform

India-focused adaptation of the Tours and Travels project requirements in the supplied project document. The original document describes customer registration/login/profile, tour package and itinerary management, destination/city management, bookings and payments, testimonials/reviews, admin management, company details, sliders/themes/pages, customer enquiries, and reports. See `PROJECT-REQUIREMENTS-MAP.md` for implemented vs. integration-dependent functionality.

## Stack
- Frontend: React 18 + Vite, responsive CSS UI
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: bcrypt-hashed customer passwords and JWT sessions; admin JWT issued from environment-configured credentials
- Currency: INR

## Run locally
Requirements: Node.js LTS and MongoDB Community Server running locally (or an Atlas connection URI).

### 1. Configure backend
```powershell
cd Backend
copy .env.example .env
```
Edit `Backend/.env`:
```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/wanderIndia
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=use-a-long-unique-password
JWT_SECRET=replace-with-a-long-random-secret
UPI_GATEWAY_URL=
UPI_GATEWAY_ENVIRONMENT=sandbox
UPI_GATEWAY_SANDBOX_API_KEY=
UPI_GATEWAY_SANDBOX_API_SECRET=
UPI_GATEWAY_SANDBOX_WEBHOOK_SECRET=
UPI_GATEWAY_LIVE_API_KEY=
UPI_GATEWAY_LIVE_API_SECRET=
UPI_GATEWAY_LIVE_WEBHOOK_SECRET=
PAYMENT_RETURN_URL=
```
Do not commit `.env`, publish your admin password, or expose JWT secrets.

### 2. Start API (Terminal 1)
```powershell
cd Backend
npm install
npm run dev
```
Check `http://localhost:4000/` and `http://localhost:4000/api/health`.

### 3. Start frontend (Terminal 2)
```powershell
cd Frontend
npm install
npm run dev
```
Open the URL Vite prints (normally `http://localhost:5173`).

### 4. Admin panel
Open `http://localhost:5173/admin` and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `Backend/.env`.

### 5. Customer accounts
Open `/register` to create an account. Passport number is optional. Passwords are hashed with bcrypt and are never returned by the API. Open `/login` to receive an eight-hour customer JWT, then use `/dashboard` to view only the signed-in customer's profile and bookings. Online bookings require a signed-in customer and use the registered account email.

### UPI checkout setup (after deploying the gateway)
The app's checkout integration targets the self-hosted Laravel UPI Gateway at `https://github.com/mynkdev-21/upi-gateway`. Until it is deployed and configured, online booking checkout intentionally returns an unavailable message rather than creating an unpayable booking.

1. Deploy the gateway over HTTPS and configure a sandbox merchant/account.
2. Set `UPI_GATEWAY_URL`, `UPI_GATEWAY_ENVIRONMENT=sandbox`, and the sandbox API key, API secret, and webhook signing secret in `Backend/.env`.
3. Configure the gateway webhook URL as `https://<your-api-domain>/api/bookings/webhooks/upi` and allowlist the frontend host for redirects.
4. Set `PAYMENT_RETURN_URL` to the frontend origin, such as `https://<your-site-domain>`. Use the gateway's sandbox first; use live credentials only after successful end-to-end testing.
5. Keep all gateway credentials server-side. Never put them in frontend environment variables or commit them.

The backend derives the booking price from the active package in MongoDB, verifies the gateway's timestamped webhook signature, matches order ID/amount/currency/environment, deduplicates events, and confirms the booking only on a verified `order.paid` event. Failed or expired payments remain unconfirmed. The customer return page polls the signed-in customer's booking status; the gateway redirect itself never counts as proof of payment.

Run the backend payment state and webhook-signature tests with `cd Backend; npm test`. Coverage includes automatic confirmation after successful payment, failed/expired outcomes, amount/currency/environment mismatches, replayed or out-of-order events, and invalid/expired signatures. Still run an end-to-end sandbox payment (including a real gateway webhook delivery) after deployment; unit tests do not replace provider verification.

The browser stores the customer token under `wi_customer_token`. Signing out clears it locally and calls the customer logout endpoint. Configure a long random `JWT_SECRET` before using customer authentication.

## Admin workspace
- Overview and reports (booking totals, paid/completed revenue, booking status and six-month count view)
- Booking status management
- Tour package create/list/delete
- Indian destination create/list/delete
- Day-wise itinerary management linked to a tour package
- Review moderation (pending / approved / rejected)
- Customer directory
- Content Studio for slider, theme, CMS page, company profile and about content records
- Homepage spotlight-video and Gen-Z travel CMS records, rendered only when active
- Inbox for contact messages and travel enquiries

## Review authenticity
No fake customer reviews are seeded. New reviews are pending moderation by default. The verified-booking badge is only assigned when the supplied booking ID, email and destination match a paid/completed booking. Only approved reviews are shown publicly.

## Important implementation boundaries
- Booking confirmation follows verified payment, but it does not confirm third-party supplier availability.
- The UPI gateway integration requires gateway deployment, sandbox credentials, webhook configuration, and successful live-environment testing before accepting real money.
- Content Studio records are stored in MongoDB. Active spotlight-video and Gen-Z records are consumed by the homepage; other content types remain available for their existing admin/public surfaces.
- Phase 5 connects active `spotlight-video` and `genz-section` records from Content Studio to the homepage through `GET /api/content/home`. Spotlight records should use source-backed YouTube URLs; inactive/draft records are never rendered publicly.
- Customer core registration, login, logout, protected profile, and customer-owned booking flows are implemented. Before production, add rate limiting, password recovery, HTTPS-only deployment, secure CORS, token revocation strategy, and live integration tests.
- Customer convenience features include a protected server-side wishlist for active package records and a browser-local comparison list capped at three trips. Fallback cards cannot be saved to the server wishlist.
- Referral rewards, coupon rules, community publishing, and emergency-service integrations are intentionally deferred until business rules, moderation requirements, and provider contracts are available.
- Admin Bookings includes offline walk-in creation, booking source tracking, initial and subsequent payment recording, remaining-balance display, transaction history, and a protected receipt JSON endpoint at `/api/admin/bookings/:id/receipt`. Receipts are data responses for now; printable/PDF delivery is deferred.
- Before deployment, retain role-based authorization, validation and sanitization, secure production CORS, HTTPS, monitoring, database backups, email/SMS provider integration, and verified payment webhooks.
- `Backend/BookingBackend.js` is a disabled legacy entrypoint. Do not start it; it used a separate database/payment stack and is not part of the supported application. Start `Backend/index.js` instead.
- Dependency advisories must be reviewed and upgraded before production. Run `npm audit --omit=dev` separately in `Backend` and `Frontend`, then rebuild and retest.


## Admin workspace functionality and layout fix

The admin page at `/admin` uses the authenticated `/api/admin/dashboard` endpoint to load live MongoDB records. The sidebar sections provide:
- Overview: booking/customer/package counts, recent booking activity and reports.
- Bookings: search reservations, view separate booking/payment statuses, manage trip completion/cancellation, and record payments for offline bookings. Online bookings become confirmed automatically only after verified gateway payment.
- Packages and Destinations: create records and remove records.
- Itineraries: create day-by-day itinerary records for a package and remove saved days.
- Reviews: approve, reject or return reviews to pending.
- Customers: search registered customer records.
- Content Studio: create homepage/content records and remove records.
- Inbox: view submitted contact messages and travel enquiries.
- Reports: view current database-backed summary data.

The global CSS reset was corrected so the app root uses the full browser width. The old `body { display:flex; align-items:center; }` styling could shrink/clip the admin content area. Form controls also now force readable text and placeholder colors.

If the workspace shows an API error, check that MongoDB is running, the backend is listening on port 4000, and `Backend/.env` contains `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Restart both backend and frontend after replacing files.
