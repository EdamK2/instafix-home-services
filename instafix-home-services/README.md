# InstaFix — Home Services Marketplace

A web application for discovering local home-service providers, exploring business profiles, and booking appointments.

**Live demo:** https://web-application-459d.vercel.app/

## Overview

InstaFix is a home-services marketplace concept that connects customers with service providers. The application is built with the Next.js App Router and uses Clerk for authentication and Hygraph GraphQL as its content/data backend.

## Features

- **Authentication:** sign-in and sign-up flows powered by Clerk.
- **Service discovery:** browse service categories and featured businesses.
- **Search and filtering:** explore businesses by service category.
- **Business profiles:** view provider details, contact information, ratings, and feedback.
- **Appointment booking:** choose a date and an available time slot for a provider.
- **Booking history:** view upcoming and past bookings.
- **Feedback:** display customer ratings and recent feedback.
- **Provider submission:** submit a new service listing through the add-service form.
- **Profile area:** access the signed-in user's profile.

> Feature descriptions are based on the source files in this repository. They should be tested against the live backend before being described as production-ready.

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| UI | React 18 |
| Language | JavaScript / JSX |
| Styling | Tailwind CSS |
| Authentication | Clerk |
| Data API | Hygraph GraphQL, accessed only from Next.js Server Actions |
| GraphQL client | `graphql-request` |
| UI primitives | Radix UI |
| Icons | Lucide React |
| Notifications | Sonner |
| Deployment | Vercel |

## Application structure

```text
app/
├── (auth)/
│   ├── sign-in/
│   └── sign-up/
├── (routes)/
│   ├── add-service/
│   ├── details/[businessId]/
│   ├── mybooking/
│   ├── profile/
│   └── search/
├── _actions/          # Server Actions: the only code that talks to Hygraph
├── _components/       # Shared page components
├── _lib/              # Server-only Hygraph client, auth helper, validation, GraphQL documents
├── _services/         # Thin client-facing wrapper around the Server Actions
├── globals.css
├── layout.js
└── page.js
components/
└── ui/                # Reusable UI components
lib/
└── utils.js
middleware.js          # Clerk middleware (route protection + session for Server Actions)
public/                # Static assets
```

## Architecture and security

All Hygraph access happens on the server:

- **Server Actions** (`app/_actions/hygraph.js`) are the only code that calls Hygraph. The endpoint and write token live in server-only environment variables (`HYGRAPH_ENDPOINT`, `HYGRAPH_TOKEN`) and are never sent to the browser. `app/_lib/hygraph.js` imports `server-only`, so the build fails if a client component ever imports it.
- **Identity comes from the session.** Bookings, reviews, booking history and service submissions read the user's email and name from the Clerk session on the server. They are not accepted as client arguments, so one user cannot act as another.
- **GraphQL variables everywhere.** Every query and mutation is a static document in `app/_lib/queries.js`; user input only ever travels as variables. The optional search filters build the query text from fixed fragments and pass the values as variables.
- **Server-side validation.** IDs, emails, phone numbers, ratings (1-5), dates, time slots and text lengths are validated before anything is sent to Hygraph, and a booking is re-checked against existing bookings on the server.
- **Narrow publishing.** Only the record that was just created is published, not every draft in the project.
- **Privacy.** Reviewer email addresses are no longer returned to the browser.

Known limitations: two people booking the same slot at the exact same moment can still race (a unique constraint or transaction in the data layer would be needed), and there is no rate limiting or moderation for new service listings yet.

## Getting started

### Requirements

- Node.js (LTS recommended)
- npm
- A Clerk application for authentication
- A Hygraph project with a schema compatible with the operations in `app/_lib/queries.js`

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/instafix-home-services.git
cd instafix-home-services
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root. Add the values from your own Clerk and Hygraph projects:

```dotenv
HYGRAPH_ENDPOINT=
HYGRAPH_TOKEN=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
```

`HYGRAPH_ENDPOINT` is your project's Content API endpoint. `HYGRAPH_TOKEN` is a Permanent Auth Token (Project settings -> API Access) with Read, Create, Update and Publish permissions on `Category`, `BusinessList`, `Client`, `Booking` and `Feedback`, using the Published stage as its default content stage. Neither variable has the `NEXT_PUBLIC_` prefix on purpose: they must stay on the server.

Do not commit `.env.local` or paste secret values into issues, screenshots, or public repositories.

#### Upgrading an existing deployment

1. Create the token above and add `HYGRAPH_ENDPOINT` and `HYGRAPH_TOKEN` to your Vercel project (Settings -> Environment Variables), then redeploy.
2. Test sign-in, booking, reviews and add-service.
3. In Hygraph, remove the **public** Content API permissions for create/update/delete/publish so the database can no longer be written to without the token, and delete the old `NEXT_PUBLIC_MASTER_URL_KEY` and `NEXT_PUBLIC_HYGRAPH_ASSET_TOKEN` variables.

Until `HYGRAPH_ENDPOINT` is set, the app falls back to `NEXT_PUBLIC_MASTER_URL_KEY` so an existing deployment keeps working, but that fallback does not use a token and should be removed once you have migrated.

If reviews fail with an error, check that your `Client` entries are published in Hygraph; the app looks users up on the Published stage.

### 4. Start the development server

```bash
npm run dev
```

Open http://localhost:3000.

### 5. Create a production build

```bash
npm run build
npm start
```

## Data and backend

The application queries and mutates Hygraph content through GraphQL, from the server only. Its data model includes concepts such as categories, business listings, clients, feedback, and bookings. To use the application with your own backend, create a Hygraph project and configure a schema and permissions compatible with the operations in `app/_lib/queries.js`.

Authentication is handled by Clerk. Configure the Clerk sign-in/sign-up URLs and keys for your own Clerk application.

## Production-readiness notes

This is a portfolio project. The data layer is hardened (see "Architecture and security"), but before real production use you would still want to:

- Add automated tests for the booking, review and listing flows.
- Add rate limiting and moderation for new service listings and reviews.
- Prevent concurrent double-bookings at the data layer.
- Render the home and search pages on the server instead of fetching on the client.

## Project status

The repository contains the application source and its page/component structure. Backend access depends on valid provider configuration (Clerk and Hygraph).

## Screenshots

Add screenshots of the real application here. Recommended shots:

1. Homepage and service categories
2. Search results
3. Business details and reviews
4. Appointment booking
5. Booking history
6. Add-service form

Use screenshots from your own application and avoid including personal information or account details.

## Author

**YOUR NAME**

Add your LinkedIn and portfolio links here.

---

If you find a bug or have a suggestion, feel free to open an issue.
