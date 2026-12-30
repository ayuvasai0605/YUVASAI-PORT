/* Public portfolio renderer. All text comes from the database. */
(() => {
  'use strict';

  const root = document.getElementById('sectionsRoot');
  const navList = document.getElementById('navList');
  const nav = document.getElementById('mainNav');
  const navToggle = document.getElementById('navToggle');
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('scrollProgress');
  const toTop = document.getElementById('toTop');
  const toastEl = document.getElementById('toast');

  const GITHUB_FALLBACK = 'https://github.com/ayuvasai0605';

  let profile = null;
  let sections = [];
  let blogPosts = [];
  let settings = {};
  let scrollSpyUpdate = () => {};
  let openBlogFromLocation = () => {};

  /* ---------------- helpers ---------------- */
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

  const showToast = (message) => {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  };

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

  const botIcon = (size = 18) => `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 3v4M15 3v4M8 12h.01M16 12h.01M9 16h6"/>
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
    const link = safeUrl(entry.link);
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
          <div class="card-footer">
            <button class="card-link card-detail" type="button" data-detail="blog" data-slug="${esc(entry.slug || '')}">Read article <span aria-hidden="true">&rarr;</span></button>
          </div>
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
            ${entry.tags.length ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
            <div class="card-footer">
              <button class="card-link card-detail" type="button" data-detail="certificate" data-id="${entry.id}">View details <span aria-hidden="true">&rarr;</span></button>
              ${link ? `<a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Verify link</a>` : ''}
            </div>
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
          ${entry.tags.length ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
          ${link ? `<div class="card-footer"><a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open link <span aria-hidden="true">&rarr;</span></a></div>` : ''}
        </article>
      </div>`;
  };

  /* ---------------- section renderers ---------------- */
  const renderers = {
    home(section) {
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
                ${profile.leetcodeUrl ? `<a class="social-icon" href="${esc(safeUrl(profile.leetcodeUrl))}" target="_blank" rel="noopener noreferrer" aria-label="LeetCode">${leetcodeIcon(20)}</a>` : ''}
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

    blog(section) {
      if (!profile) return '';
      const posts = blogPosts.length ? blogPosts : (section.entries || []);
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

    github(section) {
      return sectionShell(section, `<div id="githubProfile"></div><div id="githubRepos" class="card-grid"></div>`);
    },

    about(section) {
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
              </div>`)
            .join('')}</div>`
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
      return renderListSection(section, true, 'Add your skills in the dashboard.');
    },

    technologies(section) {
      return renderListSection(section, true, 'Add your technologies in the dashboard.');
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
      return sectionShell(
        section,
        `<div class="timeline">${section.entries.map(renderTimelineItem).join('')}</div>`,
      );
    },

    certifications(section) {
      if (!section.entries.length) {
        return sectionShell(section, emptyState('Upload certificates from the dashboard.'));
      }
      return sectionShell(
        section,
        `<div class="card-grid" id="certGrid">${section.entries.map(renderCertificateCard).join('')}</div>`,
      );
    },

    experience(section) {
      if (!section.entries.length) {
        return sectionShell(section, emptyState('Add your experience in the dashboard.'));
      }
      return sectionShell(
        section,
        `<div class="timeline">${section.entries.map(renderTimelineItem).join('')}</div>`,
      );
    },

    achievements(section) {
      if (!section.entries.length) {
        return sectionShell(section, emptyState('Add your achievements in the dashboard.'));
      }
      return sectionShell(
        section,
        `<div class="timeline">${section.entries.map(renderTimelineItem).join('')}</div>`,
      );
    },

    resume(section) {
      if (!profile) return '';
      const file = profile.resumeUrl;
      const updated = profile.resumeUpdatedAt
        ? new Date(profile.resumeUpdatedAt).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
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

    contact(section) {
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

  function renderListSection(section, chips, emptyMessage) {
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

  function setupProjectFilters() {
    const input = document.getElementById('projectSearch');
    const grid = document.getElementById('projectGrid');
    const categorySelect = document.getElementById('projectCategory');
    const techSelect = document.getElementById('projectTech');
    if (!input || !grid) return;
    const apply = () => {
      const term = input.value.trim().toLowerCase();
      const category = categorySelect ? categorySelect.value : '';
      const tech = techSelect ? techSelect.value : '';
      for (const card of grid.querySelectorAll('.project-card')) {
        const text = card.textContent.toLowerCase();
        const tags = (card.dataset.tags || '').split('|').filter(Boolean);
        const match =
          text.includes(term) &&
          (!category || card.dataset.category === category) &&
          (!tech || tags.includes(tech));
        card.style.display = match ? '' : 'none';
      }
    };
    input.addEventListener('input', apply);
    if (categorySelect) categorySelect.addEventListener('change', apply);
    if (techSelect) techSelect.addEventListener('change', apply);
  }

  function setupBlogFilters() {
    const input = document.getElementById('blogSearch');
    const grid = document.getElementById('blogGrid');
    const tagSelect = document.getElementById('blogTag');
    const empty = document.getElementById('blogEmpty');
    if (!input || !grid) return;
    const apply = () => {
      const term = input.value.trim().toLowerCase();
      const tag = tagSelect ? tagSelect.value : '';
      let visible = 0;
      for (const card of grid.querySelectorAll('.blog-card')) {
        const tags = (card.dataset.tags || '').split('|').filter(Boolean);
        const match = card.textContent.toLowerCase().includes(term) && (!tag || tags.includes(tag));
        card.style.display = match ? '' : 'none';
        if (match) visible += 1;
      }
      if (empty) empty.hidden = visible > 0;
    };
    input.addEventListener('input', apply);
    if (tagSelect) tagSelect.addEventListener('change', apply);
  }

  async function loadGitHubRepos() {
    const container = document.getElementById('githubRepos');
    if (!container) return;
    const profileEl = document.getElementById('githubProfile');
    try {
      const response = await fetch('/api/github');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'GitHub unavailable');
      if (profileEl && data.profile) {
        const p = data.profile;
        profileEl.innerHTML = `
          <div class="glass github-profile reveal">
            ${p.avatarUrl ? `<img class="github-avatar" src="${esc(p.avatarUrl)}" alt="GitHub avatar of ${esc(p.login)}" width="72" height="72" loading="lazy">` : ''}
            <div class="github-profile-body">
              <h3 class="card-title">${esc(p.name || p.login)}</h3>
              ${p.bio ? `<p class="card-text">${esc(p.bio)}</p>` : ''}
              <div class="tag-row">
                <span class="tag">${Number(p.publicRepos) || 0} repositories</span>
                <span class="tag">${Number(p.followers) || 0} followers</span>
              </div>
            </div>
            <a class="btn btn-ghost btn-sm" href="${esc(p.htmlUrl || data.profileUrl)}" target="_blank" rel="noopener noreferrer">${githubIcon(16)} Follow on GitHub</a>
          </div>`;
      }
      if (!data.repos?.length) {
        container.innerHTML = `<div class="empty-state">No public repositories yet. Visit <a href="${esc(data.profileUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>.</div>`;
        return;
      }
      container.innerHTML = data.repos.map((repo) => `
        <article class="glass project-card reveal">
          <div class="card-body">
            <h3 class="card-title">${esc(repo.name)}</h3>
            ${repo.description ? `<p class="card-text">${esc(repo.description)}</p>` : ''}
            <div class="tag-row">
              ${repo.language ? `<span class="tag">${esc(repo.language)}</span>` : ''}
              <span class="tag">★ ${repo.stars}</span>
              <span class="tag">⑂ ${repo.forks}</span>
            </div>
            <div class="card-footer"><a class="card-link" href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer">View on GitHub <span aria-hidden="true">&rarr;</span></a></div>
          </div>
        </article>`).join('');
      observeReveals();
    } catch (error) {
      container.innerHTML = `<div class="empty-state">GitHub data unavailable. <a href="https://github.com/ayuvasai0605" target="_blank" rel="noopener noreferrer">Visit GitHub</a>.</div>`;
    }
  }

  function renderGeneric(section) {
    if (!section.entries.length) {
      return sectionShell(section, emptyState('Add content for this section in the dashboard.'));
    }
    return sectionShell(
      section,
      `<div class="card-grid">${section.entries.map(renderCard).join('')}</div>`,
    );
  }

  function animateRoleText() {
    const rotator = document.querySelector('.role-rotator');
    if (!rotator) return;
    const roles = String(rotator.dataset.roles || '').split('|').map((item) => item.trim()).filter(Boolean);
    if (roles.length < 2) return;
    let index = 0;
    rotator.style.transition = 'opacity 200ms ease';
    setInterval(() => {
      index = (index + 1) % roles.length;
      rotator.style.opacity = '0';
      setTimeout(() => {
        rotator.textContent = roles[index];
        rotator.style.opacity = '1';
      }, 200);
    }, 2600);
  }

  /* ---------------- page assembly ---------------- */
  function renderNav() {
    const items = sections
      .map(
        (section) =>
          `<li><a href="#${esc(section.slug)}" data-target="${esc(section.slug)}">${esc(section.title)}</a></li>`,
      )
      .join('');
    navList.innerHTML = items;
  }

  function render() {
    document.title = settings.site_title
      || (profile?.fullName
        ? `${profile.fullName} | ${profile.roleTitle || 'Portfolio'}`
        : document.title);

    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && (settings.meta_description || profile)) {
      metaDescription.setAttribute(
        'content',
        settings.meta_description
          || `${profile.fullName || ''} - ${profile.roleTitle || ''}. ${profile.college || ''}.`.trim(),
      );
    }
    if (profile?.fullName) {
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', profile.fullName);
      const footerName = document.getElementById('footerName');
      if (footerName) footerName.textContent = profile.fullName;
      const footerCopy = document.getElementById('footerCopy');
      if (footerCopy) footerCopy.innerHTML = `&copy; <span id="year">${new Date().getFullYear()}</span> ${esc(profile.fullName)}. All rights reserved.`;
      const setFooter = (name, href, external) => {
        const link = document.querySelector(`[data-footer="${name}"]`);
        if (!link || !href) return;
        link.setAttribute('href', href);
        if (external) {
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
        } else {
          link.removeAttribute('target');
          link.removeAttribute('rel');
        }
      };
      setFooter('github', safeUrl(profile.githubUrl), true);
      setFooter('linkedin', safeUrl(profile.linkedinUrl), true);
      setFooter('leetcode', safeUrl(profile.leetcodeUrl), true);
      setFooter('email', profile.email ? `mailto:${profile.email}` : '', false);
      const avatar = profile.avatarUrl || '/assets/avatar.svg';
      const ogImage = document.querySelector('meta[property="og:image"]');
      if (ogImage) ogImage.setAttribute('content', avatar);
    }

    const html = sections
      .map((section) => {
        const renderer = renderers[section.slug] || renderGeneric;
        return renderer(section);
      })
      .join('');

    root.innerHTML =
      html || `<div class="container"><div class="empty-state" style="margin-top:4rem">Your portfolio is empty. Add content from the admin dashboard.</div></div>`;

    // Apply the site default theme when the visitor has not chosen one.
    if (!localStorage.getItem('theme') && settings.default_theme === 'dark') {
      document.documentElement.dataset.theme = 'dark';
      const themeBtn = document.getElementById('themeToggle');
      if (themeBtn) {
        themeBtn.textContent = '\u2600';
        themeBtn.setAttribute('aria-label', 'Switch to light theme');
      }
    }

    const fillSelect = (select, values, allLabel) => {
      if (!select) return;
      select.innerHTML = `<option value="">${esc(allLabel)}</option>`;
      values.forEach((value) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
      });
    };
    const categories = new Set();
    const technologies = new Set();
    document.querySelectorAll('#projectGrid .project-card').forEach((card) => {
      if (card.dataset.category) categories.add(card.dataset.category);
      (card.dataset.tags || '').split('|').filter(Boolean).forEach((tag) => technologies.add(tag));
    });
    fillSelect(document.getElementById('projectCategory'), [...categories].sort(), 'All categories');
    fillSelect(document.getElementById('projectTech'), [...technologies].sort(), 'All technologies');

    renderNav();
    animateRoleText();
    observeReveals();
    setupScrollSpy();
    setupContactForm();
    setupContactCards();
    setupProjectFilters();
    setupBlogFilters();
    loadGitHubRepos();
    setupScrollAndNav();
  }

  function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const errorEl = document.getElementById('contactError');
    const successEl = document.getElementById('contactSuccess');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (errorEl) errorEl.hidden = true;
      if (successEl) successEl.hidden = true;
      const payload = {};
      for (const field of form.elements) {
        if (field.name) payload[field.name] = field.value;
      }
      if (!payload.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email || '') || !payload.message || payload.message.length < 5) {
        if (errorEl) {
          errorEl.textContent = 'Enter a valid name, a valid email and a message of at least 5 characters.';
          errorEl.hidden = false;
        }
        return;
      }
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not send.');
        form.reset();
        if (successEl) successEl.hidden = false;
        showToast('Message sent. Thank you!');
      } catch (error) {
        if (errorEl) {
          errorEl.textContent = error.message;
          errorEl.hidden = false;
        }
      }
    });
  }

  function setContactCardOpen(card, open) {
    card.classList.toggle('is-open', open);
    const toggle = card.querySelector('.contact-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    const info = card.querySelector('.contact-info');
    if (info) info.toggleAttribute('inert', !open);
  }

  function setupContactCards() {
    document.addEventListener('click', (event) => {
      const toggle = event.target.closest('.contact-toggle');
      if (toggle) {
        const card = toggle.closest('.contact-card');
        if (!card) return;
        setContactCardOpen(card, !card.classList.contains('is-open'));
        return;
      }
      const card = event.target.closest('.contact-card');
      if (!card) return;
      if (event.target.closest('a, button')) return;
      setContactCardOpen(card, !card.classList.contains('is-open'));
    });

    document.addEventListener('click', (event) => {
      const copyBtn = event.target.closest('.copy-btn');
      if (!copyBtn) return;
      const value = copyBtn.getAttribute('data-copy');
      if (!value) return;
      copyContactText(value).then((ok) => {
        if (!ok) return;
        const label = (copyBtn.getAttribute('aria-label') || '').replace(/^Copy\s*/i, '');
        showToast(label + ' copied');
      });
    });
  }

  async function copyContactText(value) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (error) {
      // fall through to the legacy copy path
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return Boolean(ok);
    } catch (error) {
      return false;
    }
  }

  function renderError() {
    root.innerHTML = `
      <div class="container" style="padding-top:6rem">
        <div class="empty-state">
          <strong>Could not load the portfolio</strong>
          Check the server connection and refresh the page.
        </div>
      </div>`;
  }

  /* ---------------- interactions ---------------- */
  function observeReveals() {
    const revealNodes = Array.from(document.querySelectorAll('.reveal'));
    if (!revealNodes.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('in'));
      return;
    }
    revealNodes.forEach((node) => node.classList.add('pending'));
    // Stagger delays per parent group.
    const groups = new Map();
    revealNodes.forEach((node) => {
      const parent = node.parentElement || document.body;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(node);
    });
    groups.forEach((list) => {
      list.forEach((node, index) => {
        node.style.transitionDelay = `${Math.min(index, 6) * 90}ms`;
      });
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    revealNodes.forEach((node) => observer.observe(node));
  }

  function setupScrollSpy() {
    const links = Array.from(navList.querySelectorAll('a'));
    const sectionEls = Array.from(document.querySelectorAll('[data-section]'));
    if (!sectionEls.length) return;

    const update = () => {
      const offset = window.scrollY + 140;
      let current = sectionEls[0];
      for (const section of sectionEls) {
        if (section.offsetTop <= offset) current = section;
      }
      links.forEach((link) =>
        link.classList.toggle('active', link.dataset.target === current?.dataset.section),
      );
    };

    update();
    scrollSpyUpdate = update;
  }

  function setupChrome() {
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      // Check for saved theme or prefers-color-scheme
      // Light theme is the default. A saved dark choice is kept.
      document.documentElement.dataset.theme = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';

      const applyThemeLabel = () => {
        const isLight = document.documentElement.dataset.theme === 'light';
        themeToggle.textContent = isLight ? '☾' : '☀';
        themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
        themeToggle.setAttribute('aria-pressed', String(isLight));
        themeToggle.title = isLight ? 'Switch to dark theme' : 'Switch to light theme';
      };
      applyThemeLabel();
      themeToggle.addEventListener('click', () => {
        const current = document.documentElement.dataset.theme || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        localStorage.setItem('theme', next);
        applyThemeLabel();
      });
    }

    // QR code toggle
    const qrToggle = document.getElementById('qrToggle');
    const qrModal = document.getElementById('qrModal');
    const qrClose = document.getElementById('qrClose');
    const qrImage = document.getElementById('qrImage');
    const qrText = document.getElementById('qrText');
    const qrDownload = document.getElementById('qrDownload');
    const qrCopy = document.getElementById('qrCopy');

    if (qrToggle && qrModal) {
      qrToggle.addEventListener('click', () => {
        const text = `${window.location.origin}${window.location.pathname}#home`;
        const qrUrl = `/api/qr?url=${encodeURIComponent(text)}`;
        qrText.textContent = text;
        if (qrImage) qrImage.src = qrUrl;
        if (qrDownload) qrDownload.href = qrUrl;
        qrModal.hidden = false;
        document.body.style.overflow = 'hidden';
      });

      if (qrClose) qrClose.addEventListener('click', closeQrModal);

      qrModal.addEventListener('click', (e) => {
        if (e.target === qrModal) closeQrModal();
      });

      if (qrCopy) {
        qrCopy.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(qrText.textContent || window.location.href);
            showToast('Link copied');
          } catch (error) {
            showToast('Copy the link from the box');
          }
        });
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !qrModal.hidden) closeQrModal();
      });
    }

    // Handle the hero "View My Resume" button when no resume is configured.
    document.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-resume-cta][data-resume-missing]');
      if (!btn) return;
      event.preventDefault();
      const target = document.getElementById('resume');
      if (target) target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      showToast('Resume is not uploaded yet. Please check back soon, or use Contact Me to request it.');
    });
  }

  function closeQrModal() {
    const qrModal = document.getElementById('qrModal');
    if (qrModal) qrModal.hidden = true;
    document.body.style.overflow = '';
  }

  function setupDetails() {
    const modal = document.getElementById('detailModal');
    const body = document.getElementById('detailBody');
    const kindEl = document.getElementById('detailKind');
    const titleEl = document.getElementById('detailTitle');
    if (!modal || !body) return;
    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
    };
    const open = (kind, title, html) => {
      kindEl.textContent = kind;
      titleEl.textContent = title;
      body.innerHTML = html;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    };
    document.getElementById('detailClose')?.addEventListener('click', close);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) close();
    });

    const media = (url, alt) => (url ? `<div class="detail-media"><img src="${esc(url)}" alt="${esc(alt)}" loading="lazy"></div>` : '');
    const tags = (entry) => (entry.tags?.length
      ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>`
      : '');

    openBlogFromLocation = () => {
      const match = window.location.pathname.match(/^\/blog\/([^/]+)\/?$/);
      if (!match) return;
      const slug = decodeURIComponent(match[1]);
      const post = blogPosts.find((item) => item.slug === slug);
      if (!post) return;
      let tagHtml = '';
      const rawTags = Array.isArray(post.tags) ? post.tags.join(',') : String(post.tags || '');
      if (rawTags) {
        tagHtml = `<div class="tag-row">${rawTags.split(',').map((tag) => `<span class="tag">${esc(tag.trim())}</span>`).join('')}</div>`;
      }
      const date = post.created_at
        ? new Date(post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
        : '';
      const articlePath = `/blog/${encodeURIComponent(post.slug)}`;
      const html = `
        ${media(post.cover_image, post.title)}
        <div class="detail-meta">${date ? `<span class="period">${esc(date)}</span>` : ''}${tagHtml}</div>
        ${post.summary ? `<p class="detail-text">${esc(post.summary)}</p>` : ''}
        ${post.body ? `<p class="detail-text">${esc(post.body)}</p>` : '<p class="detail-text">This article has no body text yet.</p>'}
        <div class="detail-actions">
          <button class="btn btn-ghost btn-sm" type="button" data-copy-link="${esc(articlePath)}">Copy link</button>
        </div>`;
      open('Blog post', post.title, html);
    };

    body.addEventListener('click', async (event) => {
      const copyBtn = event.target.closest('[data-copy-link]');
      if (!copyBtn) return;
      const url = `${window.location.origin}${copyBtn.dataset.copyLink}`;
      try {
        await navigator.clipboard.writeText(url);
        showToast('Link copied');
      } catch (error) {
        window.prompt('Copy this link:', url);
      }
    });

    root.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-detail]');
      if (!trigger) return;
      const kind = trigger.dataset.detail;

      if (kind === 'blog') {
        const post = blogPosts.find((item) => item.slug === trigger.dataset.slug);
        if (!post) return;
        let tagHtml = '';
        const rawTags = Array.isArray(post.tags) ? post.tags.join(',') : String(post.tags || '');
        if (rawTags) {
          tagHtml = `<div class="tag-row">${rawTags.split(',').map((tag) => `<span class="tag">${esc(tag.trim())}</span>`).join('')}</div>`;
        }
        const date = post.created_at
          ? new Date(post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
          : '';
        const articlePath = `/blog/${encodeURIComponent(post.slug)}`;
        const html = `
          ${media(post.cover_image, post.title)}
          <div class="detail-meta">${date ? `<span class="period">${esc(date)}</span>` : ''}${tagHtml}</div>
          ${post.summary ? `<p class="detail-text">${esc(post.summary)}</p>` : ''}
          ${post.body ? `<p class="detail-text">${esc(post.body)}</p>` : '<p class="detail-text">This article has no body text yet.</p>'}
          <div class="detail-actions">
            <a class="btn btn-primary btn-sm" href="${articlePath}">Open article page <span aria-hidden="true">&rarr;</span></a>
            <button class="btn btn-ghost btn-sm" type="button" data-copy-link="${esc(articlePath)}">Copy link</button>
          </div>`;
        open('Blog post', post.title, html);
        return;
      }

      const entry = sections.flatMap((section) => section.entries || []).find((item) => String(item.id) === trigger.dataset.id);
      if (!entry) return;
      const link = safeUrl(entry.link);
      const html = `
        ${media(entry.imageUrl, entry.title)}
        <div class="detail-meta">
          ${entry.subtitle ? `<span class="card-subtitle">${esc(entry.subtitle)}</span>` : ''}
          ${entry.period ? `<span class="period">${esc(entry.period)}</span>` : ''}
          ${entry.featured ? '<span class="featured-badge" style="position:static">Featured</span>' : ''}
          ${entry.proficiency ? `<span class="proficiency-badge">${esc(entry.proficiency)}</span>` : ''}
        </div>
        ${tags(entry)}
        ${entry.description ? `<p class="detail-text">${esc(entry.description)}</p>` : '<p class="detail-text">No extra description added yet.</p>'}
        ${[
          ['Problem statement', entry.problem],
          ['Proposed solution', entry.solution],
          ['Architecture', entry.architecture],
          ['Results', entry.results],
          ['Future improvements', entry.improvements],
        ]
          .filter(([, value]) => value)
          .map(([label, value]) => `<div class="case-block"><h4>${esc(label)}</h4><p class="detail-text">${esc(value)}</p></div>`)
          .join('')}
        ${link ? `<div class="detail-actions"><a class="btn btn-primary btn-sm" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open link <span aria-hidden="true">&rarr;</span></a></div>` : ''}`;
      open(kind === 'certificate' ? 'Certificate' : 'Project', entry.title, html);
    });
  }

  function setupCommandPalette() {
    const overlay = document.getElementById('cmdPalette');
    const input = document.getElementById('cmdInput');
    const results = document.getElementById('cmdResults');
    const toggle = document.getElementById('cmdToggle');
    if (!overlay || !input || !results) return;
    let items = [];
    let current = [];
    let active = 0;

    const close = () => {
      overlay.hidden = true;
      document.body.style.overflow = '';
    };
    const build = () => {
      items = sections.map((section) => ({
        label: section.title,
        kind: 'Section',
        run: () => {
          close();
          document.getElementById(section.slug)?.scrollIntoView({ behavior: 'smooth' });
          history.replaceState(null, '', `#${section.slug}`);
        },
      }));
      items.push({
        label: 'Toggle light / dark theme',
        kind: 'Action',
        run: () => {
          close();
          document.getElementById('themeToggle')?.click();
        },
      });
      items.push({
        label: 'Show QR code',
        kind: 'Action',
        run: () => {
          close();
          document.getElementById('qrToggle')?.click();
        },
      });
      if (profile?.resumeUrl) {
        items.push({
          label: 'Download resume',
          kind: 'Action',
          run: () => {
            close();
            window.location.href = `${profile.resumeUrl}?dl=1`;
          },
        });
      }
    };
    const render = () => {
      const term = input.value.trim().toLowerCase();
      current = items.filter((item) => item.label.toLowerCase().includes(term));
      if (!current.length) {
        results.innerHTML = '<li class="cmd-empty">No matching section or action.</li>';
        return;
      }
      active = Math.max(0, Math.min(active, current.length - 1));
      results.innerHTML = current
        .map((item, index) => `
          <li><button type="button" class="cmd-item${index === active ? ' active' : ''}" data-index="${index}" role="option">
            <span>${esc(item.label)}</span><span class="cmd-kind">${esc(item.kind)}</span>
          </button></li>`)
        .join('');
      results.querySelectorAll('.cmd-item').forEach((button) => {
        button.addEventListener('click', () => current[Number(button.dataset.index)]?.run());
      });
    };
    const open = () => {
      build();
      input.value = '';
      active = 0;
      render();
      overlay.hidden = false;
      document.body.style.overflow = 'hidden';
      input.focus();
    };

    toggle?.addEventListener('click', open);
    input.addEventListener('input', () => {
      active = 0;
      render();
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        active = Math.min(active + 1, Math.max(0, current.length - 1));
        render();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        active = Math.max(active - 1, 0);
        render();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        current[active]?.run();
      } else if (event.key === 'Escape') {
        close();
      }
    });
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) close();
    });
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (overlay.hidden) open();
        else close();
      } else if (event.key === 'Escape' && !overlay.hidden) {
        close();
      }
    });
  }

  function setupScrollAndNav() {
    const onScroll = () => {
      const top = window.scrollY;
      header.classList.toggle('scrolled', top > 12);
      const height = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${height > 0 ? Math.min(100, (top / height) * 100) : 0}%`;
      toTop.hidden = top < 500;
      scrollSpyUpdate();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const closeNav = () => {
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    };

    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    navList.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1280) closeNav();
    });
  }

  async function load() {
    try {
      const response = await fetch('/api/site', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      profile = data.profile;
      sections = data.sections || [];
      settings = data.settings || {};
      try {
        const blogResponse = await fetch('/api/blog-posts', { headers: { Accept: 'application/json' } });
        if (blogResponse.ok) blogPosts = (await blogResponse.json()).blogPosts || [];
      } catch (blogError) {
        blogPosts = [];
      }
      render();
      openBlogFromLocation();
      // Privacy-friendly page view count. No IP or personal data is sent.
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: window.location.pathname + window.location.hash,
          referrer: document.referrer,
        }),
        keepalive: true,
      }).catch(() => {});
    } catch (error) {
      console.error(error);
      renderError();
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
  }

  function setupAssistant() {
    const launcher = document.getElementById('aiLauncher');
    const panel = document.getElementById('aiPanel');
    const close = document.getElementById('aiClose');
    const minimize = document.getElementById('aiMinimize');
    const clearBtn = document.getElementById('aiClear');
    const recruiterBtn = document.getElementById('aiRecruiter');
    const form = document.getElementById('aiForm');
    const input = document.getElementById('aiInput');
    const sendBtn = document.getElementById('aiSend');
    const messages = document.getElementById('aiMessages');
    const welcome = document.getElementById('aiWelcome');
    const tip = document.getElementById('aiTip');
    const tipClose = document.getElementById('aiTipClose');
    const status = document.getElementById('aiStatus');
    const statusText = document.getElementById('aiStatusText');
    if (!launcher || !panel) return;

    const SUGGESTIONS = [
      'Introduce Avvari Yuva Sai.',
      'What technical skills does he have?',
      'Explain his projects.',
      'What technologies does he use?',
      'Show his GitHub profile.',
      'Is he available for internships?',
      'How can I contact him?',
    ];
    const WELCOME_TEXT = "Hello! I'm Yuvasai AI. I can help you explore my portfolio, projects, skills and professional profile. What would you like to know?";
    const MISSING = 'This information has not been added to the portfolio yet.';

    const state = { open: false, pending: false, lastQuestion: null, online: null };

    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrollBehavior = () => (reduceMotion() ? 'auto' : 'smooth');

    const setOnline = (value) => {
      state.online = value;
      if (status) status.dataset.state = value ? 'online' : 'offline';
      if (statusText) statusText.textContent = value ? 'Online' : 'Offline';
    };

    const checkHealth = async () => {
      try {
        const response = await fetch('/api/health', { cache: 'no-store' });
        setOnline(response.ok);
      } catch (error) {
        setOnline(false);
      }
    };

    const autoGrow = () => {
      if (!input) return;
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    };

    const escapeHtml = (value) => String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    const formatAnswer = (text) => {
      const escaped = String(text ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      let html = escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      const lines = html.split('\n');
      let out = '';
      let inList = false;
      for (const line of lines) {
        const trimmed = line.trim();
        if (/^[-*•]\s+/.test(trimmed)) {
          if (!inList) { out += '<ul class="ai-list">'; inList = true; }
          out += `<li>${trimmed.replace(/^[-*•]\s+/, '')}</li>`;
        } else {
          if (inList) { out += '</ul>'; inList = false; }
          if (trimmed === '') out += '<br>';
          else out += `<p>${trimmed}</p>`;
        }
      }
      if (inList) out += '</ul>';
      return out;
    };

    const iconForAction = (id) => {
      switch (id) {
        case 'resume': return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg>';
        case 'github': return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 .3a12 12 0 00-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 016 0C17.3 5 18.3 5.3 18.3 5.3c.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0012 .3z"/></svg>';
        case 'linkedin': return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8h4.52v14H.24V8zM8 8h4.33v1.92h.06c.6-.1 1.17-.2 1.74-.2 2.93 0 5.37 1.99 5.37 6.28V22H15v-7.1c0-1.69-.03-3.87-2.36-3.87-2.37 0-2.73 1.84-2.73 3.75V22H8V8z"/></svg>';
        case 'projects': return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/></svg>';
        case 'contact': return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
        default: return '';
      }
    };

    const addMessage = (role, textOrHtml, actions, rawText) => {
      const node = document.createElement('div');
      node.className = `ai-msg ai-msg-${role === 'user' ? 'user' : 'bot'}`;
      if (role === 'assistant') {
        const avatar = document.createElement('span');
        avatar.className = 'ai-msg-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 3v4M15 3v4M8 12h.01M16 12h.01M9 16h6"/></svg>';
        node.appendChild(avatar);
      }
      const body = document.createElement('div');
      body.className = 'ai-msg-body';
      if (role === 'assistant') body.innerHTML = textOrHtml;
      else body.textContent = textOrHtml;
      node.appendChild(body);
      if (role === 'assistant') {
        node.dataset.answer = String(rawText ?? '').trim() || body.textContent.trim();
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'ai-copy';
        copyBtn.setAttribute('aria-label', 'Copy response');
        copyBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg><span>Copy</span>';
        copyBtn.addEventListener('click', async () => {
          const value = node.dataset.answer || body.textContent || '';
          try {
            if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(value);
            else {
              const ta = document.createElement('textarea');
              ta.value = value;
              ta.setAttribute('readonly', '');
              ta.style.position = 'fixed';
              ta.style.opacity = '0';
              document.body.appendChild(ta);
              ta.select();
              document.execCommand('copy');
              document.body.removeChild(ta);
            }
            showToast('Response copied');
          } catch (error) {
            showToast('Could not copy');
          }
        });
        node.appendChild(copyBtn);
      }
      if (role === 'assistant' && actions && actions.length) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'ai-actions';
        for (const action of actions) {
          const safeHref = String(action.href || '').trim();
          if (!safeHref) continue;
          const isExternal = Boolean(action.external) && /^https?:\/\//i.test(safeHref);
          const link = document.createElement('a');
          link.className = 'ai-action-card';
          link.href = safeHref;
          if (isExternal) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          link.innerHTML = `${iconForAction(action.id)}<span>${escapeHtml(action.label || '')}</span>`;
          if (!isExternal && safeHref.startsWith('#')) {
            link.addEventListener('click', (event) => {
              event.preventDefault();
              const target = document.querySelector(safeHref);
              if (target) target.scrollIntoView({ behavior: scrollBehavior() });
              history.replaceState(null, '', safeHref);
              minimizePanel();
            });
          }
          actionsWrap.appendChild(link);
        }
        node.appendChild(actionsWrap);
      }
      messages.appendChild(node);
      messages.scrollTop = messages.scrollHeight;
      return node;
    };

    const addTyping = () => {
      const node = document.createElement('div');
      node.className = 'ai-msg ai-msg-bot ai-typing';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-label', 'Yuvasai AI is typing');
      node.innerHTML = '<span class="ai-msg-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 3v4M15 3v4M8 12h.01M16 12h.01M9 16h6"/></svg></span><div class="ai-msg-body"><span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span></div>';
      messages.appendChild(node);
      messages.scrollTop = messages.scrollHeight;
      return node;
    };

    const showError = (message, retryFn) => {
      const node = document.createElement('div');
      node.className = 'ai-msg ai-msg-bot ai-error';
      const body = document.createElement('div');
      body.className = 'ai-msg-body';
      body.textContent = message;
      node.appendChild(body);
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'ai-retry';
      retry.textContent = 'Retry';
      retry.addEventListener('click', () => {
        node.remove();
        retryFn();
      });
      node.appendChild(retry);
      messages.appendChild(node);
      messages.scrollTop = messages.scrollHeight;
      return node;
    };

    const renderWelcome = () => {
      if (!welcome) return;
      if (welcome.childElementCount) { welcome.hidden = false; return; }
      const intro = document.createElement('p');
      intro.className = 'ai-welcome-text';
      intro.textContent = WELCOME_TEXT;
      welcome.appendChild(intro);
      const list = document.createElement('div');
      list.className = 'ai-suggestions';
      SUGGESTIONS.forEach((q) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ai-suggestion';
        btn.textContent = q;
        btn.addEventListener('click', () => ask(q));
        list.appendChild(btn);
      });
      welcome.appendChild(list);
      const recruiter = document.createElement('button');
      recruiter.type = 'button';
      recruiter.className = 'ai-recruiter-card';
      recruiter.innerHTML = '<span class="ai-recruiter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18"/></svg></span><span>Recruiter Mode — get a concise hiring overview</span>';
      recruiter.addEventListener('click', () => ask('Recruiter Mode', { mode: 'recruiter' }));
      welcome.appendChild(recruiter);
      welcome.hidden = false;
    };

    const hideWelcome = () => {
      if (welcome) welcome.hidden = true;
    };

    const openPanel = () => {
      state.open = true;
      panel.hidden = false;
      launcher.hidden = true;
      launcher.setAttribute('aria-expanded', 'true');
      hideTipFn();
      if (messages.childElementCount === 0) renderWelcome();
      if (welcome && messages.childElementCount === 0) welcome.hidden = false;
      checkHealth();
      setTimeout(() => input?.focus(), 50);
    };

    const minimizePanel = () => {
      state.open = false;
      panel.hidden = true;
      launcher.hidden = false;
      launcher.setAttribute('aria-expanded', 'false');
      launcher.focus();
    };

    const closePanel = () => {
      minimizePanel();
      clearConversation(false);
    };

    const clearConversation = (notify) => {
      messages.innerHTML = '';
      if (welcome) {
        welcome.innerHTML = '';
        renderWelcome();
      }
      state.lastQuestion = null;
      if (notify) showToast('Conversation cleared');
    };

    const hideTipFn = () => {
      if (tip) tip.hidden = true;
      try { localStorage.setItem('yuvasai-ai-tip', '1'); } catch (error) { /* ignore */ }
    };

    const showTip = () => {
      if (!tip) return;
      try {
        if (localStorage.getItem('yuvasai-ai-tip') === '1') return;
      } catch (error) { /* ignore */ }
      tip.hidden = false;
      setTimeout(() => { if (tip && !tip.hidden) hideTipFn(); }, 9000);
    };

    const setSending = (value) => {
      state.pending = value;
      if (sendBtn) sendBtn.disabled = value;
      if (input) input.disabled = value;
    };

    const buildHistory = () => {
      const items = [];
      const nodes = messages.querySelectorAll('.ai-msg');
      nodes.forEach((node) => {
        if (node.classList.contains('ai-typing') || node.classList.contains('ai-error')) return;
        const isUser = node.classList.contains('ai-msg-user');
        const body = node.querySelector('.ai-msg-body');
        if (!body) return;
        const text = (body.textContent || '').trim();
        if (!text) return;
        items.push({ role: isUser ? 'user' : 'assistant', content: text.slice(0, 1000) });
      });
      return items.slice(-6);
    };

    const ask = async (question, opts) => {
      const text = String(question || '').trim();
      const mode = opts?.mode === 'recruiter' ? 'recruiter' : 'chat';
      if (!text || state.pending) return;
      if (text.length > 500) {
        showToast('Please keep your message under 500 characters.');
        return;
      }
      if (!state.open) openPanel();
      hideWelcome();
      state.lastQuestion = { text, mode };
      addMessage('user', text);
      const typing = addTyping();
      setSending(true);
      const history = buildHistory().slice(0, -1);
      try {
        const response = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: text, mode, history }),
        });
        const data = await response.json().catch(() => ({}));
        typing.remove();
        if (!response.ok) {
          const msg = data.error || 'The AI assistant is unavailable right now. Please try again in a moment.';
          showError(msg, () => ask(text, { mode }));
          return;
        }
        setOnline(true);
        addMessage('assistant', formatAnswer(data.answer || MISSING), Array.isArray(data.actions) ? data.actions : [], data.answer || MISSING);
      } catch (error) {
        typing.remove();
        setOnline(false);
        showError('The AI assistant is unavailable right now. Please try again in a moment.', () => ask(text, { mode }));
      } finally {
        setSending(false);
        if (input) { input.value = ''; autoGrow(); input.focus(); }
      }
    };

    // Event wiring
    launcher.addEventListener('click', () => {
      if (state.open) minimizePanel();
      else openPanel();
    });
    close?.addEventListener('click', closePanel);
    minimize?.addEventListener('click', minimizePanel);
    clearBtn?.addEventListener('click', () => clearConversation(true));
    recruiterBtn?.addEventListener('click', () => ask('Recruiter Mode', { mode: 'recruiter' }));
    tipClose?.addEventListener('click', hideTipFn);

    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      if (state.pending) return;
      const value = (input?.value || '').trim();
      if (!value) return;
      ask(value);
    });

    input?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        if (state.pending) return;
        const value = (input.value || '').trim();
        if (value) ask(value);
      }
    });
    input?.addEventListener('input', autoGrow);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.open) {
        event.preventDefault();
        minimizePanel();
      }
    });

    // Init
    if (welcome) welcome.hidden = true;
    showTip();
  }

  setupChrome();
  setupDetails();
  setupCommandPalette();
  setupAssistant();
  registerServiceWorker();
  load();
})();
