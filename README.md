This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Market data

Prices come from [Massive](https://massive.com) (formerly Polygon.io) on the free
"Stocks Basic" plan: five API calls a minute, end-of-day data, two years of history.

No page or API route calls Massive directly. A sync job (`lib/market/sync.ts`)
spends at most four calls per run and writes everything to a private Supabase
Storage bucket (`market-data`, created automatically). Pages read from that
store through `lib/market/data.ts`.

- `GET /api/market-sync` runs one step. It needs `Authorization: Bearer $CRON_SECRET`.
- `.github/workflows/market-sync.yml` calls it hourly, and once a minute while
  there is a backlog (the first load of ~600 symbols takes about three hours).
  It needs two repository secrets: `SITE_URL` and `CRON_SECRET`.
- The daily Vercel cron (`/api/refresh-portfolios`) also runs one step, as a backstop.

Environment: `MASSIVE_API_KEY` (or the older `POLYGON_API_KEY`), `CRON_SECRET`,
and the Supabase variables. Set `MASSIVE_PLAN=starter` after upgrading the key
to layer 15-minute delayed quotes on top of the stored closes.

Run the sync tests with `npm test`.
