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
    user: null,
    currentSectionId: null,
    entrySectionId: null,
    editingEntryId: null,
    entryImageId: null,
  };

  const el = {
    loginView: $('#loginView'),
    dashView: $('#dashView'),
    loginForm: $('#loginForm'),
    loginError: $('#loginError'),
    loginButton: $('#loginButton'),
    banner: $('#passwordBanner'),
    toast: $('#toast'),
    saveState: $('#saveState'),
    viewTitle: $('#viewTitle'),
    viewHint: $('#viewHint'),
    profileForm: $('#profileForm'),
    sectionList: $('#sectionList'),
    sectionForm: $('#sectionForm'),
    entryList: $('#entryList'),
    contentSectionSelect: $('#contentSectionSelect'),
    fileList: $('#fileList'),
    messageList: $('#messageList'),
    entryModal: $('#entryModal'),
    entryForm: $('#entryForm'),
    entryModalTitle: $('#entryModalTitle'),
    entryImageName: $('#entryImageName'),
    entryImageClear: $('#entryImageClear'),
    avatarPreview: $('#avatarPreview'),
    resumeLine: $('#resumeLine'),
    resumeView: $('#resumeView'),
    resumeRemove: $('#resumeRemove'),
    passwordForm: $('#passwordForm'),
    passwordError: $('#passwordError'),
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
    el.toast.textContent = message;
    el.toast.classList.toggle('error', isError);
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2600);
  }

  function setSaving(message) {
    el.saveState.textContent = message || '';
    if (message) {
      clearTimeout(setSaving.timer);
      setSaving.timer = setTimeout(() => (el.saveState.textContent = ''), 2600);
    }
  }

  /* ---------------- API ---------------- */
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
    el.dashView.hidden = true;
    el.loginView.hidden = false;
    $('#loginPass').value = '';
  }

  async function showDashboard() {
    el.loginView.hidden = true;
    el.dashView.hidden = false;
    await loadAll();
  }

  function switchView(name) {
    $$('.view').forEach((view) => view.classList.toggle('active', view.dataset.viewPanel === name));
    $$('.side-link').forEach((link) => link.classList.toggle('active', link.dataset.view === name));
    const [title, hint] = VIEW_META[name] || ['Dashboard', ''];
    el.viewTitle.textContent = title;
    el.viewHint.textContent = hint;
    el.sidebarClose?.();

    // Special handling for blog view - render blog posts
    if (name === 'blog') {
      renderBlogPosts();
    }
  }

  /* ---------------- data ---------------- */
  async function loadAll() {
    try {
      const data = await api('/api/admin/overview');
      state.profile = data.profile;
      state.sections = data.sections;
      state.entries = data.entries;
      state.blogPosts = data.blogPosts || [];
      state.files = data.files;
      state.user = data.user;
      loadMessages();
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

  function renderUser() {
    $('#signedInUser').textContent = state.user?.username || '-';
    $('#settingsUser').textContent = state.user?.username || '-';
    $('#brandName').textContent = state.profile?.full_name || 'Portfolio';
    el.banner.hidden = Boolean(state.user?.passwordChanged);
  }

  /* ---------------- profile ---------------- */
  function fillProfileForm() {
    const form = el.profileForm;
    const profile = state.profile || {};
    for (const field of form.elements) {
      if (!field.name) continue;
      field.value = profile[field.name] ?? '';
    }
    const avatar = profile.avatar_file_id ? `/api/files/${profile.avatar_file_id}` : '/assets/avatar.svg';
    el.avatarPreview.src = avatar;

    if (profile.resume_file_id) {
      const file = state.files.find((item) => item.id === profile.resume_file_id);
      el.resumeLine.textContent = `Current resume: ${file?.name || 'resume file'}`;
      el.resumeView.href = `/api/files/${profile.resume_file_id}`;
      el.resumeView.hidden = false;
      el.resumeRemove.hidden = false;
    } else {
      el.resumeLine.textContent = 'No resume uploaded yet.';
      el.resumeView.hidden = true;
      el.resumeRemove.hidden = true;
    }
  }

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

  el.profileForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const payload = {};
    for (const field of form.elements) {
      if (field.name) payload[field.name] = field.value;
    }
    payload.avatar_file_id = state.profile?.avatar_file_id ?? null;
    payload.resume_file_id = state.profile?.resume_file_id ?? null;

    try {
      const result = await api('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      state.profile = result.profile;
      $('#brandName').textContent = state.profile.full_name || 'Portfolio';
      setSaving('Profile saved');
      toast('Profile saved');
    } catch (error) {
      toast(error.message, true);
    }
  });

  $('#avatarInput').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadFile(file);
      state.profile.avatar_file_id = uploaded.id;
      el.avatarPreview.src = uploaded.url;
      const payload = { ...state.profile };
      const result = await api('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      state.profile = result.profile;
      await loadAll();
      toast('Avatar updated');
    } catch (error) {
      toast(error.message, true);
    } finally {
      event.target.value = '';
    }
  });

  $('#avatarReset').addEventListener('click', async () => {
    try {
      state.profile.avatar_file_id = null;
      const result = await api('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({ ...state.profile, avatar_file_id: null }),
      });
      state.profile = result.profile;
      el.avatarPreview.src = '/assets/avatar.svg';
      await loadAll();
      toast('Avatar reset to the illustration');
    } catch (error) {
      toast(error.message, true);
    }
  });

  $('#resumeInput').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadFile(file);
      const result = await api('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({ ...state.profile, resume_file_id: uploaded.id }),
      });
      state.profile = result.profile;
      await loadAll();
      toast('Resume uploaded');
    } catch (error) {
      toast(error.message, true);
    } finally {
      event.target.value = '';
    }
  });

  el.resumeRemove.addEventListener('click', async () => {
    if (!confirm('Remove the current resume?')) return;
    try {
      const result = await api('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({ ...state.profile, resume_file_id: null }),
      });
      state.profile = result.profile;
      await loadAll();
      toast('Resume removed');
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- blog posts ---------------- */
  async function renderBlogPosts() {
    try {
      const data = await api('/api/admin/blog-posts');
      renderBlogPostList(data.blogPosts || []);
    } catch (error) {
      blogToast(error.message, true);
    }
  }

  function blogToast(message, isError = false) {
    const toastEl = document.getElementById('toast');
    if (toastEl) {
      toastEl.textContent = message;
      toastEl.classList.toggle('error', isError);
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
    }
  }

  /* Replace the existing message click with expanded handler */
  el.messageList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.closest('.entry-row').dataset.id);
    try {
      if (button.dataset.action === 'read') {
        await api(`/api/admin/messages/${id}/read`, { method: 'PUT' });
      }
      if (button.dataset.action === 'delete') {
        if (!confirm('Delete this message?')) return;
        await api(`/api/admin/messages/${id}`, { method: 'DELETE' });
      }
      await loadMessages();
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* Replace the existing add entry button handler to also handle blog posts section */
  const VIEW_META = {
    profile: ['Profile', 'Your name, details and resume.'],
    content: ['Content', 'Add, edit and delete portfolio entries.'],
    sections: ['Sections', 'Add, rename, hide or remove sections.'],
    files: ['Files & backup', 'Manage uploads and copy your data.'],
    blog: ['Blog', 'Add and manage technical articles.'],
    messages: ['Messages', 'Contact form submissions.'],
    settings: ['Settings', 'Password and account.'],
  };
    if (!state.sections.length) {
      el.sectionList.innerHTML = '<p class="empty">No sections yet.</p>';
      return;
    }

    el.sectionList.innerHTML = state.sections
      .map(
        (section) => `
        <div class="section-row" data-id="${section.id}">
          <div class="col">
            <input type="text" class="section-title-input" data-field="title" value="${esc(section.title)}" maxlength="80" aria-label="Section title">
            <input type="text" data-field="subtitle" value="${esc(section.subtitle)}" maxlength="160" placeholder="Subtitle" aria-label="Section subtitle">
          </div>
          <div class="col sort">
            <input type="number" data-field="sort" value="${Number(section.sort)}" aria-label="Order">
          </div>
          <label class="switch">
            <input type="checkbox" data-field="visible" ${section.visible ? 'checked' : ''}>
            Visible
          </label>
          <span class="badge ${section.is_core ? 'core' : ''}">${section.is_core ? 'Required' : 'Custom'}</span>
          <div class="actions">
            <button class="btn btn-ghost btn-sm" data-action="save">Save</button>
            <button class="btn btn-danger btn-sm" data-action="delete" ${section.is_core ? 'disabled title="Required section"' : ''}>Delete</button>
          </div>
        </div>`,
      )
      .join('');
  }

  /* ---------------- blog posts ---------------- */
  async function renderBlogPosts() {
    try {
      const data = await api('/api/admin/blog-posts');
      renderBlogPostList(data.blogPosts || []);
    } catch (error) {
      blogToast(error.message, true);
    }
  }

  function renderBlogPostList(posts) {
    if (!posts.length) {
      el.messageList.innerHTML = '<p class="empty">No blog posts yet. Add your first post.</p>';
      return;
    }
    el.messageList.innerHTML = posts
      .map((post) => `
        <div class="entry-row" data-id="${post.id}">
          <div class="main">
            <div class="entry-title">${esc(post.title)}</div>
            ${post.summary ? `<div class="entry-sub">${esc(post.summary)}</div>` : ''}
            ${post.tags ? `<div class="tag-row">${post.tags.split(',').map((tag) => `<span class="tag">${esc(tag.trim())}</span>`).join('')}</div>` : ''}
            <div class="entry-sub">${new Date(post.created_at).toLocaleString()}${post.published ? ' • published' : ' • draft'}</div>
          </div>
          <div class="actions">
            ${post.published ? '' : `<button class="btn btn-ghost btn-sm" data-action="unpublish">Publish</button>`}
            <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
          </div>
        </div>`)
      .join('');
  }

  el.messageList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.closest('.entry-row').dataset.id);

    if (button.dataset.action === 'read') {
      await api(`/api/admin/messages/${id}/read`, { method: 'PUT' });
    }
    if (button.dataset.action === 'delete') {
      if (!confirm('Delete this message?')) return;
      await api(`/api/admin/messages/${id}`, { method: 'DELETE' });
    }
    if (button.dataset.action === 'edit') {
      const post = state.blogPosts.find((item) => item.id === id);
      if (post) openBlogPostModal(post);
    }
    if (button.dataset.action === 'delete-blog') {
      if (!confirm('Delete this blog post?')) return;
      try {
        await api(`/api/admin/blog-posts/${id}`, { method: 'DELETE' });
        await renderBlogPosts();
        toast('Blog post deleted');
      } catch (error) {
        toast(error.message, true);
      }
    }
    if (button.dataset.action === 'unpublish') {
      try {
        await api(`/api/admin/blog-posts/${id}`, {
          method: 'PUT',
          body: JSON.stringify({ published: true }),
        });
        await renderBlogPosts();
        toast('Blog post published');
      } catch (error) {
        toast(error.message, true);
      }
    }
    await loadMessages();
  });

  function openBlogPostModal(post = null) {
    state.editingEntryId = post?.id || null;
    el.entryModalTitle.textContent = post ? 'Edit blog post' : 'Add blog post';
    el.entryForm.reset();
    el.entryForm.elements.id.value = post?.id || '';
    if (post) {
      el.entryForm.elements.title.value = post.title || '';
      el.entryForm.elements.subtitle.value = post.slug || '';
      el.entryForm.elements.period.value = post.summary || '';
      el.entryForm.elements.description.value = post.body || '';
      el.entryForm.elements.link.value = post.cover_image || '';
      el.entryForm.elements.tags.value = post.tags || '';
    }
    updateEntryImageLabel(post);
    el.entryModal.hidden = false;
    el.entryForm.elements.title.focus();
  }

  function updateEntryImageLabel(entry) {
    if (state.entryImageId) {
      const file = state.files.find((item) => item.id === state.entryImageId);
      el.entryImageName.textContent = file ? `Attached: ${file.name}` : 'File attached.';
      el.entryImageClear.hidden = false;
    } else {
      el.entryImageName.textContent = 'No file attached.';
      el.entryImageClear.hidden = true;
    }
  }

  function closeEntryModal() {
    el.entryModal.hidden = true;
    state.editingEntryId = null;
    state.entryImageId = null;
  }

  /* Replace the existing blog entries click handler with blog posts handler */
  el.messageList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.closest('.entry-row').dataset.id);

    if (button.dataset.action === 'edit') {
      const post = state.blogPosts.find((item) => item.id === id);
      if (post) openBlogPostModal(post);
    }

    if (button.dataset.action === 'delete') {
      if (!confirm('Delete this message?')) return;
      await api(`/api/admin/messages/${id}`, { method: 'DELETE' });
    }
    if (button.dataset.action === 'delete-blog') {
      if (!confirm('Delete this blog post?')) return;
      try {
        await api(`/api/admin/blog-posts/${id}`, { method: 'DELETE' });
        await renderBlogPosts();
        toast('Blog post deleted');
      } catch (error) {
        toast(error.message, true);
      }
    }
    if (button.dataset.action === 'unpublish') {
      try {
        await api(`/api/admin/blog-posts/${id}`, {
          method: 'PUT',
          body: JSON.stringify({ published: true }),
        });
        await renderBlogPosts();
        toast('Blog post published');
      } catch (error) {
        toast(error.message, true);
      }
    }
    await loadMessages();
  });

  /* Add blog post add button */
  $('#addEntryButton').addEventListener('click', () => {
    if (!state.currentSectionId) return toast('Add a section first.', true);
    openEntryModal();
  });
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.section-row');
    const id = Number(row.dataset.id);

    if (button.dataset.action === 'save') {
      const payload = {
        title: $('[data-field="title"]', row).value,
        subtitle: $('[data-field="subtitle"]', row).value,
        sort: Number($('[data-field="sort"]', row).value) || 0,
        visible: $('[data-field="visible"]', row).checked,
      };
      try {
        await api(`/api/admin/sections/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        await loadAll();
        toast('Section saved');
      } catch (error) {
        toast(error.message, true);
      }
    }

    if (button.dataset.action === 'delete') {
      if (!confirm('Delete this section and all entries inside it?')) return;
      try {
        await api(`/api/admin/sections/${id}`, { method: 'DELETE' });
        if (state.currentSectionId === id) state.currentSectionId = null;
        await loadAll();
        toast('Section deleted');
      } catch (error) {
        toast(error.message, true);
      }
    }
  });

  el.sectionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    try {
      await api('/api/admin/sections', {
        method: 'POST',
        body: JSON.stringify({
          title: form.elements.title.value,
          subtitle: form.elements.subtitle.value,
        }),
      });
      form.reset();
      await loadAll();
      toast('Section added');
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- entries ---------------- */
  function renderContentSelect() {
    const options = state.sections
      .map(
        (section) =>
          `<option value="${section.id}" ${section.id === state.currentSectionId ? 'selected' : ''}>${esc(section.title)}</option>`,
      )
      .join('');
    el.contentSectionSelect.innerHTML = options;
    const current = state.sections.find((section) => section.id === state.currentSectionId);
    $('#contentHint').textContent = current
      ? `${state.entries.filter((entry) => entry.section_id === current.id).length} entries`
      : '';
  }

  function sectionEntries() {
    return state.entries.filter((entry) => entry.section_id === Number(state.currentSectionId));
  }

  function renderEntries() {
    const entries = sectionEntries();
    if (!entries.length) {
      el.entryList.innerHTML = '<p class="empty">No entries in this section yet. Use &ldquo;Add entry&rdquo;.</p>';
      return;
    }

    el.entryList.innerHTML = entries
      .map((entry) => {
        const image = entry.image_file_id
          ? `<img class="thumb" src="/api/files/${entry.image_file_id}" alt="">`
          : '';
        const tags = entry.tags
          ? entry.tags.split(',').map((tag) => tag.trim()).filter(Boolean).join(', ')
          : '';
        return `
          <div class="entry-row" data-id="${entry.id}">
            ${image}
            <div class="main">
              <div class="entry-title">${esc(entry.title)}</div>
              <div class="entry-sub">
                ${esc([entry.subtitle, entry.period, tags].filter(Boolean).join(' • '))}
              </div>
            </div>
            <div class="actions">
              <button class="btn btn-ghost btn-sm" data-action="edit">Edit</button>
              <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
            </div>
          </div>`;
      })
      .join('');
  }

  el.contentSectionSelect.addEventListener('change', (event) => {
    state.currentSectionId = Number(event.target.value);
    renderContentSelect();
    renderEntries();
  });

  el.entryList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.closest('.entry-row').dataset.id);

    if (button.dataset.action === 'edit') {
      const entry = state.entries.find((item) => item.id === id);
      if (entry) openEntryModal(entry);
    }

    if (button.dataset.action === 'delete') {
      if (!confirm('Delete this entry?')) return;
      try {
        await api(`/api/admin/entries/${id}`, { method: 'DELETE' });
        await loadAll();
        toast('Entry deleted');
      } catch (error) {
        toast(error.message, true);
      }
    }
  });

  function openEntryModal(entry = null) {
    if (state.currentSectionId && state.sections.find(s => s.slug === 'blog')) {
      // If current section is blog, open blog post modal
      state.editingEntryId = entry?.id || null;
      el.entryModalTitle.textContent = entry ? 'Edit blog post' : 'Add blog post';
      el.entryForm.reset();
      el.entryForm.elements.id.value = entry?.id || '';
      if (entry) {
        el.entryForm.elements.title.value = entry.title || '';
        el.entryForm.elements.subtitle.value = entry.slug || '';
        el.entryForm.elements.period.value = entry.summary || '';
        el.entryForm.elements.description.value = entry.body || '';
        el.entryForm.elements.link.value = entry.cover_image || '';
        el.entryForm.elements.tags.value = entry.tags || '';
      }
      updateEntryImageLabel(entry);
      el.entryModal.hidden = false;
      el.entryForm.elements.title.focus();
    } else {
      state.editingEntryId = entry?.id || null;
      state.entrySectionId = state.currentSectionId;
      state.entryImageId = entry?.image_file_id || null;
      el.entryModalTitle.textContent = entry ? 'Edit entry' : 'Add entry';
      el.entryForm.reset();
      el.entryForm.elements.id.value = entry?.id || '';
      if (entry) {
        el.entryForm.elements.title.value = entry.title || '';
        el.entryForm.elements.subtitle.value = entry.subtitle || '';
        el.entryForm.elements.period.value = entry.period || '';
        el.entryForm.elements.description.value = entry.description || '';
        el.entryForm.elements.link.value = entry.link || '';
        el.entryForm.elements.tags.value = entry.tags || '';
      }
      updateEntryImageLabel(entry);
      el.entryModal.hidden = false;
      el.entryForm.elements.title.focus();
    }
  }

  function updateEntryImageLabel(entry) {
    if (state.entryImageId) {
      const file = state.files.find((item) => item.id === state.entryImageId);
      el.entryImageName.textContent = file ? `Attached: ${file.name}` : 'File attached.';
      el.entryImageClear.hidden = false;
    } else {
      el.entryImageName.textContent = 'No file attached.';
      el.entryImageClear.hidden = true;
    }
  }

  function closeEntryModal() {
    el.entryModal.hidden = true;
    state.editingEntryId = null;
    state.entryImageId = null;
  }

  $('#addEntryButton').addEventListener('click', () => {
    if (!state.currentSectionId) return toast('Add a section first.', true);
    openEntryModal();
  });

  $('#entryClose').addEventListener('click', closeEntryModal);
  $('#entryCancel').addEventListener('click', closeEntryModal);
  el.entryModal.addEventListener('click', (event) => {
    if (event.target === el.entryModal) closeEntryModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !el.entryModal.hidden) closeEntryModal();
  });

  $('#entryImageInput').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadFile(file);
      state.entryImageId = uploaded.id;
      state.files.unshift(uploaded);
      updateEntryImageLabel();
      toast('File uploaded');
    } catch (error) {
      toast(error.message, true);
    } finally {
      event.target.value = '';
    }
  });

  el.entryImageClear.addEventListener('click', () => {
    state.entryImageId = null;
    updateEntryImageLabel();
  });

  el.entryForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;

    // Determine if this is a blog post form
    const isBlog = state.currentSectionId && state.sections.find(s => s.slug === 'blog');

    const payload = {
      title: form.elements.title.value,
      subtitle: form.elements.subtitle.value,
      period: form.elements.period.value,
      description: form.elements.description.value,
      link: form.elements.link.value,
      tags: form.elements.tags.value,
    };

    try {
      if (isBlog && state.editingEntryId) {
        // Update blog post
        await api(`/api/admin/blog-posts/${state.editingEntryId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else if (isBlog) {
        // Add blog post - need section_id too, use first blog section
        const blogSection = state.sections.find(s => s.slug === 'blog');
        if (!blogSection) return toast('No blog section configured.', true);
        payload.section_id = blogSection.id;
        await api('/api/admin/blog-posts', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      } else if (state.editingEntryId) {
        // Update entry
        await api(`/api/admin/entries/${state.editingEntryId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        // Add entry
        await api('/api/admin/entries', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      closeEntryModal();
      await loadAll();
      toast('Entry saved');
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- messages ---------------- */
  async function loadMessages() {
    try {
      const data = await api('/api/admin/messages');
      state.messages = data.messages || [];
      renderMessages();
    } catch (error) {
      /* ignore */
    }
  }

  function renderMessages() {
    if (!state.messages.length) {
      el.messageList.innerHTML = '<p class="empty">No messages yet.</p>';
      return;
    }
    el.messageList.innerHTML = state.messages
      .map((msg) => {
        const date = msg.created_at ? new Date(msg.created_at).toLocaleString() : '';
        return `
          <div class="entry-row" data-id="${msg.id}">
            <div class="main">
              <div class="entry-title">${esc(msg.name)} &lt;${esc(msg.email)}&gt;${msg.subject ? ` — ${esc(msg.subject)}` : ''}</div>
              <div class="entry-sub">${esc(msg.message)}</div>
              <div class="entry-sub">${esc(date)}${msg.read ? ' • read' : ' • new'}</div>
            </div>
            <div class="actions">
              ${msg.read ? '' : `<button class="btn btn-ghost btn-sm" data-action="read">Mark read</button>`}
              <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
            </div>
          </div>`;
      })
      .join('');
  }

  el.messageList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.closest('.entry-row').dataset.id);
    try {
      if (button.dataset.action === 'read') {
        await api(`/api/admin/messages/${id}/read`, { method: 'PUT' });
      }
      if (button.dataset.action === 'delete') {
        if (!confirm('Delete this message?')) return;
        await api(`/api/admin/messages/${id}`, { method: 'DELETE' });
      }
      await loadMessages();
    } catch (error) {
      toast(error.message, true);
    }
  });

  /* ---------------- files ---------------- */
  function renderFiles() {
    if (!state.files.length) {
      el.fileList.innerHTML = '<p class="empty">No files uploaded yet.</p>';
      return;
    }

    el.fileList.innerHTML = state.files
      .map((file) => {
        const date = file.created_at ? new Date(file.created_at).toLocaleDateString() : '';
        const isImage = (file.mime || '').startsWith('image/');
        return `
          <div class="file-row" data-id="${file.id}">
            ${isImage ? `<img class="thumb" src="/api/files/${file.id}" alt="">` : ''}
            <div class="main">
              <div class="entry-title">${esc(file.name)}</div>
              <div class="entry-sub">${esc(file.mime)} • ${bytes(file.size)} • ${esc(date)}</div>
            </div>
            <div class="actions">
              <a class="btn btn-ghost btn-sm" href="/api/files/${file.id}" target="_blank" rel="noopener">Open</a>
              <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
            </div>
          </div>`;
      })
      .join('');
  }

  el.fileList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action="delete"]');
    if (!button) return;
    const id = Number(button.closest('.file-row').dataset.id);
    if (!confirm('Delete this file? Any entry that uses it will lose the file.')) return;
    try {
      await api(`/api/admin/files/${id}`, { method: 'DELETE' });
      await loadAll();
      toast('File deleted');
    } catch (error) {
      toast(error.message, true);
    }
  });

  $('#restoreInput').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const backup = JSON.parse(text);
      if (!confirm('Restoring replaces all current data. Continue?')) return;
      await api('/api/admin/restore', { method: 'POST', body: JSON.stringify(backup) });
      await loadAll();
      toast('Backup restored');
    } catch (error) {
      toast(error.message || 'Could not restore this file.', true);
    } finally {
      event.target.value = '';
    }
  });

  /* ---------------- password ---------------- */
  el.passwordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    el.passwordError.hidden = true;
    const current = form.elements.currentPassword.value;
    const next = form.elements.newPassword.value;
    const repeat = form.elements.repeatPassword.value;

    if (next !== repeat) {
      el.passwordError.textContent = 'The new passwords do not match.';
      el.passwordError.hidden = false;
      return;
    }

    try {
      await api('/api/auth/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      form.reset();
      state.user.passwordChanged = true;
      el.banner.hidden = true;
      toast('Password updated');
    } catch (error) {
      el.passwordError.textContent = error.message;
      el.passwordError.hidden = false;
    }
  });

  /* ---------------- session ---------------- */
  el.loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    el.loginError.hidden = true;
    el.loginButton.disabled = true;
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username: $('#loginUser').value,
          password: $('#loginPass').value,
        }),
      });
      await showDashboard();
      toast('Welcome back');
    } catch (error) {
      el.loginError.textContent = error.message;
      el.loginError.hidden = false;
    } finally {
      el.loginButton.disabled = false;
    }
  });

  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST', body: '{}' });
    } catch (error) {
      /* ignore network errors on logout */
    }
    showLogin();
  }

  $('#logoutButton').addEventListener('click', logout);
  $('#logoutButton2').addEventListener('click', logout);

  /* ---------------- navigation ---------------- */
  $$('[data-view]').forEach((button) => {
    button.addEventListener('click', () => switchView(button.dataset.view));
  });

  $('#addEntryButton').addEventListener('click', () => {
    if (!state.currentSectionId) return toast('Add a section first.', true);
    openEntryModal();
  });

  $('#addBlogPostButton').addEventListener('click', () => {
    openEntryModal();
  });

  const sidebar = $('#sidebar');
  const menuButton = $('#menuButton');
  el.sidebarClose = () => {
    sidebar.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  };

  menuButton.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });

  /* ---------------- boot ---------------- */
  (async function boot() {
    try {
      const session = await api('/api/auth/me');
      state.user = session.user;
      el.loginView.hidden = true;
      el.dashView.hidden = false;
      await loadAll();
    } catch (error) {
      showLogin();
    }
  })();
})();
