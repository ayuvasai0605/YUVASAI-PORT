/* Admin dashboard logic. All data is saved on the server. */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const state = {
    profile: null,
    sections: [],
    entries: [],
    files: [],
    messages: [],
    blogPosts: [],
    user: null,
    currentSectionId: null,
    entryImageId: null,
  };

  const esc = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const bytes = (size) => {
    if (!size) return '0 KB';
    if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  let toastTimer;
  function toast(message, isError = false) {
    const toastEl = document.getElementById('toast');
    toastEl.textContent = message;
    toastEl.classList.toggle('error', isError);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function setSaving(message) {
    const saveState = document.getElementById('saveState');
    saveState.textContent = message || '';
    if (message) {
      clearTimeout(setSaving.timer);
      setSaving.timer = setTimeout(() => (saveState.textContent = ''), 2600);
    }
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });

    if (response.status === 401 && !path.includes('/auth/login')) {
      showLogin();
      throw new Error('Your session ended. Sign in again.');
    }

    const isJson = (response.headers.get('content-type') || '').includes('application/json');
    const payload = isJson ? await response.json() : null;

    if (!response.ok) {
      throw new Error(payload?.error || `Request failed (${response.status})`);
    }
    return payload;
  }

  /* ---------------- views ---------------- */

  const VIEW_META = {
    profile: ['Profile', 'Your name, details and resume.'],
    content: ['Content', 'Add, edit and delete portfolio entries.'],
    sections: ['Sections', 'Add, rename, hide or remove sections.'],
    blog: ['Blog', 'Add and manage technical articles.'],
    files: ['Files & backup', 'Manage uploads and copy your data.'],
    messages: ['Messages', 'Contact form submissions.'],
    settings: ['Settings', 'Password and account.'],
  };

  function showLogin() {
    document.getElementById('dashView').hidden = true;
    document.getElementById('loginView').hidden = false;
  }

  async function showDashboard() {
    document.getElementById('loginView').hidden = true;
    document.getElementById('dashView').hidden = false;
    await loadAll();
  }

  function switchView(name) {
    $$('.view').forEach((view) => view.classList.toggle('active', view.dataset.viewPanel === name));
    $$('.side-link').forEach((link) => link.classList.toggle('active', link.dataset.view === name));
    const [title, hint] = VIEW_META[name] || ['Dashboard', ''];
    document.getElementById('viewTitle').textContent = title;
    document.getElementById('viewHint').textContent = hint;
  }

  /* ---------------- login / logout ---------------- */

  const loginForm = document.getElementById('loginForm');
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: form.elements.username.value, password: form.elements.password.value }),
      });
      await showDashboard();
    } catch (error) {
      const errorEl = document.getElementById('loginError');
      errorEl.textContent = error.message;
      errorEl.hidden = false;
    }
  });

  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      /* ignore */
    }
    showLogin();
  }

  document.getElementById('logoutButton').addEventListener('click', logout);
  document.getElementById('logoutButton2').addEventListener('click', logout);

  /* ---------------- data loading ---------------- */

  async function loadAll() {
    try {
      const data = await api('/api/admin/overview');
      state.profile = data.profile;
      state.sections = data.sections || [];
      state.entries = data.entries || [];
      state.files = data.files || [];
      state.user = data.user;
      const blog = await api('/api/admin/blog-posts');
      state.blogPosts = blog.blogPosts || [];
      await loadMessages();
      renderBlogPosts();
      if (!state.currentSectionId) {
        const projects = state.sections.find((section) => section.slug === 'projects');
        state.currentSectionId = (projects || state.sections[0])?.id || null;
      }
      fillProfileForm();
      renderSections();
      renderContentSelect();
      renderEntries();
      renderFiles();
      renderUser();
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function loadMessages() {
    try {
      const data = await api('/api/admin/messages');
      state.messages = data.messages || [];
      renderMessages();
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function loadBlogPosts() {
    try {
      const data = await api('/api/admin/blog-posts');
      state.blogPosts = data.blogPosts || [];
      renderBlogPosts();
    } catch (error) {
      toast(error.message, true);
    }
  }

  function renderUser() {
    document.getElementById('signedInUser').textContent = state.user?.username || '-';
    document.getElementById('settingsUser').textContent = state.user?.username || '-';
    document.getElementById('brandName').textContent = state.profile?.full_name || 'Portfolio';
    document.getElementById('passwordBanner').hidden = Boolean(state.user?.passwordChanged);
  }

  /* ---------------- profile ---------------- */

  function fillProfileForm() {
    const form = document.getElementById('profileForm');
    const profile = state.profile || {};
    for (const field of form.elements) {
      if (!field.name) continue;
      field.value = profile[field.name] ?? '';
    }
    const avatar = profile.avatar_file_id ? `/api/files/${profile.avatar_file_id}` : '/assets/avatar.svg';
    document.getElementById('avatarPreview').src = avatar;

    if (profile.resume_file_id) {
      const file = state.files.find((item) => item.id === profile.resume_file_id);
      document.getElementById('resumeLine').textContent = `Current resume: ${file?.name || 'resume file'}`;
      const resumeView = document.getElementById('resumeView');
      resumeView.href = `/api/files/${profile.resume_file_id}`;
      resumeView.hidden = false;
      document.getElementById('resumeRemove').hidden = false;
    } else {
      document.getElementById('resumeLine').textContent = 'No resume uploaded yet.';
      document.getElementById('resumeView').hidden = true;
      document.getElementById('resumeRemove').hidden = true;
    }
  }

  async function saveProfile() {
    const form = document.getElementById('profileForm');
    const payload = {};
    for (const field of form.elements) {
      if (field.name) payload[field.name] = field.value;
    }
    payload.avatar_file_id = state.profile?.avatar_file_id ?? null;
    payload.resume_file_id = state.profile?.resume_file_id ?? null;
    try {
      const result = await api('/api/admin/profile', { method: 'PUT', body: JSON.stringify(payload) });
      state.profile = result.profile;
      setSaving('Profile saved');
      toast('Profile saved');
    } catch (error) {
      toast(error.message, true);
    }
  }

  document.getElementById('profileForm').addEventListener('submit', saveProfile);

  function readAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read the file.'));
      reader.readAsDataURL(file);
    });
  }

  async function uploadFile(file) {
    if (file.size > 12 * 1024 * 1024) throw new Error('The file is larger than 12 MB.');
    const data = await readAsDataUrl(file);
    const result = await api('/api/admin/files', {
      method: 'POST',
      body: JSON.stringify({ name: file.name, mime: file.type, data }),
    });
    return result.file;
  }

  document.getElementById('avatarInput').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadFile(file);
      state.profile.avatar_file_id = uploaded.id;
      await saveProfile();
      await loadAll();
      toast('Avatar updated');
    } catch (error) {
      toast(error.message, true);
    } finally {
      event.target.value = '';
    }
  });

  document.getElementById('avatarReset').addEventListener('click', async () => {
    try {
      state.profile.avatar_file_id = null;
      await saveProfile();
      await loadAll();
      toast('Avatar reset to the illustration');
    } catch (error) {
      toast(error.message, true);
    }
  });

  document.getElementById('resumeInput').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadFile(file);
      state.profile.resume_file_id = uploaded.id;
      await saveProfile();
      await loadAll();
      toast('Resume uploaded');
    } catch (error) {
      toast(error.message, true);
    } finally {
      event.target.value = '';
    }
  });

  document.getElementById('resumeRemove').addEventListener('click', async () => {
    if (!confirm('Remove the current resume?')) return;
    try {
      state.profile.resume_file_id = null;
      await saveProfile();
      await loadAll();
      toast('Resume removed');
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- sections ---------------- */

  function renderSections() {
    const list = document.getElementById('sectionList');
    if (!state.sections.length) {
      list.innerHTML = '<p class="empty">No sections yet.</p>';
      return;
    }
    list.innerHTML = state.sections
      .map((section) => `
        <div class="section-row" data-id="${section.id}">
          <div class="col">
            <input type="text" class="section-title-input" data-field="title" value="${esc(section.title)}" maxlength="80" aria-label="Section title">
            <input type="text" data-field="subtitle" value="${esc(section.subtitle)}" maxlength="160" placeholder="Subtitle" aria-label="Section subtitle">
          </div>
          <div class="col sort">
            <input type="number" data-field="sort" value="${Number(section.sort)}" aria-label="Order">
          </div>
          <label class="switch">
            <input type="checkbox" data-field="visible" ${section.visible ? 'checked' : ''}> Visible
          </label>
          <span class="badge ${section.is_core ? 'core' : ''}">${section.is_core ? 'Required' : 'Custom'}</span>
          <div class="actions">
            <button class="btn btn-ghost btn-sm" data-action="save">Save</button>
            <button class="btn btn-danger btn-sm" data-action="delete" ${section.is_core ? 'disabled title="Required section"' : ''}>Delete</button>
          </div>
        </div>`)
      .join('');
  }

  document.getElementById('sectionList').addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.section-row');
    if (!row) return;
    const id = Number(row.dataset.id);
    try {
      if (button.dataset.action === 'save') {
        const payload = {
          title: $('[data-field="title"]', row).value,
          subtitle: $('[data-field="subtitle"]', row).value,
          sort: Number($('[data-field="sort"]', row).value) || 0,
          visible: $('[data-field="visible"]', row).checked,
        };
        await api(`/api/admin/sections/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        await loadAll();
        toast('Section saved');
      }
      if (button.dataset.action === 'delete') {
        if (!confirm('Delete this section and all entries inside it?')) return;
        await api(`/api/admin/sections/${id}`, { method: 'DELETE' });
        if (state.currentSectionId === id) state.currentSectionId = null;
        await loadAll();
        toast('Section deleted');
      }
    } catch (error) {
      toast(error.message, true);
    }
  });

  const sectionForm = document.getElementById('sectionForm');
  sectionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/api/admin/sections', {
        method: 'POST',
        body: JSON.stringify({
          title: sectionForm.elements.title.value,
          subtitle: sectionForm.elements.subtitle.value,
        }),
      });
      sectionForm.reset();
      await loadAll();
      toast('Section added');
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- content entries ---------------- */

  function renderContentSelect() {
    const select = document.getElementById('contentSectionSelect');
    if (!state.sections.length) {
      select.innerHTML = '';
      return;
    }
    const options = state.sections
      .map((section) => `<option value="${section.id}" ${section.id === state.currentSectionId ? 'selected' : ''}>${esc(section.title)}</option>`)
      .join('');
    select.innerHTML = options;
    const current = state.sections.find((section) => section.id === state.currentSectionId);
    document.getElementById('contentHint').textContent = current
      ? `${state.entries.filter((entry) => entry.section_id === current.id).length} entries`
      : '';
  }

  function sectionEntries() {
    return state.entries.filter((entry) => entry.section_id === Number(state.currentSectionId));
  }

  function renderEntries() {
    const list = document.getElementById('entryList');
    const entries = sectionEntries();
    if (!entries.length) {
      list.innerHTML = '<p class="empty">No entries in this section yet. Use &ldquo;Add entry&rdquo;.</p>';
      return;
    }
    list.innerHTML = entries
      .map((entry) => {
        const image = entry.image_file_id ? `<img class="thumb" src="/api/files/${entry.image_file_id}" alt="">` : '';
        const tags = entry.tags
          ? entry.tags.split(',').map((tag) => tag.trim()).filter(Boolean).join(', ')
          : '';
        return `
          <div class="entry-row" data-id="${entry.id}">
            ${image}
            <div class="main">
              <div class="entry-title">${esc(entry.title)}</div>
              <div class="entry-sub">${esc([entry.subtitle, entry.period, tags].filter(Boolean).join(' • '))}</div>
            </div>
            <div class="actions">
              <button class="btn btn-ghost btn-sm" data-action="edit">Edit</button>
              <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
            </div>
          </div>`;
      })
      .join('');
  }

  document.getElementById('contentSectionSelect').addEventListener('change', (event) => {
    state.currentSectionId = Number(event.target.value);
    renderContentSelect();
    renderEntries();
  });

  document.getElementById('entryList').addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.entry-row');
    if (!row) return;
    const id = Number(row.dataset.id);
    try {
      if (button.dataset.action === 'edit') {
        const entry = state.entries.find((item) => item.id === id);
        if (entry) openEntryModal(entry);
      }
      if (button.dataset.action === 'delete') {
        if (!confirm('Delete this entry?')) return;
        await api(`/api/admin/entries/${id}`, { method: 'DELETE' });
        await loadAll();
        toast('Entry deleted');
      }
    } catch (error) {
      toast(error.message, true);
    }
  });

  const addEntryButton = document.getElementById('addEntryButton');
  if (addEntryButton) {
    addEntryButton.addEventListener('click', () => {
      if (!state.currentSectionId) return toast('Add a section first.', true);
      openEntryModal();
    });
  }

  /* ---------------- entry modal ---------------- */

  const entryForm = document.getElementById('entryForm');
  const entryModal = document.getElementById('entryModal');

  function openEntryModal(entry = null) {
    state.editingEntryId = entry ? entry.id : null;
    state.entryImageId = entry ? entry.image_file_id || null : null;
    document.getElementById('entryModalTitle').textContent = entry ? 'Edit entry' : 'Add entry';
    entryForm.reset();
    entryForm.elements.id.value = entry ? entry.id : '';
    entryForm.elements.title.value = entry ? entry.title : '';
    entryForm.elements.subtitle.value = entry ? entry.subtitle : '';
    entryForm.elements.period.value = entry ? entry.period : '';
    entryForm.elements.description.value = entry ? entry.description : '';
    entryForm.elements.link.value = entry ? entry.link : '';
    entryForm.elements.tags.value = entry ? entry.tags : '';
    entryForm.elements.status.value = entry ? entry.status || 'published' : 'published';
    entryForm.elements.proficiency.value = entry && entry.proficiency ? entry.proficiency : '';
    entryForm.elements.featured.checked = Boolean(entry && entry.featured);
    document.getElementById('entryImageName').textContent = state.entryImageId ? 'File attached.' : 'No file attached.';
    document.getElementById('entryImageClear').hidden = !state.entryImageId;
    entryModal.hidden = false;
    entryForm.elements.title.focus();
  }

  function closeEntryModal() {
    entryModal.hidden = true;
    state.editingEntryId = null;
    state.entryImageId = null;
  }

  document.getElementById('entryCancel').addEventListener('click', closeEntryModal);

  entryForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const payload = {
      title: form.elements.title.value,
      subtitle: form.elements.subtitle.value,
      period: form.elements.period.value,
      description: form.elements.description.value,
      link: form.elements.link.value,
      tags: form.elements.tags.value,
      status: form.elements.status.value,
      proficiency: form.elements.proficiency.value || null,
      featured: form.elements.featured.checked,
    };
    let imageFileId = state.entryImageId;
    if (form.elements.id.value) {
      const existing = state.entries.find((item) => item.id === Number(form.elements.id.value));
      if (existing) imageFileId = existing.image_file_id || null;
    }
    if (form.elements.entryImageInput && form.elements.entryImageInput.files && form.elements.entryImageInput.files[0]) {
      const uploaded = await uploadFile(form.elements.entryImageInput.files[0]);
      imageFileId = uploaded.id;
    }
    payload.image_file_id = imageFileId;
    try {
      if (form.elements.id.value) {
        await api(`/api/admin/entries/${form.elements.id.value}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        payload.section_id = state.currentSectionId;
        await api('/api/admin/entries', { method: 'POST', body: JSON.stringify(payload) });
      }
      closeEntryModal();
      await loadAll();
      toast('Entry saved');
    } catch (error) {
      toast(error.message, true);
    }
  });

  document.getElementById('entryImageClear').addEventListener('click', () => {
    state.entryImageId = null;
    document.getElementById('entryImageName').textContent = 'No file attached.';
    document.getElementById('entryImageClear').hidden = true;
  });

  /* ---------------- blog posts ---------------- */

  function renderBlogPosts() {
    const list = document.getElementById('blogPostList');
    if (!list) return;
    if (!state.blogPosts.length) {
      list.innerHTML = '<p class="empty">No blog posts yet. Add your first post.</p>';
      return;
    }
    list.innerHTML = state.blogPosts
      .map((post) => `
        <div class="entry-row" data-id="${post.id}">
          <div class="main">
            <div class="entry-title">${esc(post.title)}</div>
            ${post.summary ? `<div class="entry-sub">${esc(post.summary)}</div>` : ''}
            <div class="entry-sub">${new Date(post.created_at).toLocaleString()}${post.published ? ' • published' : ' • draft'}${post.archived ? ' • archived' : ''}</div>
          </div>
          <div class="actions">
            ${post.published ? '' : `<button class="btn btn-ghost btn-sm" data-action="publish">Publish</button>`}
            ${post.archived ? `<button class="btn btn-ghost btn-sm" data-action="unarchive">Unarchive</button>` : ''}
            <button class="btn btn-ghost btn-sm" data-action="edit">Edit</button>
            <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
          </div>
        </div>`)
      .join('');
  }

  document.getElementById('blogPostList').addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.entry-row');
    if (!row) return;
    const id = Number(row.dataset.id);
    try {
      if (button.dataset.action === 'publish') {
        await api(`/api/admin/blog-posts/${id}`, { method: 'PUT', body: JSON.stringify({ published: true }) });
        await loadBlogPosts();
        toast('Blog post published');
      }
      if (button.dataset.action === 'unarchive') {
        await api(`/api/admin/blog-posts/${id}`, { method: 'PUT', body: JSON.stringify({ archived: false }) });
        await loadBlogPosts();
        toast('Blog post unarchived');
      }
      if (button.dataset.action === 'edit') {
        const post = state.blogPosts.find((item) => item.id === id);
        if (post) openBlogModal(post);
      }
      if (button.dataset.action === 'delete') {
        if (!confirm('Delete this blog post?')) return;
        await api(`/api/admin/blog-posts/${id}`, { method: 'DELETE' });
        await loadBlogPosts();
        toast('Blog post deleted');
      }
    } catch (error) {
      toast(error.message, true);
    }
  });

  const blogModal = document.getElementById('blogModal');
  const blogForm = document.getElementById('blogForm');

  function openBlogModal(post = null) {
    document.getElementById('blogModalTitle').textContent = post ? 'Edit blog post' : 'Add blog post';
    blogForm.reset();
    blogForm.elements.id.value = post ? post.id : '';
    blogForm.elements.title.value = post ? post.title : '';
    blogForm.elements.slug.value = post ? post.slug : '';
    blogForm.elements.summary.value = post ? post.summary : '';
    blogForm.elements.body.value = post ? post.body : '';
    blogForm.elements.cover_image.value = post ? post.cover_image : '';
    blogForm.elements.tags.value = post ? post.tags : '';
    blogForm.elements.period.value = '';
    blogForm.elements.published.checked = post ? Boolean(post.published) : false;
    blogModal.hidden = false;
  }

  function closeBlogModal() {
    blogModal.hidden = true;
  }

  document.getElementById('blogCancel').addEventListener('click', closeBlogModal);
  document.getElementById('blogClose').addEventListener('click', closeBlogModal);

  blogForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const payload = {
      title: form.elements.title.value,
      slug: form.elements.slug.value || form.elements.title.value,
      summary: form.elements.summary.value,
      body: form.elements.body.value,
      cover_image: form.elements.cover_image.value,
      tags: form.elements.tags.value,
      published: form.elements.published.checked,
    };
    try {
      if (form.elements.id.value) {
        await api(`/api/admin/blog-posts/${form.elements.id.value}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/api/admin/blog-posts', { method: 'POST', body: JSON.stringify(payload) });
      }
      closeBlogModal();
      await loadBlogPosts();
      toast('Blog post saved');
    } catch (error) {
      toast(error.message, true);
    }
  });

  document.getElementById('addBlogPostButton').addEventListener('click', () => openBlogModal());

  /* ---------------- messages ---------------- */

  function renderMessages() {
    const list = document.getElementById('messageList');
    if (!state.messages.length) {
      list.innerHTML = '<p class="empty">No messages yet.</p>';
      return;
    }
    list.innerHTML = state.messages
      .map((message) => `
        <div class="entry-row" data-id="${message.id}">
          <div class="main">
            <div class="entry-title">${esc(message.subject || message.name)}</div>
            <div class="entry-sub">${esc(message.name)} &lt;${esc(message.email)}&gt; &bull; ${esc(message.subject)}</div>
            <div class="entry-sub">${esc(message.message)}</div>
          </div>
          <div class="actions">
            ${message.read ? '<span class="badge">Read</span>' : `<button class="btn btn-ghost btn-sm" data-action="read">Mark read</button>`}
            <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
          </div>
        </div>`)
      .join('');
  }

  document.getElementById('messageList').addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.entry-row');
    if (!row) return;
    const id = Number(row.dataset.id);
    try {
      if (button.dataset.action === 'read') {
        await api(`/api/admin/messages/${id}/read`, { method: 'PUT' });
        await loadMessages();
      }
      if (button.dataset.action === 'delete') {
        if (!confirm('Delete this message?')) return;
        await api(`/api/admin/messages/${id}`, { method: 'DELETE' });
        await loadMessages();
      }
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- files ---------------- */

  function renderFiles() {
    const list = document.getElementById('fileList');
    if (!state.files.length) {
      list.innerHTML = '<p class="empty">No files uploaded yet.</p>';
      return;
    }
    list.innerHTML = state.files
      .map((file) => `
        <div class="entry-row" data-id="${file.id}">
          <div class="main">
            <div class="entry-title">${esc(file.name)}</div>
            <div class="entry-sub">${esc(file.mime)} • ${bytes(file.size)}</div>
          </div>
          <div class="actions">
            <a class="btn btn-ghost btn-sm" href="/api/files/${file.id}" target="_blank" rel="noopener">View</a>
            <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
          </div>
        </div>`)
      .join('');
  }

  document.getElementById('fileList').addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.entry-row');
    if (!row) return;
    const id = Number(row.dataset.id);
    try {
      if (button.dataset.action === 'delete') {
        if (!confirm('Delete this file? It is removed from the profile, entries and resume.')) return;
        await api(`/api/admin/files/${id}`, { method: 'DELETE' });
        await loadAll();
        toast('File deleted');
      }
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- settings / password ---------------- */

  const passwordForm = document.getElementById('passwordForm');
  passwordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const errorEl = document.getElementById('passwordError');
    if (form.elements.newPassword.value !== form.elements.repeatPassword.value) {
      errorEl.textContent = 'The new passwords do not match.';
      errorEl.hidden = false;
      return;
    }
    try {
      await api('/api/auth/password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: form.elements.currentPassword.value,
          newPassword: form.elements.newPassword.value,
        }),
      });
      toast('Password updated');
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.hidden = false;
    }
  });

  /* ---------------- backup restore ---------------- */

  const restoreInput = document.getElementById('restoreInput');
  restoreInput.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read the file.'));
        reader.readAsText(file);
      });
      await api('/api/admin/restore', { method: 'POST', body: JSON.stringify(JSON.parse(text)) });
      await loadAll();
      toast('Backup restored');
    } catch (error) {
      toast(error.message, true);
    } finally {
      event.target.value = '';
    }
  });

  /* ---------------- boot ---------------- */

  $$('.side-link').forEach((link) => {
    link.addEventListener('click', () => switchView(link.dataset.view));
  });

  (async function boot() {
    try {
      await api('/api/auth/me');
      await showDashboard();
    } catch (error) {
      showLogin();
    }
  })();
})();
