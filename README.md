# Danni Flaire — Personal Portfolio & Search Presence

## Overview

A personal portfolio website for Danni Flaire, Software Engineer & AI Engineer, built with Nuxt 4, Vue 3, and Prisma/PostgreSQL. The website features:

- **Dual-theme support**: Dark mode (Vercel-inspired) and Light mode (Tom Brown Design-inspired)
- **Full SEO infrastructure**: Structured data, sitemap, robots.txt, Google Search Console readiness
- **GitHub discoverability**: Profile optimization and linking strategy
- **Admin dashboard**: Content management for projects, tools, profile, and SEO
- **Writing feed**: Public blog posts and essays with draft and scheduled publishing
- **Server-side rendering**: For optimal Google indexing

## Technology Stack

- Nuxt 3, Vue 3, JavaScript only
- GSAP, GSAP ScrollTrigger, GSAP Flip
- Three.js
- Phosphor Icons
- Plain CSS with dual-theme variables
- PostgreSQL via Prisma
- Nuxt server routes
- GitHub, Vercel for deployment

## Pages

### Public Pages (each with meaningful content, title, description, canonical URL)

| Page | Route |
|------|-------|
| Home | `/` |
| About | `/about` |
| Projects | `/projects` |
| Project Detail | `/projects/[slug]` |
| Writing | `/writing` |
| Writing Detail | `/writing/[slug]` |
| Tools | `/tools` |
| Contact | `/contact` |

### Admin Routes (protected)

| Route | Description |
|-------|-------------|
| `/admin/login` | Admin authentication |
| `/admin` | Dashboard overview |
| `/admin/projects` | Manage projects (CRUD, publish/unpublish) |
| `/admin/writing` | Manage blog posts and essays (draft, schedule, publish) |
| `/admin/tools` | Manage tools (CRUD, reorder) |
| `/admin/profile` | Edit profile (bio, social links, contact) |
| `/admin/seo` | SEO metadata configuration |

## Google Search Visibility

### Personal Brand Entity

- **Name**: Danni Flaire
- **Professional identity**: Software Engineer / AI Engineer
- Consistent identity across all pages, metadata, and structured data

### Person Structured Data (JSON-LD)

Implemented on the homepage with:

- `name`: "Danni Flaire"
- `url`: canonical website URL
- `jobTitle`: "Software Engineer / AI Engineer"
- `description`: professional summary
- `sameAs`: verified public profiles (GitHub, LinkedIn)
- `knowsAbout`: relevant technical areas

### Website Structured Data

- `WebSite` schema
- `Person` schema
- `ProfilePage` schema
- `BreadcrumbList`
- `ItemList` for projects and tools
- `CreativeWork`/`SoftwareSourceCode` for qualifying projects

### Sitemap & robots.txt

- **Sitemap**: `/sitemap.xml` — dynamically generated from published projects, profile, and static routes
- **robots.txt**: Excludes `/admin` and `/api` routes, includes sitemap reference

### Google Search Console

- Google verification token: `a6ec85b552cbf948`
- Domain: `danni-flaire.vercel.app`
- Sitemap submitted: `/sitemap.xml`
- Indexability: All public pages are indexable; admin routes are noindexed

### GitHub Discoverability

- GitHub profile link: `https://github.com/danni-flaire`
- Links displayed in: Footer, Homepage contact section, About page, Contact page
- Verified URLs included in Person schema's `sameAs` property
- Repository URLs link back to portfolio

### Desired Google Search Results

- `Danni Flaire — Personal Website`
- `Danni Flaire — Projects`
- `Danni Flaire — Tools`
- `Danni Flaire — About`
- `Danni Flaire — GitHub`

Supported by clear page titles, distinctive meta descriptions, logical URL structures, internal linking, and structured data.

## SEO Features

- **SSR**: All pages render server-side for Google crawler access
- **Unique metadata**: Per-page titles, descriptions, Open Graph tags
- **Canonical URLs**: Unique canonical URL per page
- **JSON-LD**: Person, ProfilePage, ItemList, WebSite, BreadcrumbList schemas
- **Crawlable anchors**: All links are HTML anchors, not JavaScript-only
- **Proper HTTP status codes**: 200 for indexable pages, 404 for missing resources
- **Admin noindex/nofollow**: Admin routes protected from indexing

## Project Management

Each project supports:

- Title, slug, short description, detailed description
- Up to 12 optimized-for-web case-study images and product-demo videos
- Technologies (array), live URL, GitHub repository URL
- Status: In Progress / Completed / Archived
- Publication status: published / unpublished
- Featured status
- SEO title and description

## Tools Management

Each tool supports:

- Name, description, category
- Official website URL, documentation URL
- Manageable from admin dashboard

## Admin Dashboard

- **Projects**: Create, edit, delete, publish, unpublish, mark complete, add live/GitHub links, manage SEO
- **Writing**: Create and edit Blog or Essay posts, save drafts, schedule publication, and publish immediately
- **Tools**: Create, edit, delete, reorder
- **Profile**: Edit biography, professional title, GitHub, LinkedIn, Gmail, availability
- **SEO**: Homepage metadata, project metadata, canonical domain, Google/Bing verification

### Media storage (projects and hero)

Project case studies and the homepage hero accept image and video uploads through the admin dashboard. Assets are uploaded directly to a public Vercel Blob store, while their metadata and accessible descriptions are stored in PostgreSQL. Uploads require an admin session and are capped at 500 MB per file (hero: up to 6 assets). Hero videos are muted, inline, and looped; project demos remain user-controlled.

Create and connect a public store to the Vercel project with:

```bash
vercel blob create-store portfolio-project-media --access public --yes
```

The store connection supplies `BLOB_READ_WRITE_TOKEN` to Vercel. For local uploads, connect the Development environment and run `vercel env pull` so the token is available locally. Never commit the token. Apply the `20261219000000_add_hero_media` Prisma migration before enabling hero uploads on an existing database.

### Writing

The public writing feed separates Blog and Essay posts with filters and individual, server-rendered article pages. Admin posts can be saved as drafts, scheduled for a future time, or published immediately. Scheduled posts become public at their scheduled time; the public cache refreshes briefly after the boundary. Apply the `20261219120000_add_writing_posts` Prisma migration when upgrading an existing database.

### LLM discovery

`/llms.txt` provides a concise, crawlable portfolio index; `/llms-full.txt` provides published biography, project details, and links to writing. Project pages expose VideoObject structured data for uploaded demos. Hero and project media respect reduced-motion preferences.

## Development

### Local Setup

1. Use Node.js 20 or newer and install dependencies: `npm install`
2. Copy `.env.example` to `.env` and provide a PostgreSQL connection. Do not commit `.env`.
3. Apply migrations: `npm run db:migrate`
4. Create the first admin: `npm run admin:create`
5. Start Nuxt: `npm run dev`

### Database Seed

Run `node scripts/seed.js` to populate the database with initial content.

### Deployment

1. Configure Vercel with environment variables, including `BLOB_READ_WRITE_TOKEN` for media storage
2. Apply outstanding Prisma migrations to the production database
3. Run the production build: `npm run build`
4. Verify public routes, metadata, structured data, sitemap, and robots.txt
5. Deploy to Vercel

## Dual Themes

### Dark Mode (Vercel-inspired)

- Black page stock with high-contrast white text

### Light Mode (Editorial)

- Ivory paper backgrounds with charcoal type
- Spacious editorial layout

Both themes work throughout the entire website, including the admin dashboard.

## Final Deliverables

- Complete portfolio website with dual-theme support
- Functional admin dashboard with CRUD operations
- Individual project pages with server-rendered URLs
- Dedicated tools page with manageable content
- About and contact pages with structured data
- Working SEO infrastructure (sitemap, robots.txt, JSON-LD)
- Google Search Console setup instructions
- GitHub discoverability implementation
- Dynamic sitemap generation
- Vercel deployment configuration
- Technical documentation