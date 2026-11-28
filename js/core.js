/* ZAKAA | ذَكاء — core: utilities, icons, i18n, persistence, tenant-isolated repository, RBAC, audit */
window.Z = window.Z || {};
(function (Z) {
  'use strict';

  /* ---------------- utilities ---------------- */
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const now = () => new Date().toISOString();
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmtDate = (iso, withTime) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return esc(iso);
    const o = { year: 'numeric', month: 'short', day: 'numeric' };
    if (withTime) { o.hour = '2-digit'; o.minute = '2-digit'; }
    return d.toLocaleDateString(Z.lang === 'en' ? 'en-GB' : 'ar-SA-u-ca-gregory-nu-latn', o);
  };
  const ago = (iso) => {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'الآن';
    if (s < 3600) return 'قبل ' + Math.round(s / 60) + ' د';
    if (s < 86400) return 'قبل ' + Math.round(s / 3600) + ' س';
    return fmtDate(iso);
  };
  const initials = (name) => String(name || '؟').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  Object.assign(Z, { esc, uid, now, clone, $, $$, fmtDate, ago, initials, debounce, clamp });

  /* ---------------- icons (Lucide-style strokes, inline) ---------------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    fingerprint: '<path d="M12 11v3a8 8 0 0 1-1.5 4.7"/><path d="M8 11a4 4 0 1 1 8 0v1"/><path d="M5 11a7 7 0 0 1 14 0v2"/><path d="M16 15.5a12 12 0 0 1-1.2 4.5"/>',
    wave: '<path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4"/>',
    library: '<path d="M4 4h4v16H4z"/><path d="M10 4h4v16h-4z"/><path d="m16 5 3.8-1 3 15.5-3.8 1z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    scale: '<path d="M12 3v18"/><path d="M5 7h14"/><path d="m5 7-3 7a4 4 0 0 0 6 0z"/><path d="m19 7-3 7a4 4 0 0 0 6 0z"/><path d="M8 21h8"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v-4"/><path d="M12 15V8"/><path d="M17 15v-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v4h16v-4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3"/><path d="M8 21v-7h8v7"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m6 6 2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    logout: '<path d="M15 4h4v16h-4"/><path d="M10 8 6 12l4 4"/><path d="M6 12h11"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6 6 0 0 1 3.5 6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/>',
    flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.7-4.4L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0 0 14.7 4.4L21 15"/><path d="M21 20v-5h-5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'
  };
  Z.icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.info}</svg>`;
  Z.mark = () => `<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#0B1F3A"/><path d="M10 27h20" stroke="#B08D3C" stroke-width="2.2" stroke-linecap="round"/><path d="M10 21h14" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/><path d="M10 15h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/><circle cx="29" cy="14" r="3" fill="#B08D3C"/></svg>`;

  /* ---------------- i18n (shell-level; module content remains Arabic in this phase) ---------------- */
  const EN = {
    'لوحة القيادة': 'Executive Dashboard', 'الذاكرة التاريخية': 'Historical Memory', 'مختبر الهوية': 'Identity Lab',
    'البصمة الاتصالية': 'Communication DNA', 'مكتبة المعرفة': 'Knowledge Library', 'استوديو المحتوى': 'Smart Content Studio',
    'مختبر الأصالة': 'Authenticity Lab', 'مركز الامتثال': 'Compliance Center', 'التحليلات': 'Analytics',
    'الإعدادات والمستخدمون': 'Settings & Users', 'إعداد منظمة جديدة': 'Organization Onboarding',
    'الفهم المؤسسي': 'Organizational understanding', 'الإنتاج والتحقق': 'Production & verification', 'الإدارة': 'Administration',
    'تسجيل الخروج': 'Sign out', 'دليل العرض': 'Demo guide', 'الرئيسية': 'Home', 'الدخول': 'Sign in'
  };
  Z.lang = 'ar';
  Z.t = (s) => (Z.lang === 'en' && EN[s]) || s;
  Z.setLang = (l) => {
    Z.lang = l;
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl';
    try { localStorage.setItem('zakaa.lang', l); } catch (e) {}
  };

  /* ---------------- roles & permissions (RBAC) ---------------- */
  const ROLES = {
    owner: { label: 'مالك', perms: ['read', 'write', 'approve', 'manage_rules', 'manage_users', 'manage_org'] },
    admin: { label: 'مدير', perms: ['read', 'write', 'approve', 'manage_rules', 'manage_users', 'manage_org'] },
    editor: { label: 'محرر', perms: ['read', 'write'] },
    viewer: { label: 'مشاهد', perms: ['read'] }
  };
  const PERM_LABEL = { read: 'الاطلاع', write: 'الإنشاء والتعديل', approve: 'الاعتماد', manage_rules: 'إدارة قواعد الامتثال', manage_users: 'إدارة المستخدمين', manage_org: 'إدارة بيانات المنظمة' };
  Z.ROLES = ROLES; Z.PERM_LABEL = PERM_LABEL;

  class AccessError extends Error { constructor(msg, code) { super(msg); this.name = 'AccessError'; this.code = code || 'denied'; } }
  Z.AccessError = AccessError;

  /* ---------------- persistence: private cloud store (artifact db) → localStorage → memory ---------------- */
  const LS_KEY = 'zakaa.v1';
  const TABLES = ['documents', 'knowledge_items', 'historical_events', 'identity_profiles', 'communication_profiles', 'content_requests', 'generated_contents', 'compliance_rules', 'audit_logs'];
  Z.TABLES = TABLES;

  const Store = {
    backend: 'memory', // 'cloud' | 'local' | 'memory'
    ws: null,          // { version, users, memberships, settings }
    orgs: {},          // orgId -> tenant bundle (physically separate unit per tenant)
    texts: {},         // docId -> extracted text (stored separately; large)
    _db: null, _uid: null, _dirty: new Set(), _saving: false,

    async init() {
      let loaded = false;
      try {
        if (window.claude && typeof window.claude.use === 'function') {
          const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
          const [db, user] = await withTimeout(Promise.all([window.claude.use('db'), window.claude.use('user')]), 10000) || [];
          const id = user ? await withTimeout(user.id(), 8000) : null;
          if (db && id) {
            this._db = db; this._uid = id;
            const col = db.collection('data/users/' + id);
            const snap = await withTimeout(col.get(), 10000);
            if (snap) {
              this.backend = 'cloud';
              snap.docs.forEach((d) => {
                const v = d.data(); if (!v) return;
                if (d.id === 'ws') this.ws = clone(v);
                else if (d.id.startsWith('org-')) this.orgs[d.id.slice(4)] = clone(v);
                else if (d.id.startsWith('txt-')) this.texts[d.id.slice(4)] = v.text || '';
              });
              loaded = !!this.ws;
            }
          }
        }
      } catch (e) { console.warn('cloud store unavailable', e); this._db = null; }
      if (this.backend !== 'cloud') {
        try {
          const raw = localStorage.getItem(LS_KEY);
          this.backend = 'local';
          if (raw) { const o = JSON.parse(raw); this.ws = o.ws; this.orgs = o.orgs || {}; this.texts = o.texts || {}; loaded = !!this.ws; }
        } catch (e) { this.backend = 'memory'; }
      }
      if (loaded && Z.seed.migrate(this.ws)) { this._dirty.add('ws'); await this.flush(); }
      if (!loaded) { Z.seed.install(this); this._dirty.add('ws'); Object.keys(this.orgs).forEach((k) => this._dirty.add('org-' + k)); Object.keys(this.texts).forEach((k) => this._dirty.add('txt-' + k)); await this.flush(); }
    },
    markWs() { this._dirty.add('ws'); this._schedule(); },
    markOrg(id) { this._dirty.add('org-' + id); this._schedule(); },
    markText(id) { this._dirty.add('txt-' + id); this._schedule(); },
    _schedule: debounce(function () { Store.flush(); }, 700),
    async flush() {
      if (this.backend === 'local') {
        try { localStorage.setItem(LS_KEY, JSON.stringify({ ws: this.ws, orgs: this.orgs, texts: this.texts })); this._dirty.clear(); }
        catch (e) { Z.ui && Z.ui.toast('تعذّر الحفظ المحلي (المساحة ممتلئة؟)', 'bad'); }
        return;
      }
      if (this.backend !== 'cloud' || this._saving) return;
      this._saving = true;
      try {
        const col = this._db.collection('data/users/' + this._uid);
        while (this._dirty.size) {
          const key = this._dirty.values().next().value; this._dirty.delete(key);
          let body = null;
          if (key === 'ws') body = this.ws;
          else if (key.startsWith('org-')) body = this.orgs[key.slice(4)];
          else if (key.startsWith('txt-')) { const t = this.texts[key.slice(4)]; body = t == null ? null : { text: t }; }
          try {
            if (body == null) await col.doc(key).delete();
            else await col.doc(key).set(JSON.parse(JSON.stringify(body)));
          } catch (e) {
            console.warn('save failed', key, e);
            if (e && e.code === 'unavailable') { this._dirty.add(key); await new Promise((r) => setTimeout(r, 900 + Math.random() * 600)); }
            else if (e && e.code === 'quota_exceeded') Z.ui && Z.ui.toast('امتلأت سعة التخزين السحابي الخاصة بالنموذج', 'bad');
          }
        }
      } finally { this._saving = false; }
      if (this._dirty.size) this._schedule();
    },
    async resetAll() {
      const keys = ['ws', ...Object.keys(this.orgs).map((k) => 'org-' + k), ...Object.keys(this.texts).map((k) => 'txt-' + k)];
      if (this.backend === 'cloud') {
        const col = this._db.collection('data/users/' + this._uid);
        for (const k of keys) { try { await col.doc(k).delete(); } catch (e) {} }
      }
      try { localStorage.removeItem(LS_KEY); } catch (e) {}
      this.ws = null; this.orgs = {}; this.texts = {};
      Z.seed.install(this);
      ['ws', ...Object.keys(this.orgs).map((k) => 'org-' + k), ...Object.keys(this.texts).map((k) => 'txt-' + k)].forEach((k) => this._dirty.add(k));
      await this.flush();
    }
  };
  Z.Store = Store;

  /* ---------------- session (per browser) ---------------- */
  const Session = {
    userId: null, orgId: null,
    load() { try { const s = JSON.parse(localStorage.getItem('zakaa.session') || 'null'); if (s) { this.userId = s.userId; this.orgId = s.orgId; } } catch (e) {} },
    save() { try { localStorage.setItem('zakaa.session', JSON.stringify({ userId: this.userId, orgId: this.orgId })); } catch (e) {} },
    clear() { this.userId = null; this.orgId = null; this.save(); },
    user() { return Store.ws && Store.ws.users.find((u) => u.id === this.userId) || null; },
    membership(orgId = this.orgId, userId = this.userId) { return Store.ws ? Store.ws.memberships.find((m) => m.user_id === userId && m.organization_id === orgId) || null : null; },
    role(orgId) { const m = this.membership(orgId); return m ? m.role : null; },
    can(perm, orgId = this.orgId) { const r = this.role(orgId); return !!(r && ROLES[r].perms.includes(perm)); },
    orgsForUser(userId = this.userId) { return Store.ws ? Store.ws.memberships.filter((m) => m.user_id === userId).map((m) => Store.orgs[m.organization_id]).filter(Boolean).map((b) => b.organization) : []; }
  };
  Z.Session = Session;

  /* ---------------- repository: every read/write passes tenant + permission checks ----------------
     Mirrors what Row Level Security does in PostgreSQL (see schema.sql):
     - a caller can only touch an organization they hold a membership in;
     - every row carries organization_id and it is forced to the caller's tenant on insert;
     - rows whose organization_id does not match the tenant are never returned. */
  const Repo = {
    _assert(orgId, perm, actor = Session.userId) {
      if (!actor) throw new AccessError('لا توجد جلسة دخول صالحة', 'unauthenticated');
      const m = Store.ws.memberships.find((x) => x.user_id === actor && x.organization_id === orgId);
      if (!m) throw new AccessError('لا تملك عضوية في هذه المنظمة — الوصول مرفوض', 'no_membership');
      if (!ROLES[m.role].perms.includes(perm)) throw new AccessError(`دورك (${ROLES[m.role].label}) لا يسمح بـ«${PERM_LABEL[perm]}»`, 'forbidden');
      const b = Store.orgs[orgId];
      if (!b) throw new AccessError('المنظمة غير موجودة', 'not_found');
      return b;
    },
    org(orgId = Session.orgId, actor) { return this._assert(orgId, 'read', actor).organization; },
    list(table, orgId = Session.orgId, actor) {
      const b = this._assert(orgId, 'read', actor);
      return (b[table] || []).filter((r) => r.organization_id === orgId);
    },
    get(table, id, orgId = Session.orgId, actor) { return this.list(table, orgId, actor).find((r) => r.id === id) || null; },
    insert(table, rec, opts = {}) {
      const orgId = opts.orgId || Session.orgId;
      const b = this._assert(orgId, opts.perm || 'write', opts.actor);
      const row = Object.assign({ id: uid(table.slice(0, 3)), created_at: now() }, rec, { organization_id: orgId }); // forged organization_id is overwritten
      (b[table] = b[table] || []).push(row);
      if (table !== 'audit_logs') this.audit('create', table, row.id, opts.detail || row.title || row.name || '', orgId);
      Store.markOrg(orgId);
      return row;
    },
    update(table, id, patch, opts = {}) {
      const orgId = opts.orgId || Session.orgId;
      const b = this._assert(orgId, opts.perm || 'write', opts.actor);
      const row = (b[table] || []).find((r) => r.id === id && r.organization_id === orgId);
      if (!row) throw new AccessError('السجل غير موجود ضمن هذه المنظمة', 'not_found');
      const { organization_id, id: _i, ...safe } = patch;
      Object.assign(row, safe, { updated_at: now() });
      this.audit(opts.action || 'update', table, id, opts.detail || row.title || '', orgId);
      Store.markOrg(orgId);
      return row;
    },
    remove(table, id, opts = {}) {
      const orgId = opts.orgId || Session.orgId;
      const b = this._assert(orgId, opts.perm || 'write', opts.actor);
      const i = (b[table] || []).findIndex((r) => r.id === id && r.organization_id === orgId);
      if (i < 0) throw new AccessError('السجل غير موجود ضمن هذه المنظمة', 'not_found');
      const [row] = b[table].splice(i, 1);
      this.audit('delete', table, id, row.title || row.name || '', orgId);
      Store.markOrg(orgId);
      return row;
    },
    updateOrg(patch, orgId = Session.orgId) {
      const b = this._assert(orgId, 'manage_org');
      const { id, ...safe } = patch;
      Object.assign(b.organization, safe, { updated_at: now() });
      this.audit('update', 'organizations', orgId, b.organization.name, orgId);
      Store.markOrg(orgId);
    },
    text(docId, orgId = Session.orgId) {
      const d = this.get('documents', docId, orgId);
      return d ? (Store.texts[docId] || '') : '';
    },
    setText(docId, text, orgId = Session.orgId) {
      const d = this.get('documents', docId, orgId);
      if (!d) throw new AccessError('الوثيقة غير موجودة ضمن هذه المنظمة');
      this._assert(orgId, 'write');
      Store.texts[docId] = String(text || '').slice(0, 60000);
      Store.markText(docId);
    },
    audit(action, entity, entityId, detail, orgId = Session.orgId) {
      const b = Store.orgs[orgId]; if (!b) return;
      b.audit_logs = b.audit_logs || [];
      b.audit_logs.push({ id: uid('aud'), organization_id: orgId, user_id: Session.userId, action, entity, entity_id: entityId, detail: String(detail || '').slice(0, 140), at: now() });
      if (b.audit_logs.length > 500) b.audit_logs.splice(0, b.audit_logs.length - 500);
      Store.markOrg(orgId);
    }
  };
  Z.Repo = Repo;

  /* ---------------- membership & org management ---------------- */
  Z.Admin = {
    createOrganization(fields) {
      if (!Session.userId) throw new AccessError('سجّل الدخول أولاً');
      const id = uid('org');
      const org = Object.assign({ id, created_at: now(), is_demo: false }, fields, { id });
      const bundle = { organization: org };
      TABLES.forEach((t) => (bundle[t] = []));
      Store.orgs[id] = bundle;
      Store.ws.memberships.push({ id: uid('mem'), user_id: Session.userId, organization_id: id, role: 'owner', created_at: now() });
      Store.markWs(); Store.markOrg(id);
      Session.orgId = id; Session.save();
      Repo.audit('create', 'organizations', id, org.name, id);
      Z.seed.defaultRules(id).forEach((r) => Repo.insert('compliance_rules', r, { orgId: id, perm: 'manage_rules' }));
      return org;
    },
    members(orgId = Session.orgId) {
      Repo._assert(orgId, 'read');
      return Store.ws.memberships.filter((m) => m.organization_id === orgId).map((m) => ({ ...m, user: Store.ws.users.find((u) => u.id === m.user_id) }));
    },
    addMember({ name, email, title, role }, orgId = Session.orgId) {
      Repo._assert(orgId, 'manage_users');
      if (!ROLES[role]) throw new Error('دور غير معروف');
      let u = Store.ws.users.find((x) => x.email && x.email.toLowerCase() === String(email).toLowerCase());
      if (!u) { u = { id: uid('usr'), name, email, title: title || '', created_at: now() }; Store.ws.users.push(u); }
      if (Store.ws.memberships.some((m) => m.user_id === u.id && m.organization_id === orgId)) throw new Error('المستخدم عضو بالفعل في هذه المنظمة');
      Store.ws.memberships.push({ id: uid('mem'), user_id: u.id, organization_id: orgId, role, created_at: now() });
      Repo.audit('grant', 'memberships', u.id, `${u.name} ← ${ROLES[role].label}`, orgId);
      Store.markWs();
      return u;
    },
    setRole(userId, role, orgId = Session.orgId) {
      Repo._assert(orgId, 'manage_users');
      const m = Store.ws.memberships.find((x) => x.user_id === userId && x.organization_id === orgId);
      if (!m) throw new Error('العضوية غير موجودة');
      if (m.role === 'owner' && role !== 'owner' && Store.ws.memberships.filter((x) => x.organization_id === orgId && x.role === 'owner').length === 1) throw new Error('لا يمكن إزالة آخر مالك للمنظمة');
      m.role = role;
      Repo.audit('role', 'memberships', userId, ROLES[role].label, orgId);
      Store.markWs();
    },
    removeMember(userId, orgId = Session.orgId) {
      Repo._assert(orgId, 'manage_users');
      if (userId === Session.userId) throw new Error('لا يمكنك إزالة نفسك');
      const i = Store.ws.memberships.findIndex((x) => x.user_id === userId && x.organization_id === orgId);
      if (i < 0) throw new Error('العضوية غير موجودة');
      if (Store.ws.memberships[i].role === 'owner') throw new Error('لا يمكن إزالة مالك المنظمة');
      Store.ws.memberships.splice(i, 1);
      Repo.audit('revoke', 'memberships', userId, '', orgId);
      Store.markWs();
    },
    settings() { Store.ws.settings = Store.ws.settings || { provider: 'auto', simulateFailure: false }; return Store.ws.settings; },
    saveSettings(p) { Object.assign(this.settings(), p); Store.markWs(); }
  };

  /* ---------------- Arabic text helpers (used by retrieval & analysis) ---------------- */
  const STOP = new Set('في من على إلى الى عن مع هذا هذه ذلك تلك التي الذي الذين التى و أو ثم كما قد لقد كان كانت يكون تكون ما لا لم لن إن ان أن إذ إذا اذا بين حتى كل بعد قبل عند منذ نحو ضمن خلال حيث أي اي هو هي هم نحن أنت انت أنتم لها له لهم بها به بهم فيها فيه عليها عليه منها منه عام سنة the and of to in for a is on with by as at'.split(/\s+/));
  const norm = (s) => String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase();
  const stem = (w) => {
    let x = w;
    if (x.length > 5 && /^(وال|بال|كال|فال|لل)/.test(x)) x = x.slice(3);
    else if (x.length > 4 && x.startsWith('ال')) x = x.slice(2);
    else if (x.length > 4 && /^[وفبل]/.test(x) && x[1] === 'ا' && x[2] === 'ل') x = x.slice(3);
    if (x.length > 5 && /(ات|ون|ين|ها|هم|نا|يه)$/.test(x)) x = x.slice(0, -2);
    else if (x.length > 4 && /[هي]$/.test(x)) x = x.slice(0, -1);
    return x;
  };
  const tokens = (s) => norm(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && !STOP.has(w)).map(stem).filter((w) => w.length > 1);
  const sentences = (s) => String(s || '').split(/(?<=[.!؟?\n])\s+|\n+/).map((x) => x.trim()).filter((x) => x.length > 2);
  Z.text = { norm, stem, tokens, sentences, STOP };
})(window.Z);
