/* Social Hub — a browser-only social media manager.
 * All data lives in localStorage. No backend required.
 */
(() => {
  'use strict';

  // ---------- Platforms ----------
  const PLATFORMS = {
    x:         { name: 'X / Twitter', color: '#111111', limit: 280,   intent: t => `https://x.com/intent/post?text=${encodeURIComponent(t)}` },
    linkedin:  { name: 'LinkedIn',    color: '#0a66c2', limit: 3000,  intent: t => `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(t)}` },
    instagram: { name: 'Instagram',   color: '#d62976', limit: 2200,  intent: () => 'https://www.instagram.com/' },
    facebook:  { name: 'Facebook',    color: '#1877f2', limit: 63206, intent: () => 'https://www.facebook.com/' },
    threads:   { name: 'Threads',     color: '#333333', limit: 500,   intent: t => `https://www.threads.net/intent/post?text=${encodeURIComponent(t)}` },
    tiktok:    { name: 'TikTok',      color: '#ee1d52', limit: 2200,  intent: () => 'https://www.tiktok.com/upload' },
    youtube:   { name: 'YouTube',     color: '#ff0000', limit: 5000,  intent: () => 'https://studio.youtube.com/' },
    pinterest: { name: 'Pinterest',   color: '#e60023', limit: 500,   intent: () => 'https://www.pinterest.com/pin-builder/' },
    bluesky:   { name: 'Bluesky',     color: '#1185fe', limit: 300,   intent: t => `https://bsky.app/intent/compose?text=${encodeURIComponent(t)}` },
  };

  // ---------- Storage ----------
  const KEY = 'socialhub.v1';
  const AI_KEY = 'socialhub.aikey';
  const blank = () => ({ accounts: [], posts: [], ideas: [] });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...blank(), ...JSON.parse(raw) } : blank();
    } catch { return blank(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast('Could not save (storage unavailable)'); }
  }

  let state = load();
  const ui = { selected: new Set(), editingId: null, queueStatus: 'scheduled', calMonth: startOfMonth(new Date()) };

  // ---------- Helpers ----------
  const $ = s => document.querySelector(s);
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const account = id => state.accounts.find(a => a.id === id);
  function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
  function fmt(iso) {
    if (!iso) return 'No date';
    return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }
  function toLocalInput(d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function chip(acc) {
    if (!acc) return '<span class="chip" style="background:#888">removed</span>';
    const p = PLATFORMS[acc.platform];
    return `<span class="chip" style="background:${p.color}">${esc(p.name)} · ${esc(acc.handle)}</span>`;
  }
  function fullText(post) {
    return post.tags ? `${post.text}\n\n${post.tags}` : post.text;
  }
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  // ---------- Navigation ----------
  function show(view) {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
    render();
  }
  document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));

  // ---------- Render ----------
  function render() {
    renderDashboard();
    renderPicker();
    renderLimits();
    renderPreviews();
    renderQueue();
    renderCalendar();
    renderAccounts();
    renderIdeas();
  }

  function postItem(post, opts = {}) {
    const chips = post.accountIds.map(id => chip(account(id))).join(' ');
    const img = post.media ? ' · 🖼 image' : '';
    let btns = '';
    if (!opts.compact) {
      btns = `<div class="btns">
        ${post.status !== 'published' ? `<button class="btn small" data-act="publish" data-id="${post.id}">Post now</button>` : ''}
        <button class="btn ghost small" data-act="edit" data-id="${post.id}">Edit</button>
        <button class="btn ghost small" data-act="dup" data-id="${post.id}">Duplicate</button>
        <button class="btn ghost small danger" data-act="del" data-id="${post.id}">Delete</button>
      </div>`;
    }
    return `<li class="post-item">
      <div class="body">
        <div class="text">${esc(fullText(post))}</div>
        <div class="meta">${chips}<span>${post.status === 'published' ? 'Posted ' + fmt(post.publishedAt) : fmt(post.scheduledAt)}${img}</span></div>
      </div>${btns}</li>`;
  }

  function renderDashboard() {
    const now = Date.now();
    const scheduled = state.posts.filter(p => p.status === 'scheduled');
    const weekAhead = scheduled.filter(p => new Date(p.scheduledAt) - now < 7 * 864e5).length;
    const stats = [
      ['Connected accounts', state.accounts.length],
      ['Scheduled posts', scheduled.length],
      ['Due in next 7 days', weekAhead],
      ['Drafts', state.posts.filter(p => p.status === 'draft').length],
      ['Published', state.posts.filter(p => p.status === 'published').length],
    ];
    $('#stats').innerHTML = stats.map(([l, n]) => `<div class="stat"><div class="num">${n}</div><div class="lbl">${l}</div></div>`).join('');

    const next = scheduled.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).slice(0, 5);
    $('#upNext').innerHTML = next.length ? next.map(p => postItem(p, { compact: true })).join('') : '<li class="empty">Nothing scheduled yet. Head to Compose.</li>';

    const counts = {};
    state.posts.forEach(p => p.accountIds.forEach(id => {
      const a = account(id); if (a) counts[a.platform] = (counts[a.platform] || 0) + 1;
    }));
    const max = Math.max(1, ...Object.values(counts));
    const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    $('#platformBars').innerHTML = rows.length ? rows.map(([k, n]) => `
      <div class="bar-row"><span class="name">${esc(PLATFORMS[k].name)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${(n / max) * 100}%;background:${PLATFORMS[k].color}"></div></div>
        <span>${n}</span></div>`).join('') : '<p class="empty">No posts yet.</p>';
  }

  function renderPicker() {
    const el = $('#accountPicker');
    if (!state.accounts.length) {
      el.innerHTML = '<span class="muted">No accounts yet — add one under Accounts.</span>';
      return;
    }
    el.innerHTML = state.accounts.map(a => `<button class="pick ${ui.selected.has(a.id) ? 'on' : ''}" data-id="${a.id}">${esc(PLATFORMS[a.platform].name)} · ${esc(a.handle)}</button>`).join('');
  }
  $('#accountPicker').addEventListener('click', e => {
    const b = e.target.closest('.pick'); if (!b) return;
    ui.selected.has(b.dataset.id) ? ui.selected.delete(b.dataset.id) : ui.selected.add(b.dataset.id);
    renderPicker(); renderLimits(); renderPreviews();
  });

  function draftFromForm() {
    return {
      text: $('#postText').value.trim(),
      tags: $('#postTags').value.trim(),
      media: $('#postMedia').value.trim(),
      scheduledAt: $('#postDate').value ? new Date($('#postDate').value).toISOString() : '',
      accountIds: [...ui.selected],
    };
  }

  function renderLimits() {
    const len = fullText(draftFromForm()).length;
    const platforms = [...new Set([...ui.selected].map(id => account(id)?.platform).filter(Boolean))];
    $('#limits').innerHTML = `<span>${len} characters</span>` + platforms.map(k => {
      const lim = PLATFORMS[k].limit;
      return `<span class="${len > lim ? 'over' : ''}">${esc(PLATFORMS[k].name)}: ${lim - len} left</span>`;
    }).join('');
  }

  function renderPreviews() {
    const d = draftFromForm();
    const accs = d.accountIds.map(account).filter(Boolean);
    if (!accs.length) { $('#previews').innerHTML = '<p class="empty">Pick an account to see a preview.</p>'; return; }
    const text = fullText(d) || 'Your post will appear here…';
    $('#previews').innerHTML = accs.map(a => {
      const p = PLATFORMS[a.platform];
      const shown = text.length > p.limit ? text.slice(0, p.limit) + '…' : text;
      return `<div class="preview">
        <div class="who"><span class="avatar" style="background:${p.color}">${esc(a.handle.replace('@', '').charAt(0).toUpperCase() || '?')}</span>
          <span>${esc(a.handle)}</span><span class="muted">· ${esc(p.name)}</span></div>
        <div class="text">${esc(shown)}</div>
        ${d.media ? `<img src="${esc(d.media)}" alt="" onerror="this.remove()">` : ''}
      </div>`;
    }).join('');
  }
  ['#postText', '#postTags', '#postMedia'].forEach(s => $(s).addEventListener('input', () => { renderLimits(); renderPreviews(); }));

  function resetComposer() {
    ui.editingId = null;
    ui.selected.clear();
    $('#postText').value = ''; $('#postTags').value = ''; $('#postMedia').value = '';
    $('#postDate').value = toLocalInput(new Date(Date.now() + 3600e3));
    $('#composeTitle').textContent = 'Compose';
  }

  function savePost(status) {
    const d = draftFromForm();
    if (!d.text) return toast('Write something first');
    if (!d.accountIds.length) return toast('Pick at least one account');
    if (status === 'scheduled') {
      if (!d.scheduledAt) return toast('Pick a date and time');
      const over = d.accountIds.map(account).filter(a => a && fullText(d).length > PLATFORMS[a.platform].limit);
      if (over.length) return toast(`Too long for ${over.map(a => PLATFORMS[a.platform].name).join(', ')}`);
    }
    if (ui.editingId) {
      const p = state.posts.find(x => x.id === ui.editingId);
      Object.assign(p, d, { status });
    } else {
      state.posts.push({ id: uid(), ...d, status, createdAt: new Date().toISOString() });
    }
    save();
    toast(status === 'scheduled' ? 'Post scheduled' : 'Draft saved');
    resetComposer();
    ui.queueStatus = status;
    show('queue');
  }
  $('#scheduleBtn').addEventListener('click', () => savePost('scheduled'));
  $('#saveDraftBtn').addEventListener('click', () => savePost('draft'));

  function editPost(id) {
    const p = state.posts.find(x => x.id === id); if (!p) return;
    ui.editingId = id;
    ui.selected = new Set(p.accountIds.filter(account));
    $('#postText').value = p.text; $('#postTags').value = p.tags || ''; $('#postMedia').value = p.media || '';
    $('#postDate').value = p.scheduledAt ? toLocalInput(new Date(p.scheduledAt)) : '';
    $('#composeTitle').textContent = 'Edit post';
    show('compose');
  }

  // "Post now": copy text and open each platform's composer, then mark as published.
  async function publishPost(id) {
    const p = state.posts.find(x => x.id === id); if (!p) return;
    const text = fullText(p);
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard may be blocked */ }
    const platforms = [...new Set(p.accountIds.map(account).filter(Boolean).map(a => a.platform))];
    platforms.forEach(k => window.open(PLATFORMS[k].intent(text), '_blank', 'noopener'));
    p.status = 'published';
    p.publishedAt = new Date().toISOString();
    save();
    toast('Text copied — finish posting in the opened tabs');
    render();
  }

  // ---------- Queue ----------
  document.querySelectorAll('#queueTabs .tab').forEach(t => t.addEventListener('click', () => {
    ui.queueStatus = t.dataset.status; renderQueue();
  }));
  $('#queueFilter').addEventListener('change', renderQueue);

  function renderQueue() {
    document.querySelectorAll('#queueTabs .tab').forEach(t => t.classList.toggle('active', t.dataset.status === ui.queueStatus));
    const sel = $('#queueFilter');
    const cur = sel.value;
    sel.innerHTML = '<option value="">All accounts</option>' + state.accounts.map(a => `<option value="${a.id}">${esc(PLATFORMS[a.platform].name)} · ${esc(a.handle)}</option>`).join('');
    sel.value = state.accounts.some(a => a.id === cur) ? cur : '';

    let posts = state.posts.filter(p => p.status === ui.queueStatus);
    if (sel.value) posts = posts.filter(p => p.accountIds.includes(sel.value));
    const key = ui.queueStatus === 'published' ? 'publishedAt' : 'scheduledAt';
    posts.sort((a, b) => (a[key] || '').localeCompare(b[key] || ''));
    if (ui.queueStatus === 'published') posts.reverse();
    $('#queueList').innerHTML = posts.length ? posts.map(p => postItem(p)).join('') : '<li class="empty">Nothing here.</li>';
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const id = b.dataset.id;
    const act = b.dataset.act;
    if (act === 'edit') editPost(id);
    else if (act === 'publish') publishPost(id);
    else if (act === 'dup') {
      const p = state.posts.find(x => x.id === id);
      state.posts.push({ ...p, id: uid(), status: 'draft', publishedAt: undefined, createdAt: new Date().toISOString() });
      save(); toast('Duplicated as draft'); render();
    } else if (act === 'del') {
      if (!confirm('Delete this post?')) return;
      state.posts = state.posts.filter(x => x.id !== id); save(); render();
    } else if (act === 'del-acc') {
      if (!confirm('Remove this account? Its posts stay in the queue.')) return;
      state.accounts = state.accounts.filter(a => a.id !== id); ui.selected.delete(id); save(); render();
    } else if (act === 'del-idea') {
      state.ideas = state.ideas.filter(i => i.id !== id); save(); renderIdeas();
    } else if (act === 'use-idea') {
      const idea = state.ideas.find(i => i.id === id);
      resetComposer(); $('#postText').value = idea.text; show('compose');
    }
  });

  // ---------- Calendar ----------
  function renderCalendar() {
    const m = ui.calMonth;
    $('#calTitle').textContent = m.toLocaleString(undefined, { month: 'long', year: 'numeric' });
    const start = new Date(m); start.setDate(1 - m.getDay());
    const today = new Date().toDateString();
    let html = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="cal-dow">${d}</div>`).join('');
    for (let i = 0; i < 42; i++) {
      const day = new Date(start); day.setDate(start.getDate() + i);
      const ds = day.toDateString();
      const evs = state.posts.filter(p => {
        const when = p.status === 'published' ? p.publishedAt : p.scheduledAt;
        return when && new Date(when).toDateString() === ds && p.status !== 'draft';
      });
      html += `<div class="cal-day ${day.getMonth() !== m.getMonth() ? 'other' : ''} ${ds === today ? 'today' : ''}" data-date="${toLocalInput(day).slice(0, 10)}">
        <div class="d">${day.getDate()}</div>
        ${evs.map(p => {
          const a = account(p.accountIds[0]);
          const color = a ? PLATFORMS[a.platform].color : '#888';
          return `<div class="cal-ev" data-act="edit" data-id="${p.id}" style="background:${color};${p.status === 'published' ? 'opacity:.6' : ''}">${esc(p.text)}</div>`;
        }).join('')}
      </div>`;
    }
    $('#calendar').innerHTML = html;
  }
  $('#calPrev').addEventListener('click', () => { ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() - 1, 1); renderCalendar(); });
  $('#calNext').addEventListener('click', () => { ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + 1, 1); renderCalendar(); });
  $('#calendar').addEventListener('click', e => {
    if (e.target.closest('.cal-ev')) return;
    const d = e.target.closest('.cal-day'); if (!d) return;
    resetComposer();
    $('#postDate').value = `${d.dataset.date}T09:00`;
    show('compose');
  });

  // ---------- Accounts ----------
  $('#accPlatform').innerHTML = Object.entries(PLATFORMS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
  $('#addAccountBtn').addEventListener('click', () => {
    const handle = $('#accHandle').value.trim();
    if (!handle) return toast('Enter a handle or page name');
    state.accounts.push({ id: uid(), platform: $('#accPlatform').value, handle, addedAt: new Date().toISOString() });
    $('#accHandle').value = '';
    save(); toast('Account added'); render();
  });
  function renderAccounts() {
    $('#accountList').innerHTML = state.accounts.length ? state.accounts.map(a => {
      const p = PLATFORMS[a.platform];
      const n = state.posts.filter(x => x.accountIds.includes(a.id)).length;
      return `<div class="account">
        <span class="avatar" style="background:${p.color}">${esc(p.name.charAt(0))}</span>
        <div class="info"><div class="handle">${esc(a.handle)}</div><div class="muted">${esc(p.name)} · ${n} post${n === 1 ? '' : 's'}</div></div>
        <button class="btn ghost small danger" data-act="del-acc" data-id="${a.id}">Remove</button>
      </div>`;
    }).join('') : '<p class="empty">No accounts yet.</p>';
  }

  // ---------- Ideas ----------
  function addIdea() {
    const text = $('#ideaText').value.trim(); if (!text) return;
    state.ideas.unshift({ id: uid(), text, createdAt: new Date().toISOString() });
    $('#ideaText').value = ''; save(); renderIdeas();
  }
  $('#addIdeaBtn').addEventListener('click', addIdea);
  $('#ideaText').addEventListener('keydown', e => { if (e.key === 'Enter') addIdea(); });
  function renderIdeas() {
    $('#ideaList').innerHTML = state.ideas.length ? state.ideas.map(i => `<li class="post-item">
      <div class="body"><div class="text">${esc(i.text)}</div></div>
      <div class="btns"><button class="btn small" data-act="use-idea" data-id="${i.id}">Turn into post</button>
      <button class="btn ghost small danger" data-act="del-idea" data-id="${i.id}">Delete</button></div></li>`).join('') : '<li class="empty">No ideas yet.</li>';
  }

  // ---------- AI assistant (Claude) ----------
  try { $('#aiKey').value = localStorage.getItem(AI_KEY) || ''; } catch { /* ignore */ }
  $('#aiKey').addEventListener('change', () => { try { localStorage.setItem(AI_KEY, $('#aiKey').value.trim()); } catch { /* ignore */ } });

  async function askClaude(prompt) {
    const key = $('#aiKey').value.trim();
    if (!key) throw new Error('Add your Anthropic API key first');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5-5',
        max_tokens: 1024,
        system: 'You are a social media copywriter. Reply with only the requested text: no preamble, no quotes, no explanations.',
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `Request failed (${res.status})`);
    return data.content.filter(c => c.type === 'text').map(c => c.text).join('').trim();
  }

  function targetInfo() {
    const plats = [...new Set([...ui.selected].map(id => account(id)?.platform).filter(Boolean))];
    if (!plats.length) return 'general social media';
    const minLimit = Math.min(...plats.map(k => PLATFORMS[k].limit));
    return `${plats.map(k => PLATFORMS[k].name).join(', ')} (keep it under ${minLimit} characters)`;
  }

  async function runAI(kind) {
    const status = $('#aiStatus');
    const text = $('#postText').value.trim();
    const brief = $('#aiPrompt').value.trim();
    let prompt;
    if (kind === 'write') {
      if (!brief) return toast('Describe what the post should be about');
      prompt = `Write one post for ${targetInfo()} about: ${brief}. Do not include hashtags.`;
    } else if (kind === 'rewrite') {
      if (!text) return toast('Write something to improve first');
      prompt = `Improve this post for ${targetInfo()}, keeping its meaning${brief ? ` (guidance: ${brief})` : ''}. Do not include hashtags.\n\n${text}`;
    } else {
      if (!text && !brief) return toast('Write a post or a brief first');
      prompt = `Suggest 5 relevant hashtags for this post, on one line separated by spaces:\n\n${text || brief}`;
    }
    status.textContent = 'Thinking…';
    try {
      const out = await askClaude(prompt);
      if (kind === 'tags') $('#postTags').value = out; else $('#postText').value = out;
      status.textContent = 'Done.';
      renderLimits(); renderPreviews();
    } catch (err) {
      status.textContent = err.message;
    }
  }
  $('#aiWriteBtn').addEventListener('click', () => runAI('write'));
  $('#aiRewriteBtn').addEventListener('click', () => runAI('rewrite'));
  $('#aiTagsBtn').addEventListener('click', () => runAI('tags'));

  // ---------- Import / export ----------
  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `social-hub-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('#importInput').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data.accounts) || !Array.isArray(data.posts)) throw new Error();
      state = { ...blank(), ...data }; save(); toast('Data imported'); render();
    } catch { toast('That file is not a valid export'); }
    e.target.value = '';
  });

  // ---------- Due-post reminders ----------
  const notified = new Set();
  function checkDue() {
    const now = Date.now();
    state.posts.filter(p => p.status === 'scheduled' && new Date(p.scheduledAt) <= now && !notified.has(p.id)).forEach(p => {
      notified.add(p.id);
      const msg = `Time to post: ${p.text.slice(0, 80)}`;
      if ('Notification' in window && Notification.permission === 'granted') new Notification('Social Hub', { body: msg });
      else toast(msg);
    });
  }
  if ('Notification' in window && Notification.permission === 'default') {
    document.addEventListener('click', () => Notification.requestPermission(), { once: true });
  }
  setInterval(checkDue, 30000);

  // ---------- Init ----------
  resetComposer();
  render();
  checkDue();
})();
