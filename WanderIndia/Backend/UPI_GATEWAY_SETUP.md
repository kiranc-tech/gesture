# UPI Gateway setup for WanderIndia

WanderIndia integrates with the self-hosted [mynkdev-21/upi-gateway](https://github.com/mynkdev-21/upi-gateway) through its merchant API. The gateway is a separate Laravel application; this project does not vendor or run its PHP source.

The gateway documentation lists PHP 8.2+, Laravel 12, and MySQL 8 or a supported MariaDB version for installation. Follow the gateway's current installation and deployment documentation to host it. A public deployment needs an HTTPS gateway URL and a reachable HTTPS URL for WanderIndia's webhook.

## Sandbox configuration

1. Install and start the gateway using its official [installation guide](https://github.com/mynkdev-21/upi-gateway/blob/main/docs/INSTALLATION.md).
2. In the gateway admin dashboard, configure its sandbox merchant and payment-verification settings. Use the merchant's sandbox API key, API secret, and sandbox webhook signing secret; the public demo account cannot create orders or reveal merchant credentials.
3. Configure the WanderIndia backend environment:

   ```env
   UPI_GATEWAY_URL=https://your-gateway.example
   UPI_GATEWAY_ENVIRONMENT=sandbox
   UPI_GATEWAY_SANDBOX_API_KEY=
   UPI_GATEWAY_SANDBOX_API_SECRET=
   UPI_GATEWAY_SANDBOX_WEBHOOK_SECRET=
   PAYMENT_RETURN_URL=https://your-wanderindia.example
   ```

   `UPI_GATEWAY_URL` is the gateway origin, without `/api/v1`. Keep all credentials in the backend's environment or an untracked `Backend/.env`; never put them in the frontend or commit them.

4. In the gateway dashboard's **API & Webhooks** settings, set the sandbox webhook URL to:

   ```text
   https://your-wanderindia-api.example/api/bookings/webhooks/upi
   ```

   Copy the sandbox webhook secret into `UPI_GATEWAY_SANDBOX_WEBHOOK_SECRET`. Set the gateway's allowed redirect domain to the hostname of the deployed WanderIndia frontend. For local testing, the return URL may be left blank; the gateway deployment must still be reachable by the browser and webhook sender.

5. Restart the backend and test sandbox checkout, success, failure, expiry, duplicate webhooks, and the customer dashboard. Sandbox orders are simulations, not real bank payments.

## Demo payment mode

For a gateway-free booking walkthrough, set `PAYMENT_MODE=demo` in the backend environment and restart/redeploy the backend. Customers can complete a simulated checkout without entering payment details; no gateway request is made and no money is collected. The booking is saved with payment status `Demo`, booking status `Confirmed`, and `amountPaid` set to zero. Demo bookings are excluded from paid-booking and revenue totals. Remove this setting and configure the gateway before enabling real checkout.

## How the integration behaves

- The backend calculates the INR total from the published package price and traveller count, creates a pending booking, and sends `POST /api/v1/orders`.
- Each order uses the booking reference as both `client_order_id` and `Idempotency-Key`, so retries for the same booking do not create a second gateway order.
- The backend sends customers to the gateway's returned hosted checkout URL only after validating the amount, currency, environment, HTTPS (HTTP is allowed only for a loopback gateway during development), and gateway host.
- A browser redirect is not proof of payment. The booking becomes confirmed only after the backend receives a valid timestamped HMAC webhook whose order, amount, currency, environment, status, event ID, and sequence are checked.
- Webhook delivery may be repeated or out of order. WanderIndia deduplicates event IDs and ignores stale event sequences.

## Demo and deployment caveats

- Sandbox credentials and sandbox webhooks must be kept separate from live credentials and webhook URLs.
- The gateway's sandbox produces internal test transactions; it does not transfer money.
- The gateway project documents provider-specific verification differences and calls for environment and real-device testing. Follow its deployment guidance and verify the chosen payment-verification method before presenting successful flows.
- A free/sleeping host may delay checkout or webhook delivery. Ensure the API and gateway are both reachable for a live demo.
- WanderIndia currently does not send acknowledgement email; email delivery requires a separate configured email provider.
