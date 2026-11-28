/* ZAKAA — UI kit, router, application shell, demo guide, boot */
(function (Z) {
  'use strict';
  const { esc, icon, $, $$ } = Z;
  Z.views = Z.views || {};

  /* ---------------- UI kit ---------------- */
  const ui = {
    toast(msg, kind = '') {
      let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
      const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; box.appendChild(t);
      setTimeout(() => t.remove(), kind === 'bad' ? 6000 : 3200);
    },
    modal({ title, body, foot = '', wide = false, onMount }) {
      ui.closeModal();
      const back = document.createElement('div'); back.className = 'modal-back'; back.id = 'modal';
      back.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button class="btn ghost sm" data-close aria-label="إغلاق">${icon('x')}</button></div><div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
      back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('[data-close]')) ui.closeModal(); });
      document.body.appendChild(back);
      const f = back.querySelector('input,textarea,select'); if (f) setTimeout(() => f.focus(), 30);
      onMount && onMount(back);
      return back;
    },
    closeModal() { const m = $('#modal'); if (m) m.remove(); },
    confirm(title, text, okLabel = 'تأكيد', danger = false) {
      return new Promise((res) => {
        const m = ui.modal({ title, body: `<p>${esc(text)}</p>`, foot: `<button class="btn" data-close>إلغاء</button><button class="btn ${danger ? 'danger' : 'primary'}" id="cf-ok">${esc(okLabel)}</button>` });
        m.querySelector('#cf-ok').onclick = () => { ui.closeModal(); res(true); };
        m.addEventListener('click', (e) => { if (e.target.closest('[data-close]') || e.target === m) res(false); });
      });
    },
    guard(fn) { // run an action; show permission/validation errors instead of failing silently
      try { const r = fn(); if (r && r.catch) r.catch((e) => ui.toast(e.message || String(e), 'bad')); return r; }
      catch (e) { ui.toast(e.message || String(e), 'bad'); return null; }
    },
    perm(p) { return Z.Session.can(p); },
    dis(p, why) { // disabled attribute + reason when lacking permission
      return Z.Session.can(p) ? '' : ` disabled title="${esc(why || 'لا تملك صلاحية: ' + Z.PERM_LABEL[p])}"`;
    },
    statusBadge(s) {
      const M = { approved: ['ok', 'معتمد'], pending: ['warn', 'بانتظار المراجعة'], pending_review: ['warn', 'بانتظار الاعتماد'], draft: ['info', 'مسودة'], archived: ['', 'مؤرشف'], rejected: ['bad', 'مرفوض'], saved: ['info', 'محفوظ'] };
      const [k, l] = M[s] || ['', s]; return `<span class="badge ${k}">${l}</span>`;
    },
    riskBadge(r) { const M = { high: ['bad', 'مرتفع'], medium: ['warn', 'متوسط'], low: ['info', 'منخفض'], none: ['ok', 'لا تنبيهات'] }; const [k, l] = M[r] || ['', r]; return `<span class="badge ${k}">${l}</span>`; },
    demo(text = 'Demo Analysis — تحليل تجريبي قائم على قواعد بسيطة، وليس تحليلاً بنموذج ذكاء اصطناعي') { return `<span class="badge demo">${icon('flag')} ${esc(text)}</span>`; },
    scoreClass(s) { return s >= 80 ? 'ok' : s >= 60 ? 'warn' : 'bad'; },
    meter(p, cls = '') { return `<div class="meter ${cls}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`; },
    ring(p, label) { return `<div class="ring" style="--p:${p}" role="img" aria-label="${esc(label)} ${p}%"><span class="num">${p}%</span></div>`; },
    empty(ic, title, text, action = '') { return `<div class="empty">${icon(ic)}<h3>${esc(title)}</h3><p class="small">${esc(text)}</p>${action}</div>`; },
    userName(id) { const u = Z.Store.ws.users.find((x) => x.id === id); return u ? u.name : 'مستخدم'; },
    fmtSize(b) { return b > 1e6 ? (b / 1e6).toFixed(1) + ' م.ب' : Math.max(1, Math.round(b / 1e3)) + ' ك.ب'; }
  };
  Z.ui = ui;

  /* ---------------- demo progress (per browser) ---------------- */
  const GUIDE = [
    ['login', 'الدخول إلى المنصة', 'login'], ['createdOrg', 'إنشاء مؤسسة جديدة', 'onboarding'], ['orgData', 'إدخال بيانات المؤسسة', 'onboarding'],
    ['uploaded', 'رفع وثائق المؤسسة', 'library'], ['analyzed', 'مشاهدة التحليل التجريبي للوثائق', 'library'], ['identityBuilt', 'بناء الهوية المؤسسية', 'identity'],
    ['identityApproved', 'مراجعة الهوية واعتمادها', 'identity'], ['dnaBuilt', 'بناء البصمة الاتصالية', 'dna'], ['studioVisited', 'الانتقال إلى استوديو المحتوى', 'studio'],
    ['requested', 'طلب إنشاء منشور رسمي', 'studio'], ['generated', 'مشاهدة المحتوى الناتج', 'studio'], ['sourcesViewed', 'مشاهدة مصادر المعلومات المستخدمة', 'studio'],
    ['scoreViewed', 'مشاهدة مؤشر الأصالة', 'studio'], ['complianceViewed', 'مشاهدة تحذيرات الامتثال', 'studio'], ['savedEdit', 'تعديل المحتوى وحفظه', 'studio']
  ];
  Z.progress = {
    f: {},
    load() { try { this.f = JSON.parse(localStorage.getItem('zakaa.progress') || '{}'); } catch (e) { this.f = {}; } },
    mark(k) { if (this.f[k]) return; this.f[k] = Date.now(); try { localStorage.setItem('zakaa.progress', JSON.stringify(this.f)); } catch (e) {} renderGuide(); },
    reset() { this.f = {}; try { localStorage.removeItem('zakaa.progress'); } catch (e) {} renderGuide(); }
  };
  let guideOpen = false;
  function renderGuide() {
    let g = $('#guide'); if (g) g.remove();
    if (!Z.Session.userId) return;
    const done = GUIDE.filter(([k]) => Z.progress.f[k]).length;
    const el = document.createElement('div'); el.id = 'guide';
    if (!guideOpen) { el.className = 'guide-fab'; el.innerHTML = `<button class="btn gold" id="guide-open">${icon('compass')} ${Z.t('دليل العرض')} <span class="num">${done}/15</span></button>`; }
    else {
      el.className = 'guide';
      el.innerHTML = `<div class="guide-head"><div><b>سيناريو العرض التجريبي</b><div class="tiny num">${done} من 15 خطوة</div></div><div class="row"><button class="btn ghost sm" id="guide-reset" title="إعادة ضبط التقدم">${icon('refresh')}</button><button class="btn ghost sm" id="guide-close" aria-label="إغلاق">${icon('x')}</button></div></div><ol>${GUIDE.map(([k, l, r], i) => `<li class="${Z.progress.f[k] ? 'done' : ''}"><span class="ck">${Z.progress.f[k] ? '✓' : i + 1}</span><span>${l}</span><a href="#${r}">انتقال</a></li>`).join('')}</ol>`;
    }
    document.body.appendChild(el);
    const o = $('#guide-open'); if (o) o.onclick = () => { guideOpen = true; renderGuide(); };
    const c = $('#guide-close'); if (c) c.onclick = () => { guideOpen = false; renderGuide(); };
    const r = $('#guide-reset'); if (r) r.onclick = () => Z.progress.reset();
  }
  Z.renderGuide = renderGuide;

  /* ---------------- navigation ---------------- */
  const NAV = [
    { group: '' , items: [['dashboard', 'لوحة القيادة', 'grid']] },
    { group: 'الفهم المؤسسي', items: [['memory', 'الذاكرة التاريخية', 'clock'], ['identity', 'مختبر الهوية', 'fingerprint'], ['dna', 'البصمة الاتصالية', 'wave'], ['library', 'مكتبة المعرفة', 'library']] },
    { group: 'الإنتاج والتحقق', items: [['studio', 'استوديو المحتوى', 'pen'], ['authenticity', 'مختبر الأصالة', 'shield'], ['compliance', 'مركز الامتثال', 'scale']] },
    { group: 'الإدارة', items: [['analytics', 'التحليلات', 'chart'], ['settings', 'الإعدادات والمستخدمون', 'settings']] }
  ];
  const PUBLIC = ['home', 'login'];
  const ROUTES = ['home', 'login', 'onboarding', 'dashboard', 'memory', 'identity', 'dna', 'library', 'studio', 'authenticity', 'compliance', 'analytics', 'settings'];

  function counts() {
    try {
      const pDocs = Z.Repo.list('documents').filter((d) => d.status === 'pending').length;
      const pEv = Z.Repo.list('historical_events').filter((e) => e.status === 'pending').length;
      const idp = Z.Ctx.identity(Z.Session.orgId).draft ? 1 : 0;
      return { library: pDocs, memory: pEv, identity: idp };
    } catch (e) { return {}; }
  }

  function shell(route, inner) {
    const u = Z.Session.user();
    const org = Z.Repo.org();
    const role = Z.Session.role(org.id);
    const c = counts();
    const prov = Z.AIProviderFactory.describe();
    const store = { cloud: ['ok', 'تخزين سحابي خاص'], local: ['warn', 'تخزين محلي في المتصفح'], memory: ['bad', 'ذاكرة مؤقتة'] }[Z.Store.backend];
    return `<div class="app" id="app">
      <aside class="side" aria-label="القائمة الرئيسية">
        <a class="brand" href="#dashboard">${Z.mark()}<span>ذَكاء<br><small>ZAKAA</small></span></a>
        <nav class="nav">${NAV.map((g) => `${g.group ? `<div class="nav-group">${Z.t(g.group)}</div>` : ''}${g.items.map(([r, l, ic]) => `<a href="#${r}" class="${route === r ? 'active' : ''}">${icon(ic)}<span>${Z.t(l)}</span>${c[r] ? `<span class="cnt num">${c[r]}</span>` : ''}</a>`).join('')}`).join('')}</nav>
        <div class="side-foot">نموذج أولي تفاعلي · بيانات تجريبية<br>يفهم هويتك قبل أن يتحدث باسمك</div>
      </aside>
      <div class="scrim" id="scrim"></div>
      <div class="main">
        <header class="top">
          <button class="btn ghost sm menu-btn" id="menu" aria-label="القائمة">${icon('menu')}</button>
          <button class="org-switch" id="org-switch" aria-label="تبديل المنظمة"><span class="avatar sm">${esc(Z.initials(org.name))}</span><b>${esc(org.name)}</b>${org.is_demo ? '<span class="badge demo hide-m">Demo Data</span>' : ''}</button>
          <span class="grow"></span>
          <span class="badge ${prov.failing ? 'bad' : prov.real ? 'ok' : 'gold'} hide-m" title="مزوّد الذكاء الاصطناعي">${icon('sparkle')} ${esc(prov.label)}</span>
          <span class="badge ${store[0]} hide-m" title="مكان حفظ البيانات">${icon('db')} ${store[1]}</span>
          <button class="btn ghost sm" id="lang" title="Language">${Z.lang === 'en' ? 'ع' : 'EN'}</button>
          <button class="btn ghost sm" id="user-menu" aria-label="المستخدم"><span class="avatar sm g">${esc(Z.initials(u.name))}</span><span class="hide-m">${esc(u.name)} · ${Z.ROLES[role].label}</span></button>
        </header>
        <main class="content" id="view">${inner}</main>
      </div></div>`;
  }

  function bindShell() {
    const app = $('#app');
    $('#menu').onclick = () => app.classList.toggle('nav-open');
    $('#scrim').onclick = () => app.classList.remove('nav-open');
    $$('.nav a').forEach((a) => (a.onclick = () => app.classList.remove('nav-open')));
    $('#lang').onclick = () => { Z.setLang(Z.lang === 'en' ? 'ar' : 'en'); render(); if (Z.lang === 'en') ui.toast('English is applied to navigation and page titles in this phase; module content remains Arabic.'); };
    $('#org-switch').onclick = () => {
      const orgs = Z.Session.orgsForUser();
      ui.modal({ title: 'المنظمات المتاحة لك', body: `<p class="small muted">تظهر فقط المنظمات التي تملك فيها عضوية. بيانات كل منظمة معزولة تماماً.</p>${orgs.map((o) => `<button class="persona" data-org="${esc(o.id)}"><span class="avatar">${esc(Z.initials(o.name))}</span><span><b>${esc(o.name)}</b><br><span class="tiny">${esc(o.sector || '')} · دورك: ${Z.ROLES[Z.Session.role(o.id)].label}</span></span>${o.id === Z.Session.orgId ? '<span class="badge ok" style="margin-inline-start:auto">الحالية</span>' : ''}</button>`).join('')}`, foot: `<a class="btn primary" href="#onboarding" data-close>${icon('plus')} إنشاء منظمة جديدة</a>`, onMount: (m) => $$('[data-org]', m).forEach((b) => (b.onclick = () => { Z.Session.orgId = b.dataset.org; Z.Session.save(); ui.closeModal(); Z.Repo.audit('switch', 'organizations', b.dataset.org, 'تبديل المنظمة'); render(); ui.toast('تم التبديل إلى ' + Z.Repo.org().name); })) });
    };
    $('#user-menu').onclick = () => {
      const u = Z.Session.user();
      ui.modal({ title: u.name, body: `<dl class="kv"><dt>البريد</dt><dd>${esc(u.email)}</dd><dt>المسمى</dt><dd>${esc(u.title || '—')}</dd><dt>الدور في المنظمة الحالية</dt><dd>${Z.ROLES[Z.Session.role()].label}</dd><dt>الصلاحيات</dt><dd>${Z.ROLES[Z.Session.role()].perms.map((p) => `<span class="chip">${Z.PERM_LABEL[p]}</span>`).join('')}</dd></dl>`, foot: `<button class="btn" id="sw-user">${icon('users')} تبديل المستخدم</button><button class="btn danger" id="logout">${icon('logout')} ${Z.t('تسجيل الخروج')}</button>`, onMount: (m) => { $('#logout', m).onclick = () => { Z.Repo.audit('logout', 'users', u.id, ''); Z.Session.clear(); ui.closeModal(); location.hash = '#home'; }; $('#sw-user', m).onclick = () => { Z.Session.clear(); ui.closeModal(); location.hash = '#login'; }; } });
    };
  }

  /* ---------------- router ---------------- */
  let current = null;
  function route() {
    const h = (location.hash || '').slice(1);
    return ROUTES.includes(h) ? h : (Z.Session.userId ? 'dashboard' : 'home');
  }
  function render() {
    const r = route();
    const root = $('#root');
    ui.closeModal();
    if (current && current.unmount) { try { current.unmount(); } catch (e) {} }
    if (!PUBLIC.includes(r) && !Z.Session.user()) { location.hash = '#login'; return; }
    if (Z.Session.user() && !PUBLIC.includes(r)) {
      const orgs = Z.Session.orgsForUser();
      if (!orgs.length && r !== 'onboarding') { location.hash = '#onboarding'; return; }
      if (orgs.length && (!Z.Session.orgId || !orgs.some((o) => o.id === Z.Session.orgId))) { Z.Session.orgId = orgs[0].id; Z.Session.save(); }
    }
    const v = Z.views[r];
    current = v;
    document.title = (r === 'home' ? 'ذَكاء ZAKAA' : Z.t(v.title) + ' · ذَكاء');
    try {
      if (PUBLIC.includes(r) || (r === 'onboarding' && !Z.Session.orgsForUser().length)) { root.innerHTML = v.render(); v.bind && v.bind(root); }
      else { root.innerHTML = shell(r, v.render()); bindShell(); v.bind && v.bind($('#view')); }
    } catch (e) {
      console.error(e);
      root.innerHTML = `<div class="content"><div class="notice bad">${icon('alert')}<div><b>حدث خطأ أثناء عرض الصفحة.</b><br><span class="small">${esc(e.message)}</span><br><a href="#dashboard">العودة إلى لوحة القيادة</a></div></div></div>`;
    }
    window.scrollTo(0, 0);
    renderGuide();
  }
  Z.app = {
    render,
    refresh() { // re-render current view only, keep scroll
      const r = route(); const v = Z.views[r]; const y = window.scrollY;
      const host = $('#view');
      if (!host || PUBLIC.includes(r)) return render();
      // update the shell counters/badges too
      $('#root').innerHTML = shell(r, v.render()); bindShell(); v.bind && v.bind($('#view'));
      window.scrollTo(0, y); renderGuide();
    },
    go(r) { if (location.hash === '#' + r) render(); else location.hash = '#' + r; }
  };

  /* ---------------- boot ---------------- */
  async function boot() {
    try { const l = localStorage.getItem('zakaa.lang'); if (l) Z.setLang(l); } catch (e) {}
    $('#root').innerHTML = `<div style="display:grid;place-items:center;min-height:100vh"><div class="row muted"><span class="spinner"></span> جارٍ تحميل ذَكاء…</div></div>`;
    Z.progress.load();
    Z.Session.load();
    await Promise.all([Z.Store.init(), Z.AIProviderFactory.probe()]);
    if (Z.Session.userId && !Z.Session.user()) Z.Session.clear();
    window.addEventListener('hashchange', render);
    render();
  }
  // label stacked table cells on phones (header text → data-l)
  new MutationObserver(() => { for (const c of document.querySelectorAll('.stack-t td:not([data-l])')) { let i = 0, q = c; while ((q = q.previousElementSibling)) i += q.colSpan; const h = c.closest('table').querySelector('thead tr'); c.dataset.l = h && h.cells[i] ? h.cells[i].textContent : ''; } }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', boot);
})(window.Z);
