# InstaFix — Home Services Marketplace

[![CI](https://github.com/EdamK2/instafix-home-services/actions/workflows/ci.yml/badge.svg)](https://github.com/EdamK2/instafix-home-services/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A full-stack web app where customers discover local home-service providers, read reviews, and book appointments.

**Live demo:** [https://instafix-home-services-meuh.vercel.app/](https://instafix-home-services-y2uu.vercel.app/)

## Features

- **Authentication:** sign-in and sign-up with Clerk.
- **Service discovery:** browse categories and top-rated businesses.
- **Search and filtering:** filter by category, city and minimum rating.
- **Business profiles:** contact details, description, ratings and customer feedback.
- **Appointment booking:** pick a date and an available half-hour slot; booked slots are disabled.
- **Booking history:** upcoming and past bookings for the signed-in user.
- **Reviews:** signed-in users can rate a business (1-5) and leave a comment; the average rating is updated.
- **Add a service:** submit a new business listing through a validated form.

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions) |
| UI | React 18, Tailwind CSS, Radix UI, Lucide icons, Sonner toasts |
| Auth | Clerk |
| Data | Hygraph (GraphQL) via `graphql-request` |
| Dates | date-fns, react-day-picker |
| Tests | Vitest |
| CI / hosting | GitHub Actions, Vercel |

## Architecture and security

The browser never talks to the database. Everything goes through server code:

- **Server Actions only.** `app/_actions/hygraph.js` is the single place that calls Hygraph. The endpoint and write token are server-only environment variables, and `app/_lib/hygraph.js` imports `server-only`, so the build fails if a client component ever imports it.
- **Identity comes from the session.** Bookings, reviews, history and new listings read the user's email and name from the Clerk session on the server. They are never accepted as client arguments, so one user cannot act as another.
- **GraphQL variables everywhere.** All queries and mutations are static documents in `app/_lib/queries.js`; user input only travels as variables.
- **Server-side validation.** IDs, emails, phone numbers, ratings, dates, time slots and text lengths are validated in `app/_lib/validation.js` (unit-tested), and a booking is re-checked against existing bookings before it is created.
- **Narrow publishing.** Only the record that was just created is published, not every draft.
- **Privacy.** Reviewer email addresses are not returned to the browser.

```text
app/
├── (auth)/            sign-in and sign-up pages
├── (routes)/          add-service, details, mybooking, profile, search
├── _actions/          Server Actions: the only code that talks to Hygraph
├── _components/       shared page components
├── _lib/              server-only Hygraph client, auth helper, validation, queries
├── _services/         thin client-facing wrapper around the Server Actions
components/ui/         reusable UI primitives
middleware.js          Clerk route protection
tests/                 Vitest unit tests
```

## Getting started

Requirements: Node.js 18.18+ (20 recommended), npm, a [Clerk](https://clerk.com) application and a [Hygraph](https://hygraph.com) project.

```bash
git clone https://github.com/EdamK2/instafix-home-services.git
cd instafix-home-services
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Purpose |
|---|---|
| `HYGRAPH_ENDPOINT` | Content API endpoint of your Hygraph project (server-only) |
| `HYGRAPH_TOKEN` | Permanent auth token with Read, Create, Update and Publish on `Category`, `BusinessList`, `Client`, `Booking` and `Feedback` (server-only) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/` |

Never commit `.env.local`. `HYGRAPH_ENDPOINT` and `HYGRAPH_TOKEN` intentionally have no `NEXT_PUBLIC_` prefix so they stay on the server. The Hygraph schema must match the operations in `app/_lib/queries.js`.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (Next.js core-web-vitals rules) |
| `npm test` | Run the unit tests |

CI runs lint, tests and a production build on every push and pull request.

## Known limitations

This is a portfolio project. Before real production use it would still need:

- Integration and end-to-end tests for the booking, review and listing flows (only the validation layer is unit-tested today).
- A unique constraint or transaction in the data layer: two people booking the same slot at the exact same moment can still race.
- Rate limiting and moderation for new listings and reviews.
- Server-rendering of the home and search pages instead of fetching on the client.

## Author

**Edam Koubaa** — [github.com/EdamK2](https://github.com/EdamK2)

## License

[MIT](LICENSE)
