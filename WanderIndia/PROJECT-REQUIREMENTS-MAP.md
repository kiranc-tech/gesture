# Requirements map — based on Tours and Travel Document

The supplied document describes these main records: Users, Admin, Bookings, Packages, Cities, Itinerary, Sliders, CompanyDetails, AboutUs, Testimonials and content pages. It also calls for customer registration/login/profile, package browsing and booking, payments, review moderation, admin/user/package management, and reporting.

## Implemented in this local project
- India-focused responsive tourism homepage with destination and package browsing, booking request flow, newsletter and review submission.
- Express/MongoDB API and local configuration.
- Admin sign-in using `.env` credentials and JWT-protected admin API.
- Admin overview, bookings/status updates, package management, destination/city catalogue, day-wise itinerary records, customer directory, review moderation, Content Studio records for sliders/themes/pages/company/about, inbox and operational reports.
- Currency and pricing formatted in INR.
- Public review list only shows approved reviews; review verification is linked to a paid/completed booking match.
- Basic health endpoint for checking the API.

## Still requires integration or production hardening
- UPI Gateway checkout and signed, idempotent payment webhook handling are implemented but require a deployed gateway, sandbox credentials and end-to-end verification before production use; refunds and reconciliation remain future work.
- Real-time supplier inventory / hotel / flight availability and third-party booking APIs.
- Automated email/SMS confirmations and reminders.
- Assigning travel agents, partner/vendor management, detailed customer messaging and trip-specific emergency alerts.
- Customer account security refresh: the legacy registration/login code should not be exposed publicly until passwords are hashed and auth, validation and rate limiting are redesigned.
- Public site rendering of all Content Studio records; admin records are persisted, but not every content type is automatically injected into every public page.
- Upload pipeline for images/documents, downloadable invoices/e-tickets, expense tracking, multilingual content, and customer self-service portal.
- Production accessibility/security/performance tests, monitoring, backup strategy and deployment.

The document also lists future enhancements such as a mobile app, AI recommendations/chat support, loyalty rewards, advanced analytics, and travel-platform integrations. Those remain future work rather than completed features.
