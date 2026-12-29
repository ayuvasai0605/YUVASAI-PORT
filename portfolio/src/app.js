import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { initDatabase, query } from './db.js';
import { ensureAdminUser } from './auth.js';
import publicRoutes, { loadPublicSiteData } from './routes-public.js';
import adminRoutes from './routes-admin.js';
import { renderPortfolioHtml, renderNavHtml } from './render-public.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const indexTemplate = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Blocks cross-site state-changing requests (CSRF protection). */
function verifyOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next();
  try {
    if (new URL(origin).host !== req.headers.host) {
      return res.status(403).json({ error: 'Cross-site request blocked.' });
    }
  } catch (error) {
    return res.status(403).json({ error: 'Cross-site request blocked.' });
  }
  next();
}
app.use('/api', verifyOrigin);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "img-src 'self' data: blob: https:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "script-src 'self'",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  );
  next();
});

app.get('/sitemap.xml', async (req, res, next) => {
  try {
    const base = `${req.protocol}://${req.get('host')}`;
    const sections = await query('SELECT slug FROM sections WHERE visible ORDER BY sort, id');
    const posts = await query(
      "SELECT slug, updated_at FROM blog_posts WHERE published = true AND archived = false ORDER BY created_at DESC",
    );
    const urls = [
      `${base}/`,
      ...sections.rows.map((section) => `${base}/#${section.slug}`),
      ...posts.rows.map((post) => `${base}/blog/${encodeURIComponent(post.slug)}`),
    ];
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((url) => `  <url><loc>${url}</loc></url>`)
        .join('\n')}\n</urlset>`,
    );
  } catch (error) {
    next(error);
  }
});

app.use(express.json({ limit: '25mb' }));

app.get(['/admin', '/admin/'], (req, res) => {
  res.sendFile(path.join(root, 'public', 'admin', 'index.html'));
});

/** Public page for one blog article, with its own SEO metadata. */
app.get('/blog/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').slice(0, 120);
    const result = await query(
      'SELECT title, summary, cover_image, created_at FROM blog_posts WHERE slug = $1 AND published = true AND archived = false',
      [slug],
    );
    if (result.rowCount === 0) return next();
    const post = result.rows[0];
    const base = `${req.protocol}://${req.get('host')}`;
    const url = `${base}/blog/${encodeURIComponent(slug)}`;
    const title = `${post.title} | Avvari Yuva Sai`;
    const description = (post.summary || post.title || '').slice(0, 280);
    const image = post.cover_image && /^https?:\/\//i.test(post.cover_image)
      ? post.cover_image
      : `${base}${post.cover_image || '/assets/avatar.svg'}`;
    let html = indexTemplate
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeHtml(post.title)}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
      .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${escapeHtml(url)}$2`)
      .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${escapeHtml(image)}$2`)
      .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${escapeHtml(post.title)}$2`)
      .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
      .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${escapeHtml(url)}$2`)
      .replace(/<meta property="og:type" content="[^"]*"/, '<meta property="og:type" content="article"');
    res.set('Cache-Control', 'no-store');
    res.type('html').send(html);
  } catch (error) {
    next(error);
  }
});

app.get('/', async (req, res, next) => {
  try {
    const data = await loadPublicSiteData();
    const blogResult = await query(
      "SELECT id, title, slug, summary, body, cover_image, tags, published, archived, created_at, updated_at FROM blog_posts WHERE published = true AND archived = false ORDER BY created_at DESC",
    );
    const blogPosts = blogResult.rows;
    const rendered = renderPortfolioHtml({
      profile: data.profile,
      sections: data.sections,
      settings: data.settings,
      blogPosts,
    });
    const navHtml = renderNavHtml(data.sections);
    let html = indexTemplate;
    html = html.replace(
      '<ul id="navList" class="nav-list"></ul>',
      `<ul id="navList" class="nav-list">${navHtml}</ul>`,
    );
    html = html.replace(
      /<div id="sectionsRoot" class="sections-root">[\s\S]*?<\/div>\s*<\/main>/,
      `<div id="sectionsRoot" class="sections-root">\n      ${rendered}\n    </div>\n  </main>`,
    );
    html = html.replace('<span id="year"></span>', `<span id="year">${new Date().getFullYear()}</span>`);
    if (data.profile?.fullName) {
      html = html.replace('id="footerName">Avvari Yuva Sai', `id="footerName">${escapeHtml(data.profile.fullName)}`);
    }
    if (data.settings?.site_title) {
      html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(data.settings.site_title)}</title>`);
    }
    if (data.settings?.meta_description) {
      html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeHtml(data.settings.meta_description)}$2`);
    }
    res.set('Cache-Control', 'no-store');
    res.type('html').send(html);
  } catch (error) {
    next(error);
  }
});

app.use(express.static(path.join(root, 'public'), { maxAge: '1h', extensions: ['html'] }));

app.use('/api', publicRoutes);
app.use('/api/auth', adminRoutes.auth);
app.use('/api/admin', adminRoutes.admin);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.use((req, res) => {
  res.status(404).sendFile(path.join(root, 'public', '404.html'));
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'Server error' });
});

await initDatabase();
await ensureAdminUser();

export default app;
