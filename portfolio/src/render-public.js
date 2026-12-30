// Server-side rendering helpers for the public portfolio page.
// These mirror the client templates in public/js/site.js so that essential
// content is present in the first HTML response (progressive enhancement).

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const safeUrl = (value) => {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('/')) return url;
  if (/^mailto:|^tel:/i.test(url)) return url;
  return '';
};

const initials = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

const githubIcon = (size = 18) => `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 00-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 016 0C17.3 5 18.3 5.3 18.3 5.3c.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0012 .3z"/>
    </svg>`;

const mailIcon = (size = 18) => `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>
    </svg>`;

const linkedinIcon = (size = 18) => `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8h4.52v14H.24V8zM8 8h4.33v1.92h.06c.6-.1 1.17-.2 1.74-.2 2.93 0 5.37 1.99 5.37 6.28V22H15v-7.1c0-1.69-.03-3.87-2.36-3.87-2.37 0-2.73 1.84-2.73 3.75V22H8V8z"/>
    </svg>`;

const leetcodeIcon = (size = 18) => `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">
      <path d="M13.48 2.5l-9.9 9.9a1 1 0 000 1.4l5.6 5.6a1 1 0 001.4 0l9.9-9.9a1 1 0 000-1.4l-5.6-5.6a1 1 0 00-1.4 0zM5 14.4L2.4 17a1 1 0 000 1.4l3.2 3.2a1 1 0 001.4 0L9.6 19 5 14.4z"/>
    </svg>`;

const resumeIcon = (size = 18) => `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h4"/>
    </svg>`;

const emptyState = (message) => `
    <div class="empty-state reveal">
      <strong>Nothing here yet</strong>
      ${esc(message)}
    </div>`;

const sectionHead = (section) => `
    <div class="section-head reveal">
      <span class="eyebrow">${esc(section.title)}</span>
      <h2 class="section-title">${esc(section.title)}</h2>
      ${section.subtitle ? `<p class="section-subtitle">${esc(section.subtitle)}</p>` : ''}
    </div>`;

const sectionShell = (section, inner) => `
    <section class="section" id="${esc(section.slug)}" data-section="${esc(section.slug)}">
      <div class="container">
        ${sectionHead(section)}
        ${inner}
      </div>
    </section>`;

const renderCard = (entry) => {
  const github = safeUrl(entry.githubUrl || entry.link);
  const live = safeUrl(entry.liveUrl);
  return `
      <article class="glass project-card reveal${entry.featured ? ' is-featured' : ''}" data-category="${esc(entry.subtitle || '')}" data-tags="${esc((entry.tags || []).join('|'))}">
        <div class="card-media">
          ${entry.featured ? '<span class="featured-badge">Featured</span>' : ''}
          ${entry.devStatus ? `<span class="status-badge">${esc(entry.devStatus)}</span>` : ''}
          ${entry.imageUrl
            ? `<img src="${esc(entry.imageUrl)}" alt="${esc(entry.title)}" loading="lazy" decoding="async">`
            : `<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 5"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>`}
        </div>
        <div class="card-body">
          <h3 class="card-title">${esc(entry.title)}</h3>
          ${entry.subtitle ? `<p class="card-subtitle">${esc(entry.subtitle)}</p>` : ''}
          ${entry.description ? `<p class="card-text">${esc(entry.description)}</p>` : ''}
          ${entry.tags?.length ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
          <div class="card-footer">
            <button class="card-link card-detail" type="button" data-detail="project" data-id="${entry.id}">View Details <span aria-hidden="true">&rarr;</span></button>
            ${github ? `<a class="card-link" href="${esc(github)}" target="_blank" rel="noopener noreferrer">${githubIcon(16)} GitHub</a>` : ''}
            ${live ? `<a class="card-link" href="${esc(live)}" target="_blank" rel="noopener noreferrer">Live Demo</a>` : ''}
          </div>
        </div>
      </article>`;
};

const tagList = (entry) => {
  const raw = Array.isArray(entry.tags) ? entry.tags.join(',') : String(entry.tags || '');
  return raw ? raw.split(',').map((tag) => `<span class="tag">${esc(tag.trim())}</span>`).join('') : '';
};

const renderBlogCard = (entry) => `
      <article class="glass blog-card reveal" data-tags="${esc(Array.isArray(entry.tags) ? entry.tags.join('|') : String(entry.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).join('|'))}">
        <div class="card-media">
          ${entry.cover_image ? `<img src="${esc(entry.cover_image)}" alt="${esc(entry.title)}" loading="lazy" decoding="async">` : `<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 5"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>`}
        </div>
        <div class="card-body">
          <h3 class="card-title">${esc(entry.title)}</h3>
          ${entry.summary ? `<p class="card-text">${esc(entry.summary)}</p>` : ''}
          <div class="tag-row">${tagList(entry)}</div>
        </div>
      </article>`;

const renderCertificateCard = (entry) => {
  const link = safeUrl(entry.link);
  return `
        <article class="glass project-card reveal">
          <div class="card-media">
            ${entry.imageUrl ? `<img src="${esc(entry.imageUrl)}" alt="${esc(entry.title)}" loading="lazy" decoding="async">` : `<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 5"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>`}
          </div>
          <div class="card-body">
            <h3 class="card-title">${esc(entry.title)}</h3>
            ${entry.subtitle ? `<p class="card-subtitle">${esc(entry.subtitle)}</p>` : ''}
            ${entry.description ? `<p class="card-text">${esc(entry.description)}</p>` : ''}
            ${entry.tags?.length ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
          </div>
        </article>`;
};

const renderTimelineItem = (entry) => {
  const link = safeUrl(entry.link);
  return `
      <div class="timeline-item reveal">
        <article class="glass timeline-card">
          <div class="timeline-top">
            <h3 class="card-title">${esc(entry.title)}</h3>
            ${entry.period ? `<span class="period">${esc(entry.period)}</span>` : ''}
          </div>
          ${entry.subtitle ? `<p class="card-subtitle">${esc(entry.subtitle)}</p>` : ''}
          ${entry.description ? `<p class="card-text">${esc(entry.description)}</p>` : ''}
          ${entry.tags?.length ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
          ${link ? `<div class="card-footer"><a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open link <span aria-hidden="true">&rarr;</span></a></div>` : ''}
        </article>
      </div>`;
};

function renderListSection(section, emptyMessage) {
  if (!section.entries.length) return sectionShell(section, emptyState(emptyMessage));
  const groups = new Map();
  for (const entry of section.entries) {
    const key = entry.subtitle || 'General';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  const useGroups = groups.size > 1;
  const renderPill = (entry) => `
      <div class="skill-pill reveal">
        <span class="skill-glyph" aria-hidden="true">${esc(initials(entry.title).slice(0, 2))}</span>
        <span>
          <span class="skill-name">${esc(entry.title)}</span>
          ${entry.description ? `<span class="skill-note">${esc(entry.description)}</span>` : ''}
          ${entry.proficiency ? `<span class="proficiency-badge">${esc(entry.proficiency)}</span>` : ''}
        </span>
      </div>`;
  if (!useGroups) {
    return sectionShell(section, `<div class="chip-grid">${section.entries.map(renderPill).join('')}</div>`);
  }
  const html = Array.from(groups.entries())
    .map(
      ([category, items]) => `
        <div class="skill-group reveal">
          <h3 class="skill-group-title">${esc(category)}</h3>
          <div class="chip-grid">${items.map(renderPill).join('')}</div>
        </div>`,
    )
    .join('');
  return sectionShell(section, `<div class="skill-groups">${html}</div>`);
}

const GITHUB_FALLBACK = 'https://github.com/ayuvasai0605';

const renderers = {
  home(section, profile) {
    if (!profile) return '';
    const name = profile.fullName || 'Portfolio';
    const github = safeUrl(profile.githubUrl) || GITHUB_FALLBACK;
    const avatar = profile.avatarUrl || '/assets/avatar.svg';
    const facts = [
      [profile.degree, profile.branch].filter(Boolean).join(' - '),
      profile.college,
      profile.graduation ? `Class of ${profile.graduation}` : '',
    ].filter(Boolean);
    const intro = profile.tagline || (profile.about ? profile.about.slice(0, 190) : '');
    const roles = (profile.roleTitle || '').split(/[|,]/).map((item) => item.trim()).filter(Boolean);
    const firstRole = roles[0] || profile.roleTitle || '';
    return `
        <section class="hero section" id="${esc(section.slug)}" data-section="${esc(section.slug)}">
          <div class="container hero-grid">
            <div class="hero-copy">
              <span class="hero-badge reveal">
                <span class="pulse-dot" aria-hidden="true"></span>
                ${esc([profile.degree, profile.branch].filter(Boolean).join(' - ') || 'Personal portfolio')}
              </span>
              <h1 class="hero-name reveal">${esc(name)}</h1>
              ${firstRole ? `<p class="hero-role reveal"><span class="role-rotator" data-roles="${esc(roles.join('|'))}">${esc(firstRole)}</span></p>` : ''}
              ${intro ? `<p class="hero-tagline reveal">${esc(intro)}</p>` : ''}
              ${facts.length ? `<div class="hero-facts reveal">${facts.map((fact) => `<span class="fact-chip">${esc(fact)}</span>`).join('')}</div>` : ''}
              <div class="hero-actions reveal">
                ${profile.resumeUrl
                  ? `<a class="btn btn-primary hero-resume-btn" href="${esc(profile.resumeUrl)}" target="_blank" rel="noopener noreferrer" data-resume-cta><span class="btn-icon" aria-hidden="true">${resumeIcon(18)}</span><span>View My Resume</span></a>`
                  : `<a class="btn btn-primary hero-resume-btn" href="#resume" data-resume-cta data-resume-missing="1"><span class="btn-icon" aria-hidden="true">${resumeIcon(18)}</span><span>View My Resume</span></a>`}
                ${profile.resumeUrl ? `<a class="btn btn-ghost" href="${esc(profile.resumeUrl)}?dl=1">Download Resume</a>` : ''}
                <a class="btn btn-ghost" href="#contact">Contact Me</a>
              </div>
              <div class="hero-socials reveal">
                <a class="social-icon" href="${esc(github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${githubIcon(20)}</a>
                ${profile.linkedinUrl ? `<a class="social-icon" href="${esc(safeUrl(profile.linkedinUrl))}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${linkedinIcon(20)}</a>` : ''}
              </div>
            </div>
            <div class="hero-visual reveal">
              <div class="avatar-frame">
                <span class="avatar-ring" aria-hidden="true"></span>
                <img src="${esc(avatar)}" alt="Illustrated portrait of ${esc(name)}" width="480" height="480" fetchpriority="high">
              </div>
              <span class="avatar-badge">${initials(name)} &middot; Cyber Security</span>
            </div>
          </div>
          <a class="scroll-indicator reveal" href="#about" aria-label="Scroll down">
            <span class="scroll-indicator-dot" aria-hidden="true"></span>
            <span class="scroll-indicator-line" aria-hidden="true"></span>
          </a>
        </section>`;
  },
  blog(section, profile, blogPosts) {
    const posts = blogPosts?.length ? blogPosts : (section.entries || []);
    if (!posts.length) {
      return sectionShell(section, emptyState('No blog posts yet. Add your first post from the admin dashboard.'));
    }
    const tags = [...new Set(posts.flatMap((post) =>
      Array.isArray(post.tags) ? post.tags : String(post.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean)))].sort();
    return sectionShell(
      section,
      `<div class="project-toolbar">
         <input type="search" id="blogSearch" class="project-search" placeholder="Search articles by title, summary or tag..." aria-label="Search blog articles">
         <select id="blogTag" aria-label="Filter by tag">
           <option value="">All tags</option>
           ${tags.map((tag) => `<option value="${esc(tag)}">${esc(tag)}</option>`).join('')}
         </select>
       </div>
       <div class="card-grid" id="blogGrid">${posts.map(renderBlogCard).join('')}</div>
       <p class="empty-inline" id="blogEmpty" hidden>No articles match your search.</p>`,
    );
  },
  github(section, profile) {
    const github = safeUrl(profile?.githubUrl) || GITHUB_FALLBACK;
    return sectionShell(section, `<div id="githubProfile"></div><div id="githubRepos" class="card-grid"></div><p class="empty-inline"><a href="${esc(github)}" target="_blank" rel="noopener noreferrer">Visit GitHub profile</a></p>`);
  },
  about(section, profile) {
    if (!profile) return sectionShell(section, emptyState('Add your About Me text in the dashboard.'));
    const meta = [
      ['Degree', profile.degree],
      ['Branch', profile.branch],
      ['College', profile.college],
      ['Graduation', profile.graduation],
    ].filter(([, value]) => value);
    const body = profile.about
      ? `<p class="about-text">${esc(profile.about)}</p>`
      : emptyState('Write your About Me text in the dashboard.');
    const metaHtml = meta.length
      ? `<div class="about-meta">${meta
          .map(([label, value]) => `
              <div class="meta-item">
                <span class="meta-label">${esc(label)}</span>
                <span class="meta-value">${esc(value)}</span>
              </div>`).join('')}</div>`
      : '';
    const socials = [];
    if (profile.githubUrl) socials.push(`<a class="social-link" href="${esc(safeUrl(profile.githubUrl))}" target="_blank" rel="noopener noreferrer">${githubIcon(16)} GitHub</a>`);
    if (profile.linkedinUrl) socials.push(`<a class="social-link" href="${esc(safeUrl(profile.linkedinUrl))}" target="_blank" rel="noopener noreferrer">${linkedinIcon(16)} LinkedIn</a>`);
    if (profile.leetcodeUrl) socials.push(`<a class="social-link" href="${esc(safeUrl(profile.leetcodeUrl))}" target="_blank" rel="noopener noreferrer">${leetcodeIcon(16)} LeetCode</a>`);
    if (profile.email) socials.push(`<a class="social-link" href="mailto:${esc(profile.email)}">${mailIcon(16)} Email</a>`);
    const socialHtml = socials.length ? `<div class="social-row">${socials.join('')}</div>` : '';
    const extra = section.entries?.length
      ? `<div class="timeline" style="margin-top:1.25rem">${section.entries.map(renderTimelineItem).join('')}</div>`
      : '';
    return sectionShell(section, `<div class="glass about-card reveal">${body}${metaHtml}${socialHtml}</div>${extra}`);
  },
  skills(section) {
    return renderListSection(section, 'Add your skills in the dashboard.');
  },
  technologies(section) {
    return renderListSection(section, 'Add your technologies in the dashboard.');
  },
  projects(section) {
    if (!section.entries.length) {
      return sectionShell(section, emptyState('Add your projects in the dashboard.'));
    }
    return sectionShell(
      section,
      `<div class="project-toolbar">
         <input type="search" id="projectSearch" class="project-search" placeholder="Search projects by name, description or technology..." aria-label="Search projects">
         <select id="projectCategory" aria-label="Filter by category"></select>
         <select id="projectTech" aria-label="Filter by technology"></select>
       </div>
       <div class="card-grid" id="projectGrid">${section.entries.map(renderCard).join('')}</div>`,
    );
  },
  education(section) {
    if (!section.entries.length) {
      return sectionShell(section, emptyState('Add your education details in the dashboard.'));
    }
    return sectionShell(section, `<div class="timeline">${section.entries.map(renderTimelineItem).join('')}</div>`);
  },
  certifications(section) {
    if (!section.entries.length) {
      return sectionShell(section, emptyState('Upload certificates from the dashboard.'));
    }
    return sectionShell(section, `<div class="card-grid" id="certGrid">${section.entries.map(renderCertificateCard).join('')}</div>`);
  },
  experience(section) {
    if (!section.entries.length) {
      return sectionShell(section, emptyState('Add your experience in the dashboard.'));
    }
    return sectionShell(section, `<div class="timeline">${section.entries.map(renderTimelineItem).join('')}</div>`);
  },
  achievements(section) {
    if (!section.entries.length) {
      return sectionShell(section, emptyState('Add your achievements in the dashboard.'));
    }
    return sectionShell(section, `<div class="timeline">${section.entries.map(renderTimelineItem).join('')}</div>`);
  },
  resume(section, profile) {
    if (!profile) return '';
    const file = profile.resumeUrl;
    const updated = profile.resumeUpdatedAt
      ? new Date(profile.resumeUpdatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
      : '';
    if (!file) {
      return sectionShell(section, emptyState('Upload your resume in the dashboard.'));
    }
    return sectionShell(
      section,
      `<div class="glass resume-card reveal">
          <div class="resume-info">
            <span class="resume-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>
              </svg>
            </span>
            <div>
              <h3 class="card-title" style="margin-bottom:.15rem">${esc(profile.resumeName || 'Resume')}</h3>
              <p class="card-text" style="margin:0">${updated ? `Updated ${esc(updated)}` : 'Latest version'}</p>
            </div>
          </div>
          <div class="resume-preview">
            <iframe src="${esc(file)}" title="Resume preview" loading="lazy"></iframe>
            <p class="hint">If the preview does not load, use the buttons below.</p>
          </div>
          <div class="resume-actions">
            <a class="btn btn-ghost" href="${esc(file)}" target="_blank" rel="noopener">Open in new tab</a>
            <a class="btn btn-primary" href="${esc(file)}?dl=1">Download Resume</a>
          </div>
        </div>`,
    );
  },
  contact(section, profile) {
    const phoneIcon = (size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.3 1.8.6 2.6a2 2 0 01-.5 2.1L8 9.9a16 16 0 006 6l1.5-1.3a2 2 0 012.1-.4c.8.3 1.7.5 2.6.6A2 2 0 0122 16.9z"/></svg>`;
    const locationIcon = (size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
    const collegeIcon = (size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 4 2 10l10 6 10-6z"/><path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/></svg>`;
    const eyeIcon = (open = false) => open
      ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-10.5-8-10.5-8a18.45 18.45 0 00-3.5 3.5L3 3l3.5 3.5"/><path d="M9.9 5.24A9.12 9.12 0 0112 4c7 0 10.5 8 10.5 8a18.5 18.5 0 01-2.16 3.19"/><path d="M14.12 14.12a3 3 0 01-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
      : `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const copyIcon = (size = 16) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h2"/><rect x="8" y="8" width="14" height="14" rx="2" ry="2"/><line x1="4" y1="4" x2="4.01" y2="4"/><line x1="16" y1="16" x2="16.01" y2="16"/></svg>`;

    const p = profile || {};
    const githubUrl = safeUrl(p.githubUrl) || GITHUB_FALLBACK;
    const cards = [];
    const notSetHtml = `<p class="contact-detail contact-detail-empty">No contact details yet. Add them in the admin dashboard.</p>`;
    const profileUrlDetail = (value) => `<p class="contact-detail"><a class="contact-link" href="${esc(value)}" target="_blank" rel="noopener noreferrer">${esc(value)}</a></p>`;

    const contactCard = (id, label, icon, infoHtml) => `
      <article class="glass contact-card reveal" data-contact-card="${esc(id)}">
        <button type="button" class="contact-toggle" aria-expanded="false" aria-controls="contact-info-${esc(id)}" aria-label="${esc(label)} contact details">
          <span class="contact-icon" aria-hidden="true">${icon}</span>
          <span class="contact-heading">
            <span class="contact-label">${esc(label)}</span>
          </span>
          <span class="contact-eye" aria-hidden="true">${eyeIcon(true)}</span>
          <span class="contact-eye-open" aria-hidden="true">${eyeIcon(false)}</span>
        </button>
        <div class="contact-info" id="contact-info-${esc(id)}" inert>
          ${infoHtml}
        </div>
      </article>`;

    const specs = [
      {
        id: 'email',
        label: 'Email',
        icon: mailIcon(22),
        value: String(p.email || '').trim(),
        copy: 'email',
        detail: (value) => `<p class="contact-detail"><a class="contact-link" href="mailto:${esc(value)}">${esc(value)}</a></p>`,
      },
      {
        id: 'phone',
        label: 'Phone',
        icon: phoneIcon(22),
        value: String(p.phone || '').trim(),
        copy: 'phone',
        detail: (value) => `<p class="contact-detail"><a class="contact-link" href="tel:${esc(String(value).replace(/[^0-9]/g, ''))}">${esc(value)}</a></p>`,
      },
      {
        id: 'location',
        label: 'Location',
        icon: locationIcon(22),
        value: String(p.location || '').trim(),
        detail: (value) => `<p class="contact-detail">${esc(value)}</p>`,
      },
      {
        id: 'github',
        label: 'GitHub',
        icon: githubIcon(22),
        value: safeUrl(p.githubUrl) || '',
        copy: 'GitHub profile URL',
        detail: profileUrlDetail,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        icon: linkedinIcon(22),
        value: safeUrl(p.linkedinUrl) || '',
        copy: 'LinkedIn profile URL',
        detail: profileUrlDetail,
      },
      {
        id: 'leetcode',
        label: 'LeetCode',
        icon: leetcodeIcon(22),
        value: safeUrl(p.leetcodeUrl) || '',
        copy: 'LeetCode profile URL',
        detail: profileUrlDetail,
      },
      {
        id: 'college',
        label: 'College',
        icon: collegeIcon(22),
        value: String(p.college || '').trim(),
        detail: (value) => `<p class="contact-detail">${esc(value)}</p>`,
      },
    ];

    for (const spec of specs) {
      const hasValue = Boolean(spec.value);
      let infoHtml;
      if (!hasValue) {
        infoHtml = `<div class="contact-info-inner">${notSetHtml}</div>`;
      } else if (spec.copy) {
        infoHtml = `<div class="contact-info-inner">
          <div class="contact-info-row">
            ${spec.detail(spec.value)}
            <button class="copy-btn" type="button" data-copy="${esc(spec.value)}" aria-label="Copy ${esc(spec.copy)}">${copyIcon(16)}</button>
          </div>
        </div>`;
      } else {
        infoHtml = `<div class="contact-info-inner">${spec.detail(spec.value)}</div>`;
      }
      cards.push(contactCard(spec.id, spec.label, spec.icon, infoHtml));
    }

    const github = githubUrl;
    const formHtml = `
        <form class="contact-form glass reveal" id="contactForm" novalidate>
          <h3 class="card-title">Send a message</h3>
          <div class="grid-2">
            <label class="field"><span>Name</span><input name="name" type="text" maxlength="120" required></label>
            <label class="field"><span>Email</span><input name="email" type="email" maxlength="160" required></label>
          </div>
          <label class="field"><span>Subject</span><input name="subject" type="text" maxlength="200"></label>
          <label class="field"><span>Message</span><textarea name="message" rows="5" maxlength="4000" required></textarea></label>
          <p class="form-error" id="contactError" role="alert" hidden></p>
          <p class="form-success" id="contactSuccess" hidden>Message sent. Thank you!</p>
          <button class="btn btn-primary" type="submit">Send message</button>
        </form>`;
    return sectionShell(
      section,
      `${cards.length ? `<div class="contact-grid">${cards.join('')}</div>` : ''}
       ${cards.length ? `<div class="contact-cta reveal">
         ${p.email ? `<a class="btn btn-primary" href="mailto:${esc(p.email)}">${mailIcon()} Send an email</a>` : ''}
         <a class="btn btn-ghost" href="${esc(github)}" target="_blank" rel="noopener noreferrer">${githubIcon()} GitHub profile</a>
       </div>` : ''}
       ${formHtml}`,
    );
  },
};

export function renderNavHtml(sections) {
  return (sections || [])
    .map((section) => `<li><a href="#${esc(section.slug)}" data-target="${esc(section.slug)}">${esc(section.title)}</a></li>`)
    .join('');
}

export function renderPortfolioHtml({ profile, sections, settings, blogPosts }) {
  const html = (sections || [])
    .map((section) => {
      const renderer = renderers[section.slug] || ((s) => {
        if (!s.entries.length) return sectionShell(s, emptyState('Add content for this section in the dashboard.'));
        return sectionShell(s, `<div class="card-grid">${s.entries.map(renderCard).join('')}</div>`);
      });
      return renderer(section, profile, blogPosts);
    })
    .join('');
  return html || `<div class="container"><div class="empty-state" style="margin-top:4rem">Your portfolio is empty. Add content from the admin dashboard.</div></div>`;
}
