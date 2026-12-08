# Deploy WanderIndia

The repository root contains a Render Blueprint (`render.yaml`) for a free Node API and a free static frontend. It deploys the `master` branch from the `WanderIndia/` folder; the existing project at the repository root is not used by these services.

## Required account setup

1. Sign in to Render with the GitHub account that can access `kiranc-tech/gesture`.
2. Create a free MongoDB Atlas cluster and a database user with a strong, unique password. Add the connection URI as the Blueprint's `MONGODB_URI` value. Render's free web services do not have fixed outbound IPs, so Atlas network access must allow Render's connections; use a database-only user and never reuse an account password.
3. During the initial Blueprint setup, provide `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD`. Render generates `JWT_SECRET` automatically.
4. Deploy the Blueprint. It creates the API and frontend and wires the API origin into the frontend build. The API health check is `/api/health`.

The live URLs default to:

- Frontend: `https://wanderindia-demo-web.onrender.com`
- API health: `https://wanderindia-demo-api.onrender.com/api/health`

If Render assigns different hostnames, update `FRONTEND_URL`, `PAYMENT_RETURN_URL`, and the frontend's `VITE_API_URL` in the Render dashboard, then redeploy.

## Payment and email limitations

The app's UPI integration requires a separately hosted instance of the Laravel UPI gateway. This Blueprint does not deploy that third-party gateway or create merchant credentials. After hosting it, add its HTTPS URL and sandbox API/webhook secrets to the API service's environment, then set its webhook URL to `https://wanderindia-demo-api.onrender.com/api/bookings/webhooks/upi`. Sandbox transactions are simulations, not bank payments.

The app does not currently send booking acknowledgement emails; adding an email provider and implementing delivery is still required for that feature.

## Free-plan caveats

Render's free web services can sleep when idle and have limited monthly runtime; the first request after sleeping can be slow. This setup is suitable for a college demo, not production payments or reliable business traffic. Keep all credentials in Render's environment settings, never in GitHub.
