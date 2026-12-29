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
  let scrollSpyUpdate = () => {};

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
    return `
      <article class="glass project-card reveal" data-category="${esc(entry.subtitle || "")}">
        <div class="card-media">
          ${entry.imageUrl
            ? `<img src="${esc(entry.imageUrl)}" alt="${esc(entry.title)}" loading="lazy" decoding="async">`
            : `<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 5"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>`}
        </div>
        <div class="card-body">
          <h3 class="card-title">${esc(entry.title)}</h3>
          ${entry.subtitle ? `<p class="card-subtitle">${esc(entry.subtitle)}</p>` : ''}
          ${entry.description ? `<p class="card-text">${esc(entry.description)}</p>` : ''}
          ${entry.tags.length ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
          ${entry.proficiency ? `<span class="proficiency-badge">${esc(entry.proficiency)}</span>` : ''}
          ${link ? `<div class="card-footer"><a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${githubIcon(16)} View project <span aria-hidden="true">&rarr;</span></a></div>` : ''}
        </div>
      </article>`;
  };

    const renderBlogCard = (entry) => {
      const link = safeUrl(entry.link);
      return `
        <article class="glass blog-card reveal">
          <div class="card-media">
            ${entry.cover_image ? `<img src="${esc(entry.cover_image)}" alt="${esc(entry.title)}" loading="lazy" decoding="async">` : `<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 5"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>`}
          </div>
          <div class="card-body">
            <h3 class="card-title">${esc(entry.title)}</h3>
            ${entry.summary ? `<p class="card-text">${esc(entry.summary)}</p>` : ''}
            <div class="tag-row">
              ${(() => { const raw = Array.isArray(entry.tags) ? entry.tags.join(',') : String(entry.tags || ''); return raw ? raw.split(',').map((tag) => `<span class="tag">${esc(tag.trim())}</span>`).join('') : ''; })()}
            </div>
            ${link ? `<div class="card-footer"><a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Read <span aria-hidden="true">&rarr;</span></a></div>` : ''}
          </div>
        </article>`;
    };

    const renderCertificateCard = (entry) => {
      const link = safeUrl(entry.link);
      return `
        <article class="glass project-card reveal">
          <div class="card-media">
            ${entry.cover_image ? `<img src="${esc(entry.cover_image)}" alt="${esc(entry.title)}" loading="lazy" decoding="async">` : `<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 5"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>`}
          </div>
          <div class="card-body">
            <h3 class="card-title">${esc(entry.title)}</h3>
            ${entry.subtitle ? `<p class="card-subtitle">${esc(entry.subtitle)}</p>` : ''}
            ${entry.description ? `<p class="card-text">${esc(entry.description)}</p>` : ''}
            ${entry.tags.length ? `<div class="tag-row">${entry.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
            ${link ? `<div class="card-footer"><a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">View certificate <span aria-hidden="true">&rarr;</span></a></div>` : ''}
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

      return `
        <section class="hero section" id="${esc(section.slug)}" data-section="${esc(section.slug)}">
          <div class="container hero-grid">
            <div class="hero-copy">
              <span class="hero-badge reveal">
                <span class="pulse-dot" aria-hidden="true"></span>
                ${esc(profile.roleTitle || 'Open to opportunities')}
              </span>
              <h1 class="hero-name reveal">${esc(name)}</h1>
              ${profile.tagline ? `<p class="hero-role reveal">${esc(profile.tagline)}</p>` : ''}
              ${facts.length ? `<div class="hero-facts reveal">${facts.map((fact) => `<span class="fact-chip">${esc(fact)}</span>`).join('')}</div>` : ''}
              <div class="hero-actions reveal">
                <a class="btn btn-primary" href="#projects">View my projects</a>
                ${profile.resumeUrl ? `<a class="btn btn-ghost" href="${esc(profile.resumeUrl)}?dl=1">Download resume</a>` : ''}
                <a class="btn btn-ghost" href="${esc(github)}" target="_blank" rel="noopener noreferrer">${githubIcon()} GitHub</a>
                ${profile.linkedinUrl ? `<a class="btn btn-ghost" href="${esc(safeUrl(profile.linkedinUrl))}" target="_blank" rel="noopener noreferrer">${linkedinIcon()} LinkedIn</a>` : ''}
                ${profile.leetcodeUrl ? `<a class="btn btn-ghost" href="${esc(safeUrl(profile.leetcodeUrl))}" target="_blank" rel="noopener noreferrer">${leetcodeIcon()} LeetCode</a>` : ''}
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
        </section>`;
    },

    certificates(section) {
      if (!section.entries.length) {
        return sectionShell(section, emptyState('Upload certificates from the dashboard.'));
      }
      return sectionShell(
        section,
        `<div class="card-grid" id="certGrid">${section.entries.map(renderCertificateCard).join('')}</div>`,
      );
    },

    blog(section) {
      if (!profile) return '';
      const posts = blogPosts.length ? blogPosts : (section.entries || []);
      if (!posts.length) {
        return sectionShell(section, emptyState('No blog posts yet. Add your first post from the admin dashboard.'));
      }
      return sectionShell(
        section,
        `<div class="card-grid" id="blogGrid">${posts.map(renderBlogCard).join('')}</div>`,
      );
    },

    github(section) {
      return sectionShell(section, `<div id="githubRepos" class="card-grid"></div>`);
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
      return sectionShell(section, `<div class="glass about-card reveal">${body}${metaHtml}${socialHtml}</div>`);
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
           <input type="search" id="projectSearch" class="project-search" placeholder="Search projects..." aria-label="Search projects">
           <select id="projectCategory" aria-label="Filter by category"></select>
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
          <a class="btn btn-primary" href="${esc(file)}?dl=1">Download resume</a>
        </div>`,
      );
    },

    contact(section) {
      const cards = [];
      const add = (label, value, href) => {
        if (!value) return;
        cards.push(`
          <a class="glass contact-card reveal" href="${esc(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>
            <span class="contact-label">${esc(label)}</span>
            <span class="contact-value">${esc(value)}</span>
          </a>`);
      };

      add('Email', profile.email, `mailto:${profile.email}`);
      add('Phone', profile.phone, `tel:${String(profile.phone).replace(/[^+\d]/g, '')}`);
      add('Location', profile.location, profile.location ? '#' : '');
      add('GitHub', 'github.com/ayuvasai0605', safeUrl(profile.githubUrl) || GITHUB_FALLBACK);
      add('LinkedIn', profile.linkedinUrl ? 'linkedin.com/in/avvari-yuvasai' : '', safeUrl(profile.linkedinUrl));
      add('LeetCode', profile.leetcodeUrl ? 'leetcode.com/u/a6Fx6oPL27' : '', safeUrl(profile.leetcodeUrl));
      add('College', profile.college, '');

      const github = safeUrl(profile.githubUrl) || GITHUB_FALLBACK;

      if (!cards.length) {
        return sectionShell(
          section,
          `${emptyState('Add your email and phone number in the dashboard.')}
           <div class="contact-cta"><a class="btn btn-primary" href="${esc(github)}" target="_blank" rel="noopener noreferrer">${githubIcon()} Visit my GitHub</a></div>`,
        );
      }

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
        `<div class="contact-grid">${cards.join('')}</div>
         <div class="contact-cta reveal">
           ${profile.email ? `<a class="btn btn-primary" href="mailto:${esc(profile.email)}">${mailIcon()} Send an email</a>` : ''}
           <a class="btn btn-ghost" href="${esc(github)}" target="_blank" rel="noopener noreferrer">${githubIcon()} GitHub profile</a>
         </div>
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
    const select = document.getElementById('projectCategory');
    if (!input || !grid) return;
    const apply = () => {
      const term = input.value.trim().toLowerCase();
      const category = select ? select.value : '';
      for (const card of grid.querySelectorAll('.project-card')) {
        const text = card.textContent.toLowerCase();
        const match = text.includes(term) && (!category || card.dataset.category === category);
        card.style.display = match ? '' : 'none';
      }
    };
    input.addEventListener('input', apply);
    if (select) select.addEventListener('change', apply);
  }

  async function loadGitHubRepos() {
    const container = document.getElementById('githubRepos');
    if (!container) return;
    try {
      const response = await fetch('/api/github');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'GitHub unavailable');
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
    document.title = profile?.fullName
      ? `${profile.fullName} | ${profile.roleTitle || 'Portfolio'}`
      : document.title;

    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && profile) {
      metaDescription.setAttribute(
        'content',
        `${profile.fullName || ''} - ${profile.roleTitle || ''}. ${profile.college || ''}.`.trim(),
      );
    }
    if (profile?.fullName) {
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', profile.fullName);
      const footerName = document.getElementById('footerName');
      if (footerName) footerName.textContent = profile.fullName;
      const footerCopy = document.getElementById('footerCopy');
      if (footerCopy) footerCopy.innerHTML = `&copy; <span id="year">${new Date().getFullYear()}</span> ${esc(profile.fullName)}. All rights reserved.`;
      const githubLinks = document.querySelectorAll('.github-link, .footer-links a[href*="github"]');
      if (safeUrl(profile.githubUrl)) {
        githubLinks.forEach((link) => link.setAttribute('href', safeUrl(profile.githubUrl)));
      }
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

    const categorySelect = document.getElementById('projectCategory');
    if (categorySelect) {
      const seen = new Set();
      document.querySelectorAll('#projectGrid .project-card').forEach((card) => {
        const cat = card.dataset.category;
        if (cat && !seen.has(cat)) {
          seen.add(cat);
          const option = document.createElement('option');
          option.value = cat;
          option.textContent = cat;
          categorySelect.appendChild(option);
        }
      });
    }

    renderNav();
    observeReveals();
    setupScrollSpy();
    setupContactForm();
    setupProjectFilters();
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
    const nodes = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    nodes.forEach((node) => observer.observe(node));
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
      const saved = localStorage.getItem('theme');
      if (saved) document.documentElement.dataset.theme = saved;
      else if (window.matchMedia('(prefers-color-scheme: light)').matches) document.documentElement.dataset.theme = 'light';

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
    const qrCodeCanvas = document.getElementById('qrCodeCanvas');
    const qrText = document.getElementById('qrText');

    if (qrToggle && qrModal) {
      qrToggle.addEventListener('click', () => {
        const profile = document.getElementById('sectionsRoot')?.dataset?.profile || '';
        const text = window.location.origin + '/#home';
        qrText.textContent = text;

        // Generate QR code using a simple approach
        if (qrCodeCanvas) {
          const size = 128;
          qrCodeCanvas.width = size;
          qrCodeCanvas.height = size;
          const ctx = qrCodeCanvas.getContext('2d');
          ctx.fillStyle = '#05050b';
          ctx.fillRect(0, 0, size, size);

          // Simple QR-like pattern using encoded text
          // In a full implementation, use a QR library
          ctx.fillStyle = '#7c5cff';
          ctx.fillText(text.substring(0, 20) + '...', 20, size / 2);
        }
        qrModal.hidden = false;
        document.body.style.overflow = 'hidden';
      });

      if (qrClose) {
        qrClose.addEventListener('click', closeQrModal);
      }

      qrModal.addEventListener('click', (e) => {
        if (e.target === qrModal) closeQrModal();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !qrModal.hidden) closeQrModal();
      });
    }
  }

  function closeQrModal() {
    const qrModal = document.getElementById('qrModal');
    if (qrModal) qrModal.hidden = true;
    document.body.style.overflow = '';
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

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) closeNav();
    });
  }

  async function load() {
    try {
      const response = await fetch('/api/site', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      profile = data.profile;
      sections = data.sections || [];
      try {
        const blogResponse = await fetch('/api/blog-posts', { headers: { Accept: 'application/json' } });
        if (blogResponse.ok) blogPosts = (await blogResponse.json()).blogPosts || [];
      } catch (blogError) {
        blogPosts = [];
      }
      render();
    } catch (error) {
      console.error(error);
      renderError();
    }
  }

  setupChrome();
  load();
})();
