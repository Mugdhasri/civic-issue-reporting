# CivicSense architecture

CivicSense is an academic civic reporting application using TanStack Start, React, TypeScript, and Netlify. Keep the design civic, accessible, mobile-first, white with forest green and sage accents. DM Sans handles body text and Manrope handles headings.

## Key directories

- `src/routes/index.tsx`: application views, navigation via `?page=`, citizen form, account dialogs, report detail, and dashboard. All browser state and Identity callbacks initialize in effects to preserve SSR compatibility.
- `src/routes/__root.tsx`: HTML shell, shared providers, and site metadata.
- `src/styles.css`: responsive visual system and component styles.
- `src/components/Neighborhood.tsx`: custom SVG neighbourhood illustration.
- `src/components/IssueMap.tsx`: Leaflet imported dynamically after mounting. Default map centre is Bengaluru, explicitly not a GPS reading.
- `src/components/ui`: reusable Radix components, including accessible dialogs.
- `src/lib/civic.ts`: shared categories, statuses, report shape, fetch wrapper, and labelled example data.
- `netlify/functions/api.mts`: HTTP API for public reports/photos, authenticated submissions, current user, own reports, and administrator updates.
- `db/schema.ts`, `db/index.ts`: Drizzle schema and request-scoped Netlify Database connection.
- `netlify/database/migrations`: generated schema migrations automatically applied during deployment.

## Conventions and decisions

Use persistent Netlify Database for records and Netlify Blobs for files. Do not persist complaints in localStorage, local files, or memory. Drizzle dependencies use beta tags for the Netlify adapter. Generate a named migration whenever changing the schema.

Authenticate with `@netlify/identity`; the server uses verified `roles`, never user-supplied metadata, to authorize status updates. Owner identity comes from the session and is never accepted from request input. Public data excludes owner identifiers and email addresses. Citizen accounts have no mutation endpoint for other reports. A project owner assigns the first `admin` role through the Netlify dashboard; never auto-promote the first signup.

Uploads require authentication, accept JPEG bytes under 3 MB on the server, and are stored using random keys. The browser converts images to JPEG, resizes to a maximum dimension of 1600px, and strips original metadata through canvas. Keep actual saving failures visible and never manufacture success. Public report photos are deliberately public, with a privacy note before submission.

GPS runs only in response to an explicit user action. Manual coordinates and map selection remain available when permission fails. Duplicate detection uses Haversine distance within 200 metres and never blocks a new report. Standard is the default priority, without AI or official urgency claims. The resolution photo and administrative note are public.

Sample data is static UI demonstration data, explicitly labelled, not seeded into the database and not included in real statistics. Optional AI is unimplemented; never claim an image was analyzed. The prototype has no municipal integration.

## Running and verifying

Use `pnpm install`, then `netlify dev --port 8889` for development with platform emulation. Read README for account setup and the citizen-to-admin demonstration flow. Production builds and checks are performed by the platform. Do not run local build/start/test/typecheck commands in automated creation runs that prohibit them. Review edited files and migrations instead. No authenticated end-to-end verification has yet been performed in the creation run.
