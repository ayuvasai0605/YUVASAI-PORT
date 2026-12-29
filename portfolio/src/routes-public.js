import express from 'express';
import qrcode from 'qrcode-generator';
import { query, DEFAULT_SETTINGS, SETTING_KEYS } from './db.js';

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
  githubUrl: row.github_url || '',
  liveUrl: row.live_url || '',
  devStatus: row.dev_status || '',
  proficiency: row.proficiency || null,
  status: row.status || 'published',
  featured: Boolean(row.featured),
  problem: row.problem || '',
  solution: row.solution || '',
  architecture: row.architecture || '',
  results: row.results || '',
  improvements: row.improvements || '',
  sort: row.sort,
});

async function loadProfile() {
  const result = await query(
    `SELECT p.*,
            f1.name AS resume_name,
            f1.created_at AS resume_updated_at
       FROM profile p
  LEFT JOIN files f1 ON f1.id = p.resume_file_id
      WHERE p.id = 1`,
  );
  return result.rows[0] ? toProfile(result.rows[0]) : null;
}

async function entriesForSlug(slug) {
  const result = await query(
    `SELECT e.* FROM entries e
       JOIN sections s ON s.id = e.section_id
      WHERE s.slug = $1 AND s.visible = true AND e.status = 'published'
      ORDER BY e.sort, e.id`,
    [slug],
  );
  return result.rows.map(toEntry);
}

router.get('/health', async (req, res) => {
  try {
    await query('SELECT 1');
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

export async function loadPublicSiteData() {
  const profile = await loadProfile();
  const sectionsResult = await query('SELECT * FROM sections ORDER BY sort, id');
  const entriesResult = await query(
    "SELECT * FROM entries WHERE status = 'published' ORDER BY sort, id",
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

  const settingsResult = await query('SELECT key, value FROM settings');
  const settings = { ...DEFAULT_SETTINGS };
  for (const row of settingsResult.rows) {
    if (SETTING_KEYS.includes(row.key)) settings[row.key] = row.value;
  }

  return { profile, sections, settings };
}

/** Everything the public page shows. */
router.get('/site', async (req, res, next) => {
  try {
    const data = await loadPublicSiteData();
    res.set('Cache-Control', 'no-store');
    res.json({ profile: data.profile, sections: data.sections, settings: data.settings });
  } catch (error) {
    next(error);
  }
});

/** Public read aliases described in the PRD. */
router.get('/profile', async (req, res, next) => {
  try {
    res.json({ profile: await loadProfile() });
  } catch (error) {
    next(error);
  }
});

router.get('/projects', async (req, res, next) => {
  try {
    res.json({ projects: await entriesForSlug('projects') });
  } catch (error) {
    next(error);
  }
});

router.get('/skills', async (req, res, next) => {
  try {
    res.json({ skills: await entriesForSlug('skills') });
  } catch (error) {
    next(error);
  }
});

router.get('/certifications', async (req, res, next) => {
  try {
    res.json({ certifications: await entriesForSlug('certifications') });
  } catch (error) {
    next(error);
  }
});

/** Stores a contact enquiry and sends an optional email notification. */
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
      'INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)',
      [name, email, subject, message],
    );

    // Optional email notification. Configure RESEND_API_KEY and CONTACT_TO.
    if (process.env.RESEND_API_KEY) {
      try {
        let to = process.env.CONTACT_TO || '';
        if (!to) {
          const profile = await query('SELECT email FROM profile WHERE id = 1');
          to = profile.rows[0]?.email || '';
        }
        if (to) {
          const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
              to: [to],
              reply_to: email,
              subject: `Portfolio contact: ${subject || 'New message from ' + name}`,
              text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || '(none)'}\n\n${message}`,
            }),
            signal: AbortSignal.timeout(8000),
          });
          if (!response.ok) {
            console.error('Contact email failed:', response.status, await response.text());
          }
        }
      } catch (emailError) {
        console.error('Contact email error:', emailError.message);
      }
    }

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

/** Get published, non-archived blog posts for public pages. */
router.get('/blog-posts', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id, title, slug, summary, body, cover_image, tags, published, archived, created_at, updated_at
         FROM blog_posts
        WHERE published = true AND archived = false
        ORDER BY created_at DESC`,
    );
    res.set('Cache-Control', 'no-store');
    res.json({ blogPosts: result.rows });
  } catch (error) {
    next(error);
  }
});

/** GitHub public repositories integration (cached in memory for 10 minutes). */
const githubCache = { data: null, fetchedAt: 0 };
const GITHUB_TTL = 10 * 60 * 1000;

router.get('/github', async (req, res, next) => {
  try {
    const username = process.env.GITHUB_USERNAME || 'ayuvasai0605';
    const now = Date.now();
    if (githubCache.data && now - githubCache.fetchedAt < GITHUB_TTL) {
      return res.json(githubCache.data);
    }

    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'yuva-sai-portfolio' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

    const [profileResponse, reposResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        signal: AbortSignal.timeout(8000),
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`,
        { headers, signal: AbortSignal.timeout(8000) },
      ),
    ]);
    if (!reposResponse.ok) {
      return res
        .status(reposResponse.status)
        .json({ error: 'GitHub API unavailable', fallback: `https://github.com/${username}` });
    }
    const repos = await reposResponse.json();
    const user = profileResponse.ok ? await profileResponse.json() : null;
    const data = {
      username,
      profileUrl: `https://github.com/${username}`,
      profile: user
        ? {
            login: user.login || username,
            name: user.name || '',
            bio: user.bio || '',
            avatarUrl: user.avatar_url || '',
            htmlUrl: user.html_url || `https://github.com/${username}`,
            publicRepos: user.public_repos || 0,
            followers: user.followers || 0,
            following: user.following || 0,
          }
        : null,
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
    res.status(502).json({ error: 'GitHub API unavailable', fallback: 'https://github.com/ayuvasai0605' });
  }
});

/** Lightweight, privacy-friendly page view counter (no IP or user id stored). */
router.post('/track', async (req, res, next) => {
  try {
    const viewPath = clean(req.body?.path, 300) || '/';
    if (!viewPath.startsWith('/') || viewPath.startsWith('/admin') || viewPath.startsWith('/api')) {
      return res.status(204).end();
    }
    const referrer = clean(req.body?.referrer, 300);
    await query('INSERT INTO analytics_events (path, referrer) VALUES ($1, $2)', [viewPath, referrer]);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

/** Real SVG QR code for the portfolio link. */
router.get('/qr', (req, res) => {
  const fallback = `${req.protocol}://${req.get('host')}/`;
  const url = clean(req.query.url, 500) || fallback;
  if (!/^https?:\/\//i.test(url)) return res.status(400).json({ error: 'A valid URL is required.' });
  try {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true }));
  } catch (error) {
    res.status(500).json({ error: 'Could not create QR code.' });
  }
});

/** AI portfolio assistant: answers from published portfolio content only. */
const assistantAttempts = new Map();
const ASSISTANT_MAX = 20;
const ASSISTANT_WINDOW = 60 * 60 * 1000;

function assistantLimiter(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const record = assistantAttempts.get(key);
  if (record && now - record.first < ASSISTANT_WINDOW && record.count >= ASSISTANT_MAX) {
    return res.status(429).json({ error: 'Too many questions. Please try again later.' });
  }
  if (!record || now - record.first >= ASSISTANT_WINDOW) {
    assistantAttempts.set(key, { count: 0, first: now });
  }
  next();
}

async function buildAssistantContext() {
  const profile = await loadProfile();
  const sectionsResult = await query('SELECT * FROM sections WHERE visible = true ORDER BY sort, id');
  const entriesResult = await query(
    "SELECT e.*, s.slug AS section_slug, s.title AS section_title FROM entries e JOIN sections s ON s.id = e.section_id WHERE s.visible = true AND e.status = 'published' ORDER BY s.sort, e.sort, e.id",
  );
  const postsResult = await query(
    "SELECT title, slug, summary, body, tags FROM blog_posts WHERE published = true AND archived = false ORDER BY created_at DESC",
  );

  const lines = [];
  if (profile) {
    lines.push('PROFILE');
    lines.push(`Name: ${profile.fullName}`);
    if (profile.roleTitle) lines.push(`Role: ${profile.roleTitle}`);
    if (profile.degree || profile.branch) lines.push(`Degree: ${[profile.degree, profile.branch].filter(Boolean).join(' - ')}`);
    if (profile.college) lines.push(`College: ${profile.college}`);
    if (profile.graduation) lines.push(`Graduation: ${profile.graduation}`);
    if (profile.tagline) lines.push(`Tagline: ${profile.tagline}`);
    if (profile.about) lines.push(`About: ${profile.about}`);
    if (profile.email) lines.push(`Email: ${profile.email}`);
    if (profile.phone) lines.push(`Phone: ${profile.phone}`);
    if (profile.location) lines.push(`Location: ${profile.location}`);
    if (profile.githubUrl) lines.push(`GitHub: ${profile.githubUrl}`);
    if (profile.linkedinUrl) lines.push(`LinkedIn: ${profile.linkedinUrl}`);
    if (profile.leetcodeUrl) lines.push(`LeetCode: ${profile.leetcodeUrl}`);
  }

  const bySection = new Map();
  for (const row of entriesResult.rows) {
    if (!bySection.has(row.section_slug)) bySection.set(row.section_slug, []);
    bySection.get(row.section_slug).push(row);
  }

  for (const section of sectionsResult.rows) {
    const entries = bySection.get(section.slug) || [];
    if (!entries.length && section.slug !== 'home') continue;
    lines.push('');
    lines.push(`SECTION: ${section.title}${section.subtitle ? ' - ' + section.subtitle : ''}`);
    for (const entry of entries) {
      const parts = [entry.title];
      if (entry.subtitle) parts.push(entry.subtitle);
      if (entry.period) parts.push(entry.period);
      lines.push('- ' + parts.join(' | '));
      if (entry.description) lines.push('  ' + entry.description);
      if (entry.tags) lines.push('  Tags: ' + entry.tags);
      if (entry.proficiency) lines.push('  Proficiency: ' + entry.proficiency);
      if (entry.problem) lines.push('  Problem: ' + entry.problem);
      if (entry.solution) lines.push('  Solution: ' + entry.solution);
      if (entry.architecture) lines.push('  Architecture: ' + entry.architecture);
      if (entry.results) lines.push('  Results: ' + entry.results);
      if (entry.improvements) lines.push('  Future: ' + entry.improvements);
      if (entry.link) lines.push('  Link: ' + entry.link);
    }
  }

  if (postsResult.rows.length) {
    lines.push('');
    lines.push('BLOG POSTS');
    for (const post of postsResult.rows) {
      lines.push(`- ${post.title}`);
      if (post.summary) lines.push('  ' + post.summary);
      if (post.body) lines.push('  ' + String(post.body).slice(0, 800));
      if (post.tags) lines.push('  Tags: ' + post.tags);
    }
  }

  return lines.join('\n').slice(0, 18000);
}

function localAnswer(question, context) {
  const q = String(question || '').toLowerCase();
  const sentences = context.split(/\n/).filter(Boolean);
  const scored = sentences.map((line) => {
    const words = q.split(/\W+/).filter((w) => w.length > 2);
    let score = 0;
    for (const word of words) if (line.toLowerCase().includes(word)) score += 1;
    return { line, score };
  });
  const top = scored.filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 6);
  if (!top.length) {
    return 'I do not have a specific answer for that. Try asking about my skills, projects, education, GitHub, blog posts, resume, or contact details.';
  }
  return top.map((item) => item.line.trim()).join('\n');
}

router.post('/assistant', assistantLimiter, async (req, res, next) => {
  try {
    const question = clean(req.body?.question, 500);
    if (!question) return res.status(400).json({ error: 'Ask a question.' });
    const context = await buildAssistantContext();
    const record = assistantAttempts.get(req.ip || 'unknown');
    if (record) record.count += 1;

    const apiKey = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
    if (apiKey) {
      const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
      try {
        const response = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: 300,
            messages: [
              {
                role: 'system',
                content:
                  'You are an assistant for Avvari Yuva Sai\'s portfolio website. Answer only using the provided portfolio information. If the answer is not in the information, say you do not know. Keep answers short and helpful. Never invent facts.',
              },
              { role: 'user', content: `Portfolio information:\n${context}\n\nQuestion: ${question}` },
            ],
          }),
          signal: AbortSignal.timeout(15000),
        });
        if (response.ok) {
          const data = await response.json();
          const answer = data?.choices?.[0]?.message?.content?.trim();
          if (answer) return res.json({ answer, source: 'ai' });
        }
      } catch (error) {
        console.error('Assistant API error:', error.message);
      }
    }

    return res.json({ answer: localAnswer(question, context), source: 'local' });
  } catch (error) {
    next(error);
  }
});

/** Serves images, certificates and the resume from the database. */
router.get('/files/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).end();
    const result = await query('SELECT name, mime, data FROM files WHERE id = $1', [id]);
    if (result.rowCount === 0) return res.status(404).end();
    const file = result.rows[0];
    res.setHeader('Content-Type', file.mime);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    // Uploaded files can never run scripts when opened directly.
    res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'");
    res.setHeader(
      'Content-Disposition',
      `${req.query.dl ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
    );
    res.end(file.data);
  } catch (error) {
    next(error);
  }
});

export default router;
