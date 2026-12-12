# Rudra House

Online store for genuine, lab-certified rudraksha. Built with Next.js 16 (App Router, Cache Components), Prisma 7, Postgres and Stripe Checkout.

## Run it locally

Requirements: Node 20+, Docker, and a Stripe account (test mode is fine).

```bash
npm install                 # also generates the Prisma client
cp .env.example .env        # then fill in the Stripe keys and an admin password
npm run db:up               # Postgres on localhost:5433
npm run db:migrate          # create tables
npm run db:seed             # sample catalogue
npm run dev                 # http://localhost:3000
```

To receive payment events locally, install the [Stripe CLI](https://docs.stripe.com/stripe-cli) and run, in a second terminal:

```bash
npm run stripe:listen       # prints a whsec_... secret: put it in STRIPE_WEBHOOK_SECRET
```

Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Scripts

| Script | What it does |
| --- | --- |
| `dev` / `build` / `start` | Next.js |
| `typecheck` | Generate route types and run `tsc` |
| `db:up` | Start Postgres in Docker |
| `db:migrate` | Create and apply a migration after editing `prisma/schema.prisma` |
| `db:deploy` | Apply migrations in production |
| `db:seed` | Reset the catalogue to the sample data (deletes orders) |
| `db:studio` | Browse and edit data in Prisma Studio |
| `stripe:listen` | Forward Stripe webhooks to the local app |

## Structure

```
prisma/
  schema.prisma        Category, Product, Variant, Order, OrderItem
  seed.ts              sample catalogue
src/
  proxy.ts             HTTP Basic auth for /admin
  app/
    page.tsx           home, with the mukhi dial
    shop/              catalogue with filters (mukhi, origin, form) and sort
    product/[slug]/    product page, prerendered for every product
    cart/              cart (client-side, saved in localStorage)
    checkout/success/  order confirmation
    authenticity/      how beads are certified
    admin/             orders, stock and prices
    api/checkout/      creates the order and the Stripe Checkout Session
    api/stripe/webhook/ marks orders paid, releases stock on expiry
  components/          UI, including bead-art.tsx (SVG bead drawn from its mukhi count)
  lib/                 db, cached catalogue queries, Stripe, cart store, order logic
```

## How checkout works

1. The cart sends variant IDs and quantities to `POST /api/checkout`. Prices are always read from the database, never from the browser.
2. In one transaction, stock is reserved with a conditional decrement (it can never go below zero) and a `PENDING` order is created.
3. A Stripe Checkout Session is opened, which collects the address, phone and payment. It expires after 30 minutes.
4. The webhook moves the order to `PAID` on `checkout.session.completed`, or to `CANCELLED` and returns the stock on `checkout.session.expired` or a failed delayed payment. Every transition only fires from `PENDING`, so repeated webhook deliveries are harmless.
5. The success page also checks the session with Stripe, so the order shows as paid even if the webhook is late.

## Performance

- Catalogue reads use `"use cache"` with the `catalog` tag. The home page and every product page are static HTML. Stock and price changes from checkout, the webhook or the admin page revalidate the tag.
- Only the cart, the variant picker and the hero dial ship JavaScript.
- Fonts are self-hosted through `next/font`. Product photos go through `next/image` (AVIF/WebP).

## Adding real product photos

Upload the images to a host (Cloudinary, S3, etc.), add the host to `images.remotePatterns` in `next.config.ts`, and put the URLs in the product's `images` field (Prisma Studio works). Products with no images show the drawn bead.

## Admin

Visit `/admin` and sign in with `ADMIN_USER` / `ADMIN_PASSWORD`. Admin stays locked while the password is `change-me`. From there you can mark orders as shipped and edit stock and prices.

## Deploying

Any Node host works (Vercel, Railway, Render, a VPS). You need:

- A managed Postgres. Set `DATABASE_URL` and run `npm run db:deploy`.
- All the variables from `.env.example`, with `NEXT_PUBLIC_SITE_URL` set to the live domain.
- A Stripe webhook endpoint at `https://<your-domain>/api/stripe/webhook` with the events `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed`. Its signing secret goes in `STRIPE_WEBHOOK_SECRET`.
