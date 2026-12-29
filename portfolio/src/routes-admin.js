import express from 'express';
import { query, pool, DEFAULT_SETTINGS, SETTING_KEYS } from './db.js';
import {
  createSession,
  destroySession,
  hashPassword,
  requireAuth,
  readCookie,
  sessionCookie,
  clearCookie,
  verifyPassword,
  SESSION_COOKIE,
} from './auth.js';


/* ------------------------------------------------------------------ */
/* Login attempt limit (per IP, in memory)                             */
/* ------------------------------------------------------------------ */
const attempts = new Map();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

function loginLimiter(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const record = attempts.get(key);
  if (record && now - record.first < WINDOW_MS && record.count >= MAX_ATTEMPTS) {
    const wait = Math.ceil((WINDOW_MS - (now - record.first)) / 60000);
    return res
      .status(429)
      .json({ error: `Too many attempts. Try again in ${wait} minutes.` });
  }
  if (!record || now - record.first >= WINDOW_MS) {
    attempts.set(key, { count: 0, first: now });
  }
  next();
}

function noteAttempt(req, success) {
  const key = req.ip || 'unknown';
  if (success) return attempts.delete(key);
  const record = attempts.get(key);
  if (record) record.count += 1;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const ALLOWED_MIME = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const text = (value, max = 5000) =>
  typeof value === 'string' ? value.slice(0, max) : '';

const bool = (value, fallback = true) =>
  typeof value === 'boolean' ? value : fallback;

const intOrNull = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

const ENTRY_STATUSES = ['draft', 'published', 'archived'];
const PROFICIENCIES = ['', 'Beginner', 'Intermediate', 'Advanced'];

/** Checks that the file bytes match the claimed type. */
function matchesSignature(mime, buffer) {
  const head = buffer.subarray(0, 16);
  const ascii = head.toString('latin1');
  switch (mime) {
    case 'image/png':
      return head[0] === 0x89 && ascii.slice(1, 4) === 'PNG';
    case 'image/jpeg':
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case 'image/gif':
      return ascii.startsWith('GIF87a') || ascii.startsWith('GIF89a');
    case 'image/webp':
      return ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP';
    case 'application/pdf':
      return ascii.startsWith('%PDF-');
    case 'application/msword':
      return head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0;
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return ascii.startsWith('PK');
    default:
      return false;
  }
}

function parseEntryFields(body) {
  let status = body.status;
  if (status === undefined || status === null || status === '') status = 'published';
  if (!ENTRY_STATUSES.includes(status)) {
    return { error: 'Status must be draft, published or archived.' };
  }
  let proficiency = body.proficiency;
  if (proficiency === undefined || proficiency === null || proficiency === '') proficiency = null;
  if (proficiency !== null && !PROFICIENCIES.includes(proficiency)) {
    return { error: 'Proficiency must be Beginner, Intermediate or Advanced.' };
  }
  let featured = body.featured;
  if (featured === undefined || featured === null) featured = false;
  if (typeof featured !== 'boolean') return { error: 'Featured must be true or false.' };
  return { status, proficiency, featured };
}

function slugify(value) {
  const base = text(value, 60)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `section-${Date.now().toString(36)}`;
}

/* ------------------------------------------------------------------ */
/* Auth routes                                                         */
/* ------------------------------------------------------------------ */
const auth = express.Router();

auth.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const username = text(req.body?.username, 120).trim();
    const password = text(req.body?.password, 200);
    if (!username || !password) {
      return res.status(400).json({ error: 'Enter your username and password.' });
    }
    const result = await query(
      `SELECT id, username, password_hash, password_changed
         FROM admin_users WHERE lower(username) = lower($1)`,
      [username],
    );
    const user = result.rows[0];
    const ok = user ? verifyPassword(password, user.password_hash) : false;
    noteAttempt(req, ok);
    if (!ok) return res.status(401).json({ error: 'Wrong username or password.' });

    const { token, expires } = await createSession(user.id);
    res.setHeader('Set-Cookie', sessionCookie(token, expires));
    res.json({
      ok: true,
      user: { username: user.username, passwordChanged: user.password_changed },
    });
  } catch (error) {
    next(error);
  }
});

auth.post('/logout', async (req, res, next) => {
  try {
    await destroySession(readCookie(req, SESSION_COOKIE));
    res.setHeader('Set-Cookie', clearCookie());
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

auth.get('/me', requireAuth, (req, res) => {
  res.json({
    user: { username: req.user.username, passwordChanged: req.user.password_changed },
  });
});

auth.post('/password', requireAuth, async (req, res, next) => {
  try {
    const current = text(req.body?.currentPassword, 200);
    const next_ = text(req.body?.newPassword, 200);
    if (next_.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }
    const result = await query('SELECT password_hash FROM admin_users WHERE id = $1', [
      req.user.id,
    ]);
    if (!verifyPassword(current, result.rows[0].password_hash)) {
      return res.status(401).json({ error: 'Current password is wrong.' });
    }
    await query(
      `UPDATE admin_users
          SET password_hash = $1, password_changed = true, updated_at = now()
        WHERE id = $2`,
      [hashPassword(next_), req.user.id],
    );
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/* ------------------------------------------------------------------ */
/* Admin data routes                                                   */
/* ------------------------------------------------------------------ */
const admin = express.Router();
admin.use(requireAuth);

admin.get('/overview', async (req, res, next) => {
  try {
    const profile = await query('SELECT * FROM profile WHERE id = 1');
    const sections = await query('SELECT * FROM sections ORDER BY sort, id');
    const entries = await query('SELECT * FROM entries ORDER BY sort, id');
    const files = await query(
      'SELECT id, name, mime, size, created_at FROM files ORDER BY id DESC',
    );
    res.json({
      profile: profile.rows[0],
      sections: sections.rows,
      entries: entries.rows,
      files: files.rows,
      user: { username: req.user.username, passwordChanged: req.user.password_changed },
    });
  } catch (error) {
    next(error);
  }
});

/* ---------- Profile ---------- */
admin.put('/profile', async (req, res, next) => {
  try {
    const body = req.body || {};
    const result = await query(
      `UPDATE profile SET
         full_name = $1, role_title = $2, degree = $3, branch = $4, college = $5,
         graduation = $6, tagline = $7, about = $8, email = $9, phone = $10,
         location = $11, github_url = $12, linkedin_url = $13, leetcode_url = $14,
         avatar_file_id = $15, resume_file_id = $16, updated_at = now()
       WHERE id = 1
       RETURNING *`,
      [
        text(body.full_name, 120),
        text(body.role_title, 160),
        text(body.degree, 120),
        text(body.branch, 160),
        text(body.college, 160),
        text(body.graduation, 40),
        text(body.tagline, 200),
        text(body.about, 8000),
        text(body.email, 160),
        text(body.phone, 60),
        text(body.location, 160),
        text(body.github_url, 300),
        text(body.linkedin_url, 300),
        text(body.leetcode_url, 300),
        intOrNull(body.avatar_file_id),
        intOrNull(body.resume_file_id),
      ],
    );
    res.json({ ok: true, profile: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

/* ---------- Sections ---------- */
admin.post('/sections', async (req, res, next) => {
  try {
    const title = text(req.body?.title, 80).trim();
    if (!title) return res.status(400).json({ error: 'Section title is required.' });
    let slug = slugify(req.body?.slug || title);
    const exists = await query('SELECT 1 FROM sections WHERE slug = $1', [slug]);
    if (exists.rowCount > 0) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const max = await query('SELECT COALESCE(MAX(sort), 0) + 10 AS next FROM sections');
    const result = await query(
      `INSERT INTO sections (slug, title, subtitle, sort, visible, is_core)
       VALUES ($1, $2, $3, $4, true, false) RETURNING *`,
      [slug, title, text(req.body?.subtitle, 160), max.rows[0].next],
    );
    res.status(201).json({ ok: true, section: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

admin.put('/sections/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad section id.' });
    const body = req.body || {};
    const result = await query(
      `UPDATE sections SET
         title = COALESCE($1, title),
         subtitle = COALESCE($2, subtitle),
         visible = COALESCE($3, visible),
         sort = COALESCE($4, sort)
       WHERE id = $5 RETURNING *`,
      [
        body.title === undefined ? null : text(body.title, 80) || 'Untitled',
        body.subtitle === undefined ? null : text(body.subtitle, 160),
        body.visible === undefined ? null : bool(body.visible),
        body.sort === undefined ? null : Number(body.sort) || 0,
        id,
      ],
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Section not found.' });
    res.json({ ok: true, section: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

admin.delete('/sections/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad section id.' });
    const section = await query('SELECT is_core, slug FROM sections WHERE id = $1', [id]);
    if (section.rowCount === 0) return res.status(404).json({ error: 'Section not found.' });
    if (section.rows[0].is_core) {
      return res
        .status(400)
        .json({ error: 'This section is required. You can hide it instead.' });
    }
    await query('DELETE FROM sections WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/* ---------- Entries ---------- */
admin.post('/entries', async (req, res, next) => {
  try {
    const body = req.body || {};
    const sectionId = intOrNull(body.section_id);
    if (!sectionId) return res.status(400).json({ error: 'Choose a section.' });
    if (!text(body.title, 200).trim()) {
      return res.status(400).json({ error: 'A title is required.' });
    }
    const parsed = parseEntryFields(body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    const max = await query(
      'SELECT COALESCE(MAX(sort), 0) + 10 AS next FROM entries WHERE section_id = $1',
      [sectionId],
    );
    const requestedSort = body.sort === undefined || body.sort === '' || body.sort === null
      ? null
      : Number(body.sort);
    const sortValue = Number.isFinite(requestedSort) ? Math.trunc(requestedSort) : max.rows[0].next;
    const result = await query(
      `INSERT INTO entries
         (section_id, title, subtitle, description, period, link, tags, image_file_id, proficiency, status, featured, sort,
          problem, solution, architecture, results, improvements, github_url, live_url, dev_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) RETURNING *`,
      [
        sectionId,
        text(body.title, 200),
        text(body.subtitle, 200),
        text(body.description, 4000),
        text(body.period, 120),
        text(body.link, 500),
        text(body.tags, 500),
        intOrNull(body.image_file_id),
        parsed.proficiency,
        parsed.status,
        parsed.featured,
        sortValue,
        text(body.problem, 2000),
        text(body.solution, 2000),
        text(body.architecture, 2000),
        text(body.results, 2000),
        text(body.improvements, 2000),
        text(body.github_url, 500),
        text(body.live_url, 500),
        text(body.dev_status, 80),
      ],
    );
    res.status(201).json({ ok: true, entry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

admin.put('/entries/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad entry id.' });
    const body = req.body || {};
    const parsed = parseEntryFields(body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    const sets = [];
    const params = [];
    const push = (col, value) => {
      params.push(value);
      sets.push(col + ' = $' + params.length);
    };
    if (body.title !== undefined) push('title', text(body.title, 200) || 'Untitled');
    if (body.subtitle !== undefined) push('subtitle', text(body.subtitle, 200));
    if (body.description !== undefined) push('description', text(body.description, 4000));
    if (body.period !== undefined) push('period', text(body.period, 120));
    if (body.link !== undefined) push('link', text(body.link, 500));
    if (body.tags !== undefined) push('tags', text(body.tags, 500));
    if (body.image_file_id !== undefined) push('image_file_id', intOrNull(body.image_file_id));
    if (body.proficiency !== undefined) push('proficiency', parsed.proficiency);
    if (body.status !== undefined) push('status', parsed.status);
    if (body.featured !== undefined) push('featured', parsed.featured);
    if (body.problem !== undefined) push('problem', text(body.problem, 2000));
    if (body.solution !== undefined) push('solution', text(body.solution, 2000));
    if (body.architecture !== undefined) push('architecture', text(body.architecture, 2000));
    if (body.results !== undefined) push('results', text(body.results, 2000));
    if (body.improvements !== undefined) push('improvements', text(body.improvements, 2000));
    if (body.github_url !== undefined) push('github_url', text(body.github_url, 500));
    if (body.live_url !== undefined) push('live_url', text(body.live_url, 500));
    if (body.dev_status !== undefined) push('dev_status', text(body.dev_status, 80));
    if (body.sort !== undefined) push('sort', Number(body.sort) || 0);
    params.push(id);
    const setSql = sets.length ? sets.join(', ') + ', updated_at = now()' : 'updated_at = now()';
    const result = await query(
      'UPDATE entries SET ' + setSql + ' WHERE id = $' + params.length + ' RETURNING *',
      params,
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Entry not found.' });
    res.json({ ok: true, entry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

admin.delete('/entries/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad entry id.' });
    await query('DELETE FROM entries WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/* ---------- Files ---------- */
admin.post('/files', async (req, res, next) => {
  try {
    const { name, mime, data } = req.body || {};
    if (!data || typeof data !== 'string') {
      return res.status(400).json({ error: 'No file data received.' });
    }
    const cleanMime = text(mime, 120) || 'application/octet-stream';
    if (!ALLOWED_MIME.includes(cleanMime)) {
      return res.status(400).json({
        error: 'Allowed files: images (PNG, JPG, WEBP, GIF), PDF, DOC, DOCX.',
      });
    }
    const base64 = data.includes(',') ? data.split(',').pop() : data;
    const buffer = Buffer.from(base64, 'base64');
    if (buffer.length === 0) return res.status(400).json({ error: 'The file is empty.' });
    if (buffer.length > MAX_FILE_BYTES) {
      return res.status(400).json({ error: 'The file is larger than 12 MB.' });
    }
    if (!matchesSignature(cleanMime, buffer)) {
      return res.status(400).json({ error: 'The file content does not match its type.' });
    }
    const result = await query(
      'INSERT INTO files (name, mime, size, data) VALUES ($1, $2, $3, $4) RETURNING id, name, mime, size, created_at',
      [text(name, 200) || 'file', cleanMime, buffer.length, buffer],
    );
    const file = result.rows[0];
    res.status(201).json({ ok: true, file: { ...file, url: `/api/files/${file.id}` } });
  } catch (error) {
    next(error);
  }
});

admin.delete('/files/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad file id.' });
    await query('UPDATE profile SET avatar_file_id = NULL WHERE avatar_file_id = $1', [id]);
    await query('UPDATE profile SET resume_file_id = NULL WHERE resume_file_id = $1', [id]);
    await query('UPDATE entries SET image_file_id = NULL WHERE image_file_id = $1', [id]);
    await query('DELETE FROM files WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/* ---------- Blog posts ---------- */
admin.get('/blog-posts', async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM blog_posts ORDER BY created_at DESC, id DESC');
    res.json({ blogPosts: result.rows });
  } catch (error) {
    next(error);
  }
});

admin.post('/blog-posts', async (req, res, next) => {
  try {
    const body = req.body || {};
    const title = text(body.title, 200).trim();
    if (!title) return res.status(400).json({ error: 'A title is required.' });
    let slug = slugify(body.slug || title);
    const exists = await query('SELECT 1 FROM blog_posts WHERE slug = $1', [slug]);
    if (exists.rowCount > 0) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const result = await query(
      `INSERT INTO blog_posts (title, slug, summary, body, cover_image, tags, published, archived)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        title,
        slug,
        text(body.summary, 500),
        text(body.body, 10000),
        text(body.cover_image, 500),
        text(body.tags, 500),
        Boolean(body.published),
        Boolean(body.archived),
      ],
    );
    res.status(201).json({ ok: true, blogPost: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

admin.put('/blog-posts/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad blog post id.' });
    const body = req.body || {};
    const current = await query('SELECT * FROM blog_posts WHERE id = $1', [id]);
    if (current.rowCount === 0) return res.status(404).json({ error: 'Blog post not found.' });
    const existing = current.rows[0];

    const title = body.title === undefined ? existing.title : text(body.title, 200).trim() || 'Untitled';
    // Keep the current slug when only flags change (for example Publish or Archive).
    let slug = existing.slug;
    if (body.slug !== undefined) slug = slugify(body.slug || title);
    else if (body.title !== undefined) slug = slugify(title);
    if (slug !== existing.slug) {
      const clash = await query('SELECT 1 FROM blog_posts WHERE slug = $1 AND id != $2', [slug, id]);
      if (clash.rowCount > 0) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }

    const result = await query(
      `UPDATE blog_posts SET
         title = $1, slug = $2, summary = $3, body = $4, cover_image = $5, tags = $6,
         published = $7, archived = $8, updated_at = now()
       WHERE id = $9 RETURNING *`,
      [
        title,
        slug,
        body.summary === undefined ? existing.summary : text(body.summary, 500),
        body.body === undefined ? existing.body : text(body.body, 10000),
        body.cover_image === undefined ? existing.cover_image : text(body.cover_image, 500),
        body.tags === undefined ? existing.tags : text(body.tags, 500),
        body.published === undefined ? existing.published : Boolean(body.published),
        body.archived === undefined ? existing.archived : Boolean(body.archived),
        id,
      ],
    );
    res.json({ ok: true, blogPost: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

admin.delete('/blog-posts/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad blog post id.' });
    await query('DELETE FROM blog_posts WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/* ---------- Analytics summary ---------- */
admin.get('/analytics/summary', async (req, res, next) => {
  try {
    const totalResult = await query(
      `SELECT count(*)::int AS total,
              count(*) FILTER (WHERE created_at >= now() - interval '1 day')::int AS today,
              count(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS week
         FROM analytics_events`,
    );
    const daysResult = await query(
      `SELECT to_char(created_at::date, 'YYYY-MM-DD') AS day, count(*)::int AS count
         FROM analytics_events
        WHERE created_at >= now() - interval '6 days'
        GROUP BY 1 ORDER BY 1`,
    );
    const topResult = await query(
      `SELECT path, count(*)::int AS count
         FROM analytics_events
        GROUP BY path ORDER BY count DESC, path LIMIT 8`,
    );
    const byDay = new Map(daysResult.rows.map((row) => [row.day, row.count]));
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toISOString().slice(0, 10);
      days.push({ day: key, count: byDay.get(key) || 0 });
    }
    const totals = totalResult.rows[0] || { total: 0, today: 0, week: 0 };
    res.json({ totals, days, topPaths: topResult.rows });
  } catch (error) {
    next(error);
  }
});

admin.get('/messages', async (req, res, next) => {
  try {
    const result = await query(
      'SELECT id, name, email, subject, message, created_at, read FROM contact_messages ORDER BY id DESC',
    );
    res.json({ messages: result.rows });
  } catch (error) {
    next(error);
  }
});

admin.put('/messages/:id/read', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad message id.' });
    await query('UPDATE contact_messages SET read = true WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

admin.delete('/messages/:id', async (req, res, next) => {
  try {
    const id = intOrNull(req.params.id);
    if (!id) return res.status(400).json({ error: 'Bad message id.' });
    await query('DELETE FROM contact_messages WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/* ---------- Site settings (SEO and appearance) ---------- */
admin.get('/settings', async (req, res, next) => {
  try {
    const result = await query('SELECT key, value FROM settings');
    const settings = { ...DEFAULT_SETTINGS };
    for (const row of result.rows) {
      if (SETTING_KEYS.includes(row.key)) settings[row.key] = row.value;
    }
    res.json({ settings });
  } catch (error) {
    next(error);
  }
});

admin.put('/settings', async (req, res, next) => {
  try {
    const body = req.body || {};
    const values = {};
    if (body.site_title !== undefined) values.site_title = text(body.site_title, 120);
    if (body.meta_description !== undefined) {
      values.meta_description = text(body.meta_description, 300);
    }
    if (body.default_theme !== undefined) {
      values.default_theme = body.default_theme === 'dark' ? 'dark' : 'light';
    }
    for (const [key, value] of Object.entries(values)) {
      if (!SETTING_KEYS.includes(key)) continue;
      await query(
        `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [key, value],
      );
    }
    const result = await query('SELECT key, value FROM settings');
    const settings = { ...DEFAULT_SETTINGS };
    for (const row of result.rows) {
      if (SETTING_KEYS.includes(row.key)) settings[row.key] = row.value;
    }
    res.json({ ok: true, settings });
  } catch (error) {
    next(error);
  }
});

/* ---------- Backup and restore ---------- */
admin.get('/backup', async (req, res, next) => {
  try {
    const profile = await query('SELECT * FROM profile WHERE id = 1');
    const sections = await query('SELECT * FROM sections ORDER BY id');
    const entries = await query('SELECT * FROM entries ORDER BY id');
    const blogPosts = await query('SELECT * FROM blog_posts ORDER BY id');
    const files = await query('SELECT id, name, mime, size, data FROM files ORDER BY id');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    );
    res.json({
      version: 2,
      exported_at: new Date().toISOString(),
      profile: profile.rows[0],
      sections: sections.rows,
      entries: entries.rows,
      blogPosts: blogPosts.rows,
      files: files.rows.map((file) => ({ ...file, data: file.data.toString('base64') })),
    });
  } catch (error) {
    next(error);
  }
});

admin.post('/restore', async (req, res, next) => {
  const backup = req.body || {};
  if (!backup.sections || !backup.entries || !backup.profile) {
    return res.status(400).json({ error: 'This file is not a valid backup.' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM entries');
    await client.query('DELETE FROM sections');
    await client.query('DELETE FROM files');
    if (Array.isArray(backup.blogPosts)) await client.query('DELETE FROM blog_posts');

    for (const file of backup.files || []) {
      await client.query(
        'INSERT INTO files (id, name, mime, size, data) VALUES ($1, $2, $3, $4, $5)',
        [
          Number(file.id),
          text(file.name, 200),
          text(file.mime, 120) || 'application/octet-stream',
          Number(file.size) || 0,
          Buffer.from(String(file.data || ''), 'base64'),
        ],
      );
    }

    for (const section of backup.sections) {
      await client.query(
        `INSERT INTO sections (id, slug, title, subtitle, sort, visible, is_core)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          Number(section.id),
          slugify(section.slug || section.title),
          text(section.title, 80),
          text(section.subtitle, 160),
          Number(section.sort) || 0,
          Boolean(section.visible),
          Boolean(section.is_core),
        ],
      );
    }

    for (const entry of backup.entries) {
      await client.query(
        `INSERT INTO entries
           (id, section_id, title, subtitle, description, period, link, tags, image_file_id,
            proficiency, status, featured, sort, problem, solution, architecture, results, improvements,
            github_url, live_url, dev_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
        [
          Number(entry.id),
          Number(entry.section_id),
          text(entry.title, 200),
          text(entry.subtitle, 200),
          text(entry.description, 4000),
          text(entry.period, 120),
          text(entry.link, 500),
          text(entry.tags, 500),
          intOrNull(entry.image_file_id),
          PROFICIENCIES.includes(entry.proficiency) ? entry.proficiency : null,
          ENTRY_STATUSES.includes(entry.status) ? entry.status : 'published',
          Boolean(entry.featured),
          Number(entry.sort) || 0,
          text(entry.problem, 2000),
          text(entry.solution, 2000),
          text(entry.architecture, 2000),
          text(entry.results, 2000),
          text(entry.improvements, 2000),
          text(entry.github_url, 500),
          text(entry.live_url, 500),
          text(entry.dev_status, 80),
        ],
      );
    }

    for (const post of backup.blogPosts || []) {
      await client.query(
        `INSERT INTO blog_posts
           (id, title, slug, summary, body, cover_image, tags, published, archived, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, now()), COALESCE($11, now()))`,
        [
          Number(post.id),
          text(post.title, 200) || 'Untitled',
          slugify(post.slug || post.title),
          text(post.summary, 500),
          text(post.body, 10000),
          text(post.cover_image, 500),
          text(post.tags, 500),
          Boolean(post.published),
          Boolean(post.archived),
          post.created_at || null,
          post.updated_at || null,
        ],
      );
    }

    const profile = backup.profile;
    await client.query(
      `UPDATE profile SET
         full_name = $1, role_title = $2, degree = $3, branch = $4, college = $5,
         graduation = $6, tagline = $7, about = $8, email = $9, phone = $10,
         location = $11, github_url = $12, linkedin_url = $13, leetcode_url = $14,
         avatar_file_id = $15, resume_file_id = $16, updated_at = now()
       WHERE id = 1`,
      [
        text(profile.full_name, 120),
        text(profile.role_title, 160),
        text(profile.degree, 120),
        text(profile.branch, 160),
        text(profile.college, 160),
        text(profile.graduation, 40),
        text(profile.tagline, 200),
        text(profile.about, 8000),
        text(profile.email, 160),
        text(profile.phone, 60),
        text(profile.location, 160),
        text(profile.github_url, 300),
        text(profile.linkedin_url, 300),
        text(profile.leetcode_url, 300),
        intOrNull(profile.avatar_file_id),
        intOrNull(profile.resume_file_id),
      ],
    );

    await client.query(
      `SELECT setval('sections_id_seq', GREATEST((SELECT COALESCE(MAX(id), 1) FROM sections), 1))`,
    );
    await client.query(
      `SELECT setval('entries_id_seq', GREATEST((SELECT COALESCE(MAX(id), 1) FROM entries), 1))`,
    );
    await client.query(
      `SELECT setval('files_id_seq', GREATEST((SELECT COALESCE(MAX(id), 1) FROM files), 1))`,
    );
    await client.query(
      `SELECT setval('blog_posts_id_seq', GREATEST((SELECT COALESCE(MAX(id), 1) FROM blog_posts), 1))`,
    );
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

export default { auth, admin };
