import express from 'express';
import { query } from './db.js';

const contactAttempts = new Map();
const CONTACT_MAX = 5;
const CONTACT_WINDOW = 10 * 60 * 1000;

function contactLimiter(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const record = contactAttempts.get(key);
  if (record && now - record.first < CONTACT_WINDOW && record.count >= CONTACT_MAX) {
    return res.status(429).json({ error: 'Too many messages. Please try again later.' });
  }
  if (!record || now - record.first >= CONTACT_WINDOW) {
    contactAttempts.set(key, { count: 0, first: now });
  }
  next();
}

const clean = (value, max = 2000) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const router = express.Router();

const fileUrl = (id) => (id ? `/api/files/${id}` : null);

const toProfile = (row) => ({
  fullName: row.full_name,
  roleTitle: row.role_title,
  degree: row.degree,
  branch: row.branch,
  college: row.college,
  graduation: row.graduation,
  tagline: row.tagline,
  about: row.about,
  email: row.email,
  phone: row.phone,
  location: row.location,
  githubUrl: row.github_url,
  linkedinUrl: row.linkedin_url,
  leetcodeUrl: row.leetcode_url,
  avatarUrl: fileUrl(row.avatar_file_id),
  resumeUrl: fileUrl(row.resume_file_id),
  resumeName: row.resume_name || '',
  resumeUpdatedAt: row.resume_updated_at || null,
  updatedAt: row.updated_at,
});

const toEntry = (row) => ({
  id: row.id,
  sectionId: row.section_id,
  title: row.title,
  subtitle: row.subtitle,
  description: row.description,
  period: row.period,
  link: row.link,
  tags: row.tags
    ? row.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
    : [],
  imageUrl: fileUrl(row.image_file_id),
  imageFileId: row.image_file_id,
  proficiency: row.proficiency || null,
  status: row.status || 'published',
  featured: Boolean(row.featured),
  sort: row.sort,
});

router.get('/health', async (req, res) => {
  try {
    await query('SELECT 1');
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

/** Everything the public page shows. */
router.get('/site', async (req, res, next) => {
  try {
    const profileResult = await query(
      `SELECT p.*,
              f1.name AS resume_name,
              f1.created_at AS resume_updated_at
         FROM profile p
    LEFT JOIN files f1 ON f1.id = p.resume_file_id
        WHERE p.id = 1`,
    );
    const sectionsResult = await query('SELECT * FROM sections ORDER BY sort, id');
    const entriesResult = await query(
      'SELECT * FROM entries WHERE status = \'published\' ORDER BY sort, id',
    );

    const entriesBySection = new Map();
    for (const entry of entriesResult.rows) {
      if (!entriesBySection.has(entry.section_id)) entriesBySection.set(entry.section_id, []);
      entriesBySection.get(entry.section_id).push(toEntry(entry));
    }

    const sections = sectionsResult.rows
      .filter((section) => section.visible)
      .map((section) => ({
        id: section.id,
        slug: section.slug,
        title: section.title,
        subtitle: section.subtitle,
        isCore: section.is_core,
        entries: entriesBySection.get(section.id) || [],
      }));

    res.set('Cache-Control', 'no-store');
    res.json({
      profile: profileResult.rows[0] ? toProfile(profileResult.rows[0]) : null,
      sections,
    });
  } catch (error) {
    next(error);
  }
});

/** Serves images, certificates and the resume from the database. */
router.post('/contact', contactLimiter, async (req, res, next) => {
  try {
    const name = clean(req.body?.name, 120);
    const email = clean(req.body?.email, 160);
    const subject = clean(req.body?.subject, 200);
    const message = clean(req.body?.message, 4000);
    if (!name) return res.status(400).json({ error: 'Name is required.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email is required.' });
    }
    if (!message || message.length < 5) {
      return res.status(400).json({ error: 'Message is too short.' });
    }
    const record = contactAttempts.get(req.ip || 'unknown');
    if (record) record.count += 1;
    await query(
      `INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)`,
      [name, email, subject, message],
    );
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/** GitHub public repositories integration (cached in memory for 10 minutes). */
const githubCache = { data: null, fetchedAt: 0 };
const GITHUB_TTL = 10 * 60 * 1000;

/** Get published blog posts for public pages. */
router.get('/blog-posts', async (req, res, next) => {
  try {
    const result = await query(
      'SELECT id, title, slug, summary, cover_image, tags, published, archived, created_at FROM blog_posts WHERE published = true AND archived = false ORDER BY created_at DESC'
    );
    res.json({ blogPosts: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/github', async (req, res, next) => {
  try {
    const username = process.env.GITHUB_USERNAME || 'ayuvasai0605';
    const now = Date.now();
    if (githubCache.data && now - githubCache.fetchedAt < GITHUB_TTL) {
      return res.json(githubCache.data);
    }

    const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'yuva-sai-portfolio' };
    if (process.env.GITHUB_TOKEN) headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;

    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`, { headers });
    if (!response.ok) {
      return res.status(response.status).json({ error: 'GitHub API unavailable', fallback: `https://github.com/${username}` });
    }
    const repos = await response.json();
    const data = {
      username,
      profileUrl: `https://github.com/${username}`,
      repos: repos
        .filter((repo) => !repo.fork)
        .map((repo) => ({
          name: repo.name,
          description: repo.description || '',
          language: repo.language || '',
          url: repo.html_url,
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          updatedAt: repo.updated_at,
          topics: repo.topics || [],
        })),
    };
    githubCache.data = data;
    githubCache.fetchedAt = now;
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.get('/files/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).end();
    const result = await query('SELECT name, mime, data FROM files WHERE id = $1', [id]);
    if (result.rowCount === 0) return res.status(404).end();
    const file = result.rows[0];
    res.setHeader('Content-Type', file.mime);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader(
      'Content-Disposition',
      `${req.query.dl ? 'attachment' : 'inline'}; filename="${encodeURIComponent(file.name)}"`,
    );
    res.end(file.data);
  } catch (error) {
    next(error);
  }
});

export default router;
