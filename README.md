# Personal website (client)

Next.js 16 + MUI 7 portfolio site, statically exported and hosted on Netlify. Content comes from
the companion NestJS API, and the site owner edits it at `/edit` after signing in at `/login`.

## Pages

| Route       | Description                                                    |
| ----------- | -------------------------------------------------------------- |
| `/`         | Hero, skills, featured projects (first three) and contact CTA  |
| `/projects` | All projects                                                   |
| `/about`    | About me                                                       |
| `/contacts` | Email / LinkedIn / GitHub                                      |
| `/login`    | Owner sign-in (not indexed)                                    |
| `/edit`     | Content editor with unsaved-change tracking (not indexed)     |

## Getting started

```bash
npm install
cp .env.example .env   # point NEXT_PUBLIC_SERVER_URL at the API
npm run dev
```

## Scripts

| Command         | Description                                 |
| --------------- | ------------------------------------------- |
| `npm run dev`   | Start the dev server on http://localhost:3000 |
| `npm run build` | Static export to `out/`                     |
| `npm run lint`  | Lint                                        |

## Project layout

```
app/
  _common/    shared UI (cards, section headers, loading/error states)
  _hooks/     usePortfolio: cached content fetch shared across pages
  _layouts/   SiteLayout: header, mobile drawer, footer
  _lib/       API client, site config, image compression
  _types/     content types
  edit/       content editor
```

Uploaded images are downscaled and re-encoded in the browser (WebP) before being saved, which
keeps the content document small.
