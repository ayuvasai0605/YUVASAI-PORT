# Avvari Yuva Sai - Portfolio + Admin Dashboard

A premium dark portfolio website with a private admin dashboard.
All portfolio data lives in a Postgres database, so it survives refreshes,
logouts and redeploys. Only the owner can change content.

## What is included

- Public portfolio: Home, About Me, Skills, Technologies, Projects, GitHub,
  Blog, Education, Certifications, Experience, Achievements, Resume, Contact.
- Private dashboard at `/admin`: create, edit and delete content, upload images,
  certificates and the resume, change the avatar and contact details, add or
  remove sections, download and restore a full backup.
- Data persistence in a free Postgres database (Neon free plan works).
- Uploaded files are stored inside the database as well, so a backup contains
  everything.
- Only confirmed owner details are pre-filled. Every other section is empty and
  waits for you to add content from the dashboard.

## Extra features

- **Installable app (PWA)**: `public/manifest.webmanifest` and `public/sw.js`
  let visitors install the site. The service worker caches only public static
  files and never `/api` or `/admin` data. Run `npm run icons` to rebuild the
  PNG icons in `public/assets/`.
- **Blog article pages**: each published post has its own URL (`/blog/<slug>`)
  with its own title, description and social preview tags. These URLs are also
  listed in `/sitemap.xml`.
- **Custom 404 page**: unknown URLs return `public/404.html` with a 404 status.
- **Request origin check**: `POST` requests to `/api` from another site are
  rejected (CSRF protection).
- **AI portfolio assistant**: a floating chat widget answers from published
  portfolio content. Uses `OPENAI_API_KEY` when set, otherwise a built-in
  local answer engine.

## New content rules

- Entries have a **status**: `draft`, `published` or `archived`.
  Only `published` entries appear on the public site; drafts and archived
  entries stay hidden until you publish them.
- Entries have an optional **proficiency** (`Beginner`, `Intermediate`,
  `Advanced`) and a **featured** flag for projects.
- Blog posts can be **published**, **unpublished** or **archived**. Archived
  posts do not appear on the public blog.
- The Projects section has a search box and a category filter (categories
  come from each project's subtitle).
- Skills and technologies show the proficiency badge when one is set.

## 1. Local start

```bash
cd "C:\Users\MY PC\portfolio-website"
npm install
```

Create the file `.env` (copy `.env.example`) and set:

```
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-strong-password
SESSION_SECRET=any-long-random-text
PORT=3000
# Optional AI assistant (OpenAI-compatible). Leave empty for the built-in engine.
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

Start the site:

```bash
npm start
```

- Portfolio: http://localhost:3000
- Dashboard: http://localhost:3000/admin

Tables and the default data are created automatically on the first start.

## 2. Free database

1. Create a free account at https://neon.tech
2. Create a project, open **Connection Details**, copy the connection string.
3. Paste it into `DATABASE_URL` in `.env`.

## 3. Publish (free hosting)

Any Node.js host works because the app is one Express server.
A host with a free plan: Render (https://render.com) or Railway.

- Build command: `npm install`
- Start command: `npm start`
- Add the same environment variables in the host dashboard
  (`DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET`,
  and `NODE_ENV=production` to mark the session cookie as secure).

The site also runs on Vercel with a small change: export the Express app instead
of calling `listen()`. Ask if you need that version.

Data is not lost when you redeploy, because it lives in Postgres, not in the
server filesystem.

## 4. Security notes

- Passwords are hashed with scrypt. Plain passwords are never stored.
- Admin sessions use an HttpOnly cookie that can be revoked on sign out.
- Every `/api/admin/*` route requires a valid session.
- Login attempts are limited to 8 per 10 minutes per IP.
- Nothing secret is sent to the browser: the dashboard only receives data.
- Change the first-run password in **Settings** after your first sign in.
- Keep `.env` private. It is already in `.gitignore`.

## 5. Backups

Dashboard -> **Files & backup**:

- *Download backup* saves one JSON file with profile, sections, entries and files.
- *Restore from backup* replaces current data with that file.

Download a backup before large edits.

## 6. Project structure

```
server.js            start file (loads .env, starts the server)
src/app.js           Express setup, security headers, sitemap
src/db.js            database tables and first-run data
src/auth.js          password hashing, sessions, route protection
src/routes-public.js public API (/api/site, /api/files/:id)
src/routes-admin.js  login and admin API
public/              public portfolio (HTML, CSS, JS)
public/admin/        admin dashboard page
```

## 7. How to use the dashboard

1. Open `/admin` and sign in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
2. **Profile**: name, headline, education details, about text, links, avatar, resume.
3. **Content**: pick a section, then use *Add entry* to create items.
4. **Sections**: rename, hide, reorder (order number), or add a new section.
   Required sections (Home, About, Education, Resume, Contact) cannot be deleted,
   but you can hide them.
5. **Files & backup**: manage uploads and backups.
6. **Settings**: change the password and sign out.

Changes appear on the public site right after you save.
