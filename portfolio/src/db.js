import pg from 'pg';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL || '';
const isLocal = /@(localhost|127\.0\.0\.1)/.test(connectionString);

export const pool = new Pool({
  connectionString,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
  max: 5,
});

export function query(text, params) {
  return pool.query(text, params);
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS profile (
  id integer PRIMARY KEY DEFAULT 1,
  full_name text NOT NULL DEFAULT '',
  role_title text NOT NULL DEFAULT '',
  degree text NOT NULL DEFAULT '',
  branch text NOT NULL DEFAULT '',
  college text NOT NULL DEFAULT '',
  graduation text NOT NULL DEFAULT '',
  tagline text NOT NULL DEFAULT '',
  about text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  github_url text NOT NULL DEFAULT '',
  linkedin_url text NOT NULL DEFAULT '',
  leetcode_url text NOT NULL DEFAULT '',
  avatar_file_id integer,
  resume_file_id integer,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profile_single_row CHECK (id = 1)
);

CREATE TABLE IF NOT EXISTS sections (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  sort integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  is_core boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS entries (
  id serial PRIMARY KEY,
  section_id integer NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  subtitle text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  period text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  tags text NOT NULL DEFAULT '',
  image_file_id integer,
  proficiency text,
  status text NOT NULL DEFAULT 'published',
  featured boolean NOT NULL DEFAULT false,
  problem text NOT NULL DEFAULT '',
  solution text NOT NULL DEFAULT '',
  architecture text NOT NULL DEFAULT '',
  results text NOT NULL DEFAULT '',
  improvements text NOT NULL DEFAULT '',
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS files (
  id serial PRIMARY KEY,
  name text NOT NULL,
  mime text NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id serial PRIMARY KEY,
  username text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  password_changed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS entries_section_idx ON entries (section_id, sort);

CREATE TABLE IF NOT EXISTS contact_messages (
  id serial PRIMARY KEY,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  read boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id serial PRIMARY KEY,
  title text NOT NULL DEFAULT '',
  slug text NOT NULL UNIQUE,
  summary text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  cover_image text NOT NULL DEFAULT '',
  tags text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id bigserial PRIMARY KEY,
  path text NOT NULL DEFAULT '/',
  referrer text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS analytics_events_created_idx ON analytics_events (created_at);

CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
`;

export const DEFAULT_SETTINGS = {
  site_title: '',
  meta_description: '',
  default_theme: 'light',
};

export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS);

const DEFAULT_SECTIONS = [
  ['home', 'Home', 'Introduction', 10, true, true],
  ['about', 'About Me', 'Who I am', 20, true, true],
  ['skills', 'Skills', 'What I can do', 30, true, false],
  ['technologies', 'Technologies', 'Tools I work with', 40, true, false],
  ['projects', 'Projects', 'Things I have built', 50, true, false],
  ['github', 'GitHub', 'Open source repositories', 55, true, false],
  ['blog', 'Blog', 'Technical articles and posts', 56, true, false],
  ['education', 'Education', 'Academic background', 60, true, true],
  ['certifications', 'Certifications', 'Courses and credentials', 70, true, false],
  ['experience', 'Experience', 'Work and internships', 80, true, false],
  ['achievements', 'Achievements', 'Awards and milestones', 90, true, false],
  ['resume', 'Resume', 'My latest resume', 100, true, true],
  ['contact', 'Contact', 'Get in touch', 110, true, true],
];

/** Creates the tables and inserts the confirmed owner details once. */
export async function initDatabase() {
  await query(SCHEMA);
  await query(`ALTER TABLE profile ADD COLUMN IF NOT EXISTS leetcode_url text NOT NULL DEFAULT ''`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS proficiency text`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published'`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS problem text NOT NULL DEFAULT ''`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS solution text NOT NULL DEFAULT ''`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS architecture text NOT NULL DEFAULT ''`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS results text NOT NULL DEFAULT ''`);
  await query(`ALTER TABLE entries ADD COLUMN IF NOT EXISTS improvements text NOT NULL DEFAULT ''`);
  await query(`ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS archived boolean NOT NULL DEFAULT false`);

  for (const key of SETTING_KEYS) {
    await query(
      'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
      [key, DEFAULT_SETTINGS[key]],
    );
  }

  const profile = await query('SELECT id FROM profile WHERE id = 1');
  if (profile.rowCount === 0) {
    await query(
      `INSERT INTO profile (id, full_name, role_title, degree, branch, college, graduation, github_url, linkedin_url, leetcode_url, email, tagline)
       VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        'Avvari Yuva Sai',
        'Cybersecurity Student | Java Developer | Aspiring Security Professional',
        'B.Tech',
        'Computer Science and Engineering - Cyber Security',
        'RGMCET, Nandyal',
        '2028',
        'https://github.com/ayuvasai0605',
        'https://www.linkedin.com/in/avvari-yuvasai-91b011327/',
        'https://leetcode.com/u/a6Fx6oPL27/',
        'ayuvasai0605@gmail.com',
        '',
      ],
    );
  } else {
    // One-time fill of the new identity fields if they are still empty.
    await query(
      `UPDATE profile SET
         role_title = CASE WHEN role_title = '' OR role_title = 'B.Tech CSE (Cyber Security) Student' THEN $1 ELSE role_title END,
         linkedin_url = CASE WHEN linkedin_url = '' THEN $2 ELSE linkedin_url END,
         leetcode_url = CASE WHEN leetcode_url = '' THEN $3 ELSE leetcode_url END,
         email = CASE WHEN email = '' THEN $4 ELSE email END,
         github_url = CASE WHEN github_url = '' THEN $5 ELSE github_url END
       WHERE id = 1`,
      [
        'Cybersecurity Student | Java Developer | Aspiring Security Professional',
        'https://www.linkedin.com/in/avvari-yuvasai-91b011327/',
        'https://leetcode.com/u/a6Fx6oPL27/',
        'ayuvasai0605@gmail.com',
        'https://github.com/ayuvasai0605',
      ],
    );
  }

  for (const [slug, title, subtitle, sort, visible, isCore] of DEFAULT_SECTIONS) {
    const exists = await query('SELECT 1 FROM sections WHERE slug = $1', [slug]);
    if (!exists.rows.length) {
      await query(
        `INSERT INTO sections (slug, title, subtitle, sort, visible, is_core)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [slug, title, subtitle, sort, visible, isCore],
      );
    }
  }

  const skills = await query(
    `SELECT count(*)::int AS count FROM entries e
     JOIN sections s ON s.id = e.section_id WHERE s.slug = 'skills'`,
  );
  if (skills.rows[0].count === 0) {
    const skillRows = [
      ['Java', 'Programming'],
      ['Python', 'Programming'],
      ['JavaScript', 'Programming'],
      ['HTML', 'Web Development'],
      ['CSS', 'Web Development'],
      ['JavaScript', 'Web Development'],
      ['SQL', 'Database'],
      ['PostgreSQL', 'Database'],
      ['Cybersecurity Fundamentals', 'Cybersecurity'],
      ['Network Security', 'Cybersecurity'],
      ['Ethical Hacking Fundamentals', 'Cybersecurity'],
      ['Phishing Detection', 'Cybersecurity'],
      ['Security Awareness', 'Cybersecurity'],
      ['Git', 'Tools'],
      ['GitHub', 'Tools'],
      ['VS Code', 'Tools'],
    ];
    for (let i = 0; i < skillRows.length; i++) {
      const [title, category] = skillRows[i];
      await query(
        `INSERT INTO entries (section_id, title, subtitle, description, period, link, tags, sort)
         SELECT id, $1, $2, '', '', '', '', $3 FROM sections WHERE slug = 'skills'`,
        [title, category, (i + 1) * 10],
      );
    }
  }

  const education = await query(
    `SELECT count(*)::int AS count FROM entries e
     JOIN sections s ON s.id = e.section_id WHERE s.slug = 'education'`,
  );
  if (education.rows[0].count === 0) {
    await query(
      `INSERT INTO entries (section_id, title, subtitle, period, description, sort)
       SELECT id, $1, $2, $3, '', 10 FROM sections WHERE slug = 'education'`,
      [
        'B.Tech - Computer Science and Engineering (Cyber Security)',
        'RGMCET, Nandyal',
        'Expected graduation 2028',
      ],
    );
  }
}
