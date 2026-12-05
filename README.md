# CivicSense

CivicSense is a mobile-first academic civic issue reporting prototype built by and for a student community. Citizens can photograph an issue, select a category, place it on a map, review their report, and track its status. Authorized administrators can review complaints, add notes, reject with a reason, and resolve with an after-photo.

## Technologies

React, TypeScript, TanStack Start, Vite, Lucide icons, Leaflet with OpenStreetMap tiles, Netlify Functions, Netlify Identity, Netlify Database (Postgres with Drizzle), and Netlify Blobs for photographs.

## Local development

Use Node 22.13+ or Node 24 and pnpm.

```sh
pnpm install
netlify link
netlify dev --port 8889
```

The Netlify development environment is required for authentication, functions, database access, and photo storage. Open the address printed by the CLI. The deployment pipeline generates route types and applies migrations from `netlify/database/migrations` before serving the application.

The connected Netlify site supplies database, Identity, and Blobs configuration automatically. No custom API keys or manually configured environment variables are required for the implemented features. Never add credentials to frontend code. Maps load tiles from OpenStreetMap, web fonts load from Google Fonts, and labelled sample photographs load from Unsplash. Those external assets require internet access.

## Accounts and first administrator

Identity has been enabled. Create a citizen account and follow the email confirmation link before signing in. When confirmation is required, the account dialog stays open with instructions and switches to sign-in. Return to the original reporting tab to keep its draft; reloading or leaving that page does not save an unfinished draft. The dialog closes only after the report API verifies the session. Sessions are refreshed before API calls, and an expired session displays a sign-in action while keeping the current form intact. Accounts can submit reports and see their own submissions in My Reports; reports themselves are public, but owner identifiers and emails are excluded from report responses.

To appoint the first administrator, open this project's Netlify dashboard, go to Identity, invite the administrator's email, and have them accept the invitation. Open the user record, add the `admin` role, and save. Sign in again to refresh permissions, then open Administrator access in the footer. Users cannot grant themselves roles. All status mutations enforce the admin role on the server, regardless of client navigation.

## Demonstration flow

1. Sign up, confirm your email, and sign in.
2. Open Report an Issue and upload a photo or use the camera. Photos are resized and converted to JPEG before upload.
3. Choose a category, enter at least ten characters of description, request GPS or tap the map, and enter an address or landmark.
4. A same-category unresolved report within 200 metres triggers a warning and a link to the existing report; submitting another report remains possible.
5. Review the report, submit, and retain the unique complaint ID displayed in report details. Open My Reports to track it.
6. Sign in as an assigned administrator, find the report in the dashboard, and update its status or note. Resolving requires an after-photo; rejecting requires a reason.
7. Return to My Reports as the citizen to see the updated status and public administrative note.

## Scope and verification

The interface includes Home, Report an Issue, Nearby Issues, My Reports, and Administrator Dashboard views. Navigation is shareable using `?page=report`, `?page=nearby`, `?page=mine`, and `?page=admin`. Individual reports can be opened using `?page=nearby&issue=<complaint-id>`.

Sample reports are explicitly labelled, kept separate from stored complaints, and excluded from live counts and administration. Priority defaults to Standard without claiming an official assessment. Optional AI classification is not enabled and is not simulated. Reports are not transmitted to municipal authorities. GPS requires browser permission and a secure HTTPS context. Camera capture depends on device and browser support.

Source files and generated SQL were reviewed during implementation. Local build, test, and development-server checks were not run in the creation environment; the platform performs deployment validation. The authenticated end-to-end demonstration flow above still needs verification on the deployed site with citizen and administrator accounts.
