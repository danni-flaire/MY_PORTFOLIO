# Danni Flaire — Portfolio

Nuxt 4 portfolio for Akinlabi Daniel (Danni Flaire), with an SSR public site, Prisma/PostgreSQL content backend, an authenticated admin workspace, responsive themes, and refined typography and motion.

## Local setup

1. Use Node.js 20 or newer and install dependencies: `npm install`.
2. Copy `.env.example` to `.env` and provide a PostgreSQL connection. Do not commit `.env`.
3. Apply migrations: `npm run db:migrate` (for local migration authoring use Prisma migrate dev).
4. Create the first admin interactively: `npm run admin:create`. Use an email and a password of at least 14 characters.
5. Start Nuxt: `npm run dev`.

The public content endpoint provides empty project/tool/experience collections until managed content is published. The portfolio avoids invented work history and fabricated project claims. Nuxt's application entry is `pages/index.vue`; keep the root `app.vue` to the application shell (`<NuxtPage />`) so the homepage remains file-based and routed normally.

## Configuration

Copy `.env.example` to `.env` for local development. The committed `.env.example` is a template only; replace placeholders with your provider values and never commit real secrets. Set `DATABASE_URL` and `DIRECT_URL` for Prisma CLI commands, plus `NUXT_SESSION_SECRET` (at least 32 characters) and `NUXT_PUBLIC_SITE_URL` for canonical production origin.

## Admin

Routes: `/admin/login`, `/admin`, `/admin/projects`, `/admin/tools`, `/admin/settings`, `/admin/seo`. The public portfolio includes crawlable `/projects` and `/projects/:slug` case-study routes. Authentication and write endpoints verify the database session server-side. Admin cookies are HttpOnly, SameSite=Lax, and Secure in production. Run `npm run admin:create` only after the database migration has been applied.

## Database and deployment

Prisma schema is in `prisma/schema.prisma`; migrations live in `prisma/migrations`. Import the repository into Vercel as a Nuxt project, configure the environment variables above, and deploy. Run `npm run db:migrate` (or `npx prisma migrate deploy`) against the production database before enabling admin operations.

`/sitemap.xml` is generated dynamically from published projects, and `/robots.txt` excludes admin routes.

## Checks

- `npm run test`
- `npm run build`

The test suite covers slugs, URL and email validation, status labels, date formatting, sitemap XML generation, and content validators.
