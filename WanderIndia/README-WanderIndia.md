# WanderIndia — Tours & Travel Management Platform

India-focused adaptation of the Tours and Travels project requirements in the supplied project document. The original document describes customer registration/login/profile, tour package and itinerary management, destination/city management, bookings and payments, testimonials/reviews, admin management, company details, sliders/themes/pages, customer enquiries, and reports. See `PROJECT-REQUIREMENTS-MAP.md` for implemented vs. integration-dependent functionality.

## Stack
- Frontend: React 18 + Vite, responsive CSS UI
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Admin authentication: JWT token issued from environment-configured credentials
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

## Admin workspace
- Overview and reports (booking totals, paid/completed revenue, booking status and six-month count view)
- Booking status management
- Tour package create/list/delete
- Indian destination create/list/delete
- Day-wise itinerary management linked to a tour package
- Review moderation (pending / approved / rejected)
- Customer directory
- Content Studio for slider, theme, CMS page, company profile and about content records
- Inbox for contact messages and travel enquiries

## Review authenticity
No fake customer reviews are seeded. New reviews are pending moderation by default. The verified-booking badge is only assigned when the supplied booking ID, email and destination match a paid/completed booking. Only approved reviews are shown publicly.

## Important implementation boundaries
- Booking requests are not live supplier reservations and do not confirm third-party availability.
- The UPI Gateway checkout and signed webhook integration is prepared; deploy/configure the self-hosted gateway and complete sandbox plus live verification before accepting real money.
- Online bookings are confirmed automatically only after a signed, matching payment-success webhook. Admins cannot manually mark online bookings paid or confirmed; they can manage completion/cancellation and offline payment records.
- Passport number is optional during customer registration.
- Content Studio records are stored in MongoDB, but connecting every content type to every public website section is a separate frontend integration step.
- The legacy customer registration flow is not approved for production until password hashing, robust validation, rate limiting and secure session handling are implemented.
- Before deployment, add role-based authorization to customer routes, validation and sanitization, rate limiting, secure production CORS, HTTPS, monitoring, database backups, email/SMS provider integration, and verified payment webhooks.
