import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { initDatabase, query } from './db.js';
import { ensureAdminUser } from './auth.js';
import publicRoutes from './routes-public.js';
import adminRoutes from './routes-admin.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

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
      "img-src 'self' data: blob:",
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
    const urls = [
      `${base}/`,
      ...sections.rows.map((section) => `${base}/#${section.slug}`),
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

app.use(express.static(path.join(root, 'public'), { maxAge: '1h', extensions: ['html'] }));

app.use('/api', publicRoutes);
app.use('/api/auth', adminRoutes.auth);
app.use('/api/admin', adminRoutes.admin);
app.use('/api/admin', adminRoutes.blog);
app.use('/api/analytics', adminRoutes.analytics);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'Server error' });
});

await initDatabase();
await ensureAdminUser();

export default app;
