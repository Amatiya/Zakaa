/* ZAKAA views (A): landing, login, onboarding, dashboard, memory, identity, DNA */
(function (Z) {
  'use strict';
  const { esc, icon, $, $$, ui } = { ...Z, ui: null };
  const U = () => Z.ui;
  const V = Z.views;
  const S = () => Z.Session;
  const R = () => Z.Repo;

  /* ---------------- shared metrics ---------------- */
  Z.metrics = function (orgId = Z.Session.orgId) {
    const ev = R().list('historical_events', orgId);
    const ap = ev.filter((e) => e.status === 'approved');
    const cats = new Set(ap.map((e) => e.category));
    const docs = R().list('documents', orgId);
    const sourced = ap.filter((e) => (e.source_doc_id && docs.some((d) => d.id === e.source_doc_id && d.status === 'approved')) || e.knowledge_id).length;
    const memory = Math.round(Math.min(40, ap.length * 4) + Math.min(30, cats.size * 6) + (ap.length ? 30 * sourced / ap.length : 0));
    const id = Z.Ctx.identity(orgId);
    const ip = id.approved || id.draft;
    const idF = ip ? [!!ip.vision, !!ip.mission, ip.values.length >= 3, ip.personality.length >= 2, ip.goals.length >= 2, ip.differentiators.length >= 1].filter(Boolean).length : 0;
    const identity = Math.round(idF / 6 * 100 * (id.approved ? 1 : 0.6));
    const dn = Z.Ctx.dna(orgId); const dp = dn.approved || dn.draft;
    const dF = dp ? [dp.formality != null, (dp.preferred_terms || []).length >= 5, (dp.avoid_terms || []).length >= 3, (dp.glossary || []).length >= 2, dp.registers && Object.keys(dp.registers).length >= 3, (dp.audiences || []).length >= 2, !!dp.addressing].filter(Boolean).length : 0;
    const dna = Math.round(dF / 7 * 100 * (dn.approved ? 1 : 0.6));
    return { memory, identity, dna, events: ev.length, approvedEvents: ap.length, unsourced: ap.length - sourced, docs: docs.length, pendingDocs: docs.filter((d) => d.status === 'pending').length, contents: R().list('generated_contents', orgId).length, identityProfile: id };
  };

  /* ======================= LANDING ======================= */
  const heroPic = () => `<svg class="hero-pic" viewBox="0 0 520 450" role="img" aria-label="طبقات الفهم المؤسسي: ذاكرة ثم هوية ثم محتوى موثّق">
    <defs><linearGradient id="hg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C3760"/><stop offset="1" stop-color="#13294A"/></linearGradient><linearGradient id="hg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7F8FA"/><stop offset="1" stop-color="#E6EAF0"/></linearGradient></defs>
    <g transform="translate(40 300)"><rect width="440" height="110" rx="14" fill="url(#hg1)" stroke="#2C4670"/><text x="420" y="28" fill="#8FA0B8" font-size="13" text-anchor="end" direction="rtl">الذاكرة التاريخية</text>
      <line x1="30" y1="66" x2="410" y2="66" stroke="#3A5683" stroke-width="2"/>
      ${[[50, '2012'], [130, '2014'], [210, '2016'], [290, '2020'], [370, '2023']].map(([x, y], i) => `<circle cx="${x}" cy="66" r="${i === 4 ? 8 : 6}" fill="${i === 4 ? '#B08D3C' : '#7E90AA'}"/><text x="${x}" y="94" fill="#C7D1DF" font-size="12" text-anchor="middle">${y}</text>`).join('')}</g>
    <g transform="translate(70 170)"><rect width="380" height="120" rx="14" fill="#13294A" stroke="#2C4670"/><text x="356" y="28" fill="#8FA0B8" font-size="13" text-anchor="end" direction="rtl">ملف الهوية المعتمد</text>
      <rect x="196" y="44" width="160" height="9" rx="4.5" fill="#C7D1DF" opacity=".8"/><rect x="236" y="62" width="120" height="9" rx="4.5" fill="#C7D1DF" opacity=".5"/>
      ${['المبادرة', 'الشراكة', 'الأثر'].map((v, i) => `<rect x="${246 - i * 92}" y="84" width="84" height="24" rx="12" fill="none" stroke="#B08D3C"/><text x="${288 - i * 92}" y="101" fill="#E7CF95" font-size="12" text-anchor="middle">${v}</text>`).join('')}
      <circle cx="44" cy="58" r="22" fill="none" stroke="#B08D3C" stroke-width="5" stroke-dasharray="104 140" transform="rotate(-90 44 58)"/><text x="44" y="63" fill="#fff" font-size="12" text-anchor="middle">86%</text></g>
    <g transform="translate(100 30)"><rect width="320" height="130" rx="14" fill="url(#hg2)"/><text x="296" y="28" fill="#4A5568" font-size="13" text-anchor="end" direction="rtl">بيان صحفي — مسودة موثّقة</text>
      ${[0, 1, 2, 3].map((i) => `<rect x="${296 - (i === 3 ? 150 : 250)}" y="${46 + i * 18}" width="${i === 3 ? 150 : 250}" height="8" rx="4" fill="#0B1F3A" opacity="${0.75 - i * 0.12}"/>`).join('')}
      <rect x="18" y="44" width="30" height="16" rx="5" fill="#B08D3C"/><text x="33" y="56" fill="#fff" font-size="10.5" text-anchor="middle">م1</text>
      <rect x="18" y="80" width="30" height="16" rx="5" fill="#B08D3C"/><text x="33" y="92" fill="#fff" font-size="10.5" text-anchor="middle">م3</text></g>
    <path d="M260 300v-10M260 170v-10" stroke="#B08D3C" stroke-width="2" stroke-dasharray="3 4"/>
  </svg>`;
  V.home = {
    title: 'الرئيسية',
    render() {
      const mods = [
        ['clock', 'الذاكرة التاريخية', 'خط زمني موثّق للتأسيس والتحولات والإنجازات، كل حدث مربوط بمصدره.'],
        ['fingerprint', 'مختبر الهوية', 'الرؤية والرسالة والقيم والشخصية في ملف منظم بإصدارات ومراجعة واعتماد.'],
        ['wave', 'البصمة الاتصالية', 'الرسمية والنبرة وطول الجمل والمفردات المفضلة والمتجنبة لكل سجل خطاب.'],
        ['library', 'مكتبة المعرفة', 'رفع الوثائق واستخراج نصوصها وتصنيفها؛ لا يُعتمد مصدر قبل مراجعته.'],
        ['pen', 'استوديو المحتوى', 'من البيان الصحفي إلى الخطاب الرسمي، مبني على الهوية والمصادر المعتمدة.'],
        ['shield', 'مختبر الأصالة', 'مؤشر داخلي تجريبي يفسّر الاتساق والدقة وقابلية تتبع الأدلة.'],
        ['scale', 'مركز الامتثال', 'قواعد قابلة للتخصيص مرتبطة بمصادرها الرسمية، مع إحالة للمراجعة البشرية.'],
        ['lock', 'عزل تام للبيانات', 'كل سجل يحمل معرّف منظمته، وصلاحيات حسب الدور، وسجل تدقيق لكل عملية.']
      ];
      return `<div class="landing">
        <nav class="l-nav"><a class="brand" href="#home">${Z.mark()}<span>ذَكاء <small>ZAKAA</small></span></a><div class="row"><button class="btn ghost sm" id="l-lang">${Z.lang === 'en' ? 'ع' : 'EN'}</button><a class="btn primary" href="#login">${Z.t('الدخول')}</a></div></nav>
        <section class="hero"><div>
          <h1>ذكاء مؤسسي يفهم منظمتك قبل أن يكتب باسمها</h1>
          <p class="tag">يفهم هويتك قبل أن يتحدث باسمك.</p>
          <p>تبني ذَكاء ذاكرة رقمية لتاريخ المنظمة وهويتها وبصمتها الاتصالية وأنظمتها، ثم تنتج محتوى أصيلاً متسقاً معها، مع إحالة كل معلومة إلى مصدرها المعتمد.</p>
          <div class="row" style="margin-top:22px"><a class="btn gold" href="#login">${icon('play')} ابدأ العرض التجريبي</a><a class="btn ghost" href="#modules">استكشف الوحدات</a></div>
        </div>${heroPic()}</section>
        <section class="band alt"><h2>كيف يعمل المحرك</h2><p class="muted">لا يكتب المحرك قبل أن يفهم الطلب ويسترجع ما يخص المنظمة من مصادرها المعتمدة فقط.</p>
          <div class="pipeline-strip">${[['فهم', 'الطلب'], ['استرجاع', 'من ذاكرة المنظمة'], ['تحليل', 'الهوية والسياق'], ['توليد', 'المحتوى'], ['تحقق', 'الاتساق والمصادر والامتثال']].map(([a, b], i) => `<span><b class="num">${i + 1}</b>${a} ${b}</span>`).join('')}</div></section>
        <section class="band" id="modules"><h2>ثماني وحدات تعمل كمنظومة واحدة</h2><p class="muted">من الذاكرة إلى الامتثال، كل وحدة تغذي التي تليها.</p>
          <div class="mod-grid">${mods.map(([ic, t, d]) => `<div class="mod">${icon(ic)}<h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>
        <section class="band alt"><div class="grid3">
          <div><h3>للجهات الحكومية</h3><p class="muted small">خطاب رسمي متسق مع الأنظمة والمرجعيات، ومراجعة بشرية حيث يلزم.</p></div>
          <div><h3>للشركات والمؤسسات</h3><p class="muted small">صوت علامة واحد عبر الفرق والقنوات، وذاكرة لا تضيع بتغيّر الأشخاص.</p></div>
          <div><h3>للقطاع غير الربحي والتعليمي</h3><p class="muted small">رواية أثر مبنية على أرقام موثقة، مع حماية بيانات المستفيدين.</p></div>
        </div></section>
        <footer class="foot"><span>ذَكاء ZAKAA — نموذج أولي تفاعلي. جميع المنظمات والأسماء والأرقام في العرض بيانات تجريبية خيالية.</span><span>مؤشر الأصالة أداة تقييم داخلية تجريبية وليس كاشفاً لاستخدام الذكاء الاصطناعي.</span></footer>
      </div>`;
    },
    bind(r) { $('#l-lang', r).onclick = () => { Z.setLang(Z.lang === 'en' ? 'ar' : 'en'); Z.app.render(); }; }
  };

  /* ======================= LOGIN ======================= */
  V.login = {
    title: 'الدخول',
    render() {
      const users = Z.Store.ws.users;
      return `<div class="auth"><div class="auth-side"><a class="brand" href="#home" style="color:#fff">${Z.mark()}<span>ذَكاء <small style="color:#8FA0B8">ZAKAA</small></span></a>
        <div><h1 style="font-size:clamp(26px,3vw,38px)">يفهم هويتك قبل أن يتحدث باسمك.</h1><p style="margin-top:12px">اختر حساباً تجريبياً لتجربة الأدوار والصلاحيات المختلفة، أو أنشئ حساباً جديداً وابدأ بإعداد منظمتك.</p></div>
        <p class="small">المصادقة هنا تجريبية لأغراض العرض. في الإنتاج تُستبدل بـ Supabase Auth مع تسجيل دخول آمن وسياسات RLS.</p></div>
        <div class="auth-main"><h2 style="margin-bottom:6px">الدخول إلى المنصة</h2><p class="muted small" style="margin-bottom:16px">حسابات تجريبية (Demo Data):</p>
        ${users.map((u) => { const ms = Z.Store.ws.memberships.filter((m) => m.user_id === u.id); return `<button class="persona" data-user="${esc(u.id)}"><span class="avatar">${esc(Z.initials(u.name))}</span><span><b>${esc(u.name)}</b><br><span class="tiny">${esc(u.title || u.email)}</span></span><span style="margin-inline-start:auto" class="row">${ms.map((m) => `<span class="badge">${Z.ROLES[m.role].label}</span>`).join('') || '<span class="badge">بدون منظمة</span>'}</span></button>`; }).join('')}
        <details style="margin-top:10px"><summary class="btn ghost">${icon('plus')} إنشاء حساب جديد</summary>
          <form id="signup" class="card" style="margin-top:10px"><div class="field"><label class="f" for="su-name">الاسم</label><input class="input" id="su-name" required></div><div class="field"><label class="f" for="su-email">البريد الإلكتروني</label><input class="input" id="su-email" type="email" required></div><div class="field"><label class="f" for="su-title">المسمى الوظيفي</label><input class="input" id="su-title"></div><button class="btn primary">إنشاء الحساب والمتابعة</button></form></details>
        <p class="tiny" style="margin-top:18px"><a href="#home">العودة إلى الصفحة الرئيسية</a></p></div></div>`;
    },
    bind(r) {
      $$('[data-user]', r).forEach((b) => (b.onclick = () => {
        Z.Session.userId = b.dataset.user; Z.Session.orgId = null; Z.Session.save();
        const orgs = Z.Session.orgsForUser(); if (orgs[0]) { Z.Session.orgId = orgs[0].id; Z.Session.save(); Z.Repo.audit('login', 'users', b.dataset.user, 'تسجيل دخول'); }
        Z.progress.mark('login');
        location.hash = orgs.length ? '#dashboard' : '#onboarding';
      }));
      $('#signup', r).onsubmit = (e) => {
        e.preventDefault();
        const email = $('#su-email', r).value.trim();
        if (Z.Store.ws.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return U().toast('هذا البريد مسجّل مسبقاً', 'bad');
        const u = { id: Z.uid('usr'), name: $('#su-name', r).value.trim(), email, title: $('#su-title', r).value.trim(), created_at: Z.now() };
        Z.Store.ws.users.push(u); Z.Store.markWs();
        Z.Session.userId = u.id; Z.Session.orgId = null; Z.Session.save(); Z.progress.mark('login');
        location.hash = '#onboarding';
      };
    }
  };

  /* ======================= ONBOARDING ======================= */
  const ob = { step: 1, orgId: null, docIds: [], analysis: null, live: null, busy: false };
  async function addFiles(files, orgId) {
    for (const f of files) {
      const ext = Z.Docs.ext(f.name);
      if (!Z.Docs.EXT.includes(ext)) { U().toast(`صيغة غير مدعومة: ${f.name}`, 'bad'); continue; }
      if (f.size > 15e6) { U().toast(`الملف أكبر من 15 م.ب: ${f.name}`, 'bad'); continue; }
      const res = await Z.Docs.extract(f);
      const d = R().insert('documents', { title: f.name.replace(/\.[^.]+$/, ''), category: 'غير مصنف', ext, size: f.size, source: 'رفع مستخدم', doc_date: new Date(f.lastModified || Date.now()).toISOString().slice(0, 10), version: '1.0', status: 'pending', extraction: res.method, uploaded_by: S().userId, linked_identity: false }, { orgId });
      if (res.text) R().setText(d.id, res.text, orgId);
      if (res.method === 'failed') U().toast(`تعذّر استخراج نص «${f.name}» — حُفظ الملف كبيانات وصفية فقط`, 'bad');
      ob.docIds.push(d.id);
    }
    if (files.length) Z.progress.mark('uploaded');
  }
  Z.addFiles = addFiles;
  function aggregate(orgId, ids) {
    const all = { events: [], values: new Set(), terms: {}, vision: '', mission: '', goals: [], formality: [], docs: 0, words: 0 };
    ids.forEach((id) => {
      const t = Z.Store.texts[id]; if (!t) return;
      const a = Z.Docs.analyze(t); all.docs++; all.words += a.words;
      a.events.forEach((e) => all.events.push({ ...e, source_doc_id: id }));
      a.values.forEach((v) => all.values.add(v));
      a.terms.forEach((x) => (all.terms[x.term] = (all.terms[x.term] || 0) + x.count));
      if (a.vision && !all.vision) all.vision = a.vision; if (a.mission && !all.mission) all.mission = a.mission;
      all.goals.push(...a.goals); all.formality.push(a.formality);
    });
    const seenY = new Set(); all.events = all.events.filter((e) => { const k = e.year + e.title.slice(0, 20); if (seenY.has(k)) return false; seenY.add(k); return true; }).sort((a, b) => a.year - b.year);
    return { ...all, values: Array.from(all.values), terms: Object.entries(all.terms).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([term, count]) => ({ term, count })), formality: all.formality.length ? Math.round(all.formality.reduce((a, b) => a + b) / all.formality.length) : 60 };
  }
  Z.aggregateAnalysis = aggregate;
  function createIdentityDraft(orgId, a, note) {
    const existing = Z.Ctx.identity(orgId);
    const ver = Math.max(0, ...existing.all.map((p) => p.version)) + 1;
    const base = existing.approved;
    const p = R().insert('identity_profiles', {
      version: ver, status: 'draft', origin: 'demo_analysis', note: note || 'مسودة مبنية من التحليل التجريبي للوثائق',
      vision: a.vision || (base ? base.vision : ''), mission: a.mission || (base ? base.mission : ''),
      values: (a.values.length ? a.values : base ? base.values.map((v) => v.name) : []).slice(0, 6).map((v) => (typeof v === 'string' ? { name: v, desc: '' } : v)),
      personality: base ? base.personality.slice() : [a.formality >= 70 ? 'رصينة' : 'قريبة من الجمهور', 'مبنية على الدليل'],
      goals: a.goals.length ? a.goals.slice(0, 6) : base ? base.goals.slice() : [],
      differentiators: base ? base.differentiators.slice() : [], created_by: S().userId
    }, { orgId, detail: 'مسودة هوية — إصدار ' + ver });
    Z.progress.mark('identityBuilt');
    return p;
  }
  Z.createIdentityDraft = createIdentityDraft;

  V.onboarding = {
    title: 'إعداد منظمة جديدة',
    render() {
      const full = !Z.Session.orgsForUser().length;
      if (ob.orgId && !Z.Store.orgs[ob.orgId]) { ob.step = 1; ob.orgId = null; ob.docIds = []; }
      const st = ['بيانات المنظمة', 'رفع الوثائق', 'التحليل التجريبي', 'الخطوة التالية'];
      let body = '';
      if (ob.step === 1) {
        body = `<form id="ob1" class="card"><h3>بيانات المنظمة</h3><div class="grid2">
          <div class="field"><label class="f" for="o-name">اسم المنظمة *</label><input class="input" id="o-name" required placeholder="مثال: هيئة … / شركة … / جمعية …"></div>
          <div class="field"><label class="f" for="o-en">الاسم بالإنجليزية</label><input class="input" id="o-en" dir="ltr"></div>
          <div class="field"><label class="f" for="o-sector">القطاع *</label><select class="input" id="o-sector">${['القطاع الحكومي', 'القطاع الخاص', 'القطاع غير الربحي', 'التعليم والبحث', 'الجهات التنظيمية'].map((s) => `<option>${s}</option>`).join('')}</select></div>
          <div class="field"><label class="f" for="o-type">نوع الكيان</label><input class="input" id="o-type" placeholder="هيئة، شركة، جمعية، جامعة…"></div>
          <div class="field"><label class="f" for="o-founded">سنة التأسيس</label><input class="input" id="o-founded" type="number" min="1900" max="2030" inputmode="numeric"></div>
          <div class="field"><label class="f" for="o-city">المدينة</label><input class="input" id="o-city"></div></div>
          <div class="field"><label class="f" for="o-desc">نبذة مختصرة *</label><textarea class="input" id="o-desc" required placeholder="ماذا تفعل المنظمة ولمن؟"></textarea></div>
          <div class="field"><label class="f" for="o-web">الموقع الإلكتروني</label><input class="input" id="o-web" dir="ltr"></div>
          <div class="row"><button class="btn primary">${icon('check')} إنشاء المنظمة والمتابعة</button>${full ? '' : '<a class="btn ghost" href="#dashboard">إلغاء</a>'}</div>
          <p class="tiny" style="margin-top:10px">ستصبح «مالك» المنظمة. تُنشأ لها مساحة بيانات معزولة وقواعد امتثال افتراضية قابلة للتعديل.</p></form>`;
      } else if (ob.step === 2) {
        const docs = R().list('documents', ob.orgId).filter((d) => ob.docIds.includes(d.id));
        body = `<div class="card"><div class="card-head"><h3>رفع وثائق المنظمة</h3><span class="tiny">PDF · DOCX · PPTX · XLSX · TXT</span></div>
          <label class="drop" id="drop" for="ob-files">${icon('upload')}<div><b>اسحب الملفات هنا أو اضغط للاختيار</b></div><div class="tiny">يُستخرج النص داخل المتصفح. تُحفظ الوثائق بحالة «بانتظار المراجعة» ولا تُستخدم مصدراً قبل اعتمادها.</div></label>
          <input type="file" id="ob-files" multiple accept=".pdf,.docx,.pptx,.xlsx,.txt" class="hidden">
          <div class="row" style="margin-top:12px"><button class="btn" id="ob-sample">${icon('file')} استخدام 3 وثائق نموذجية للعرض</button>${ob.busy ? '<span class="row small"><span class="spinner"></span> جارٍ الاستخراج…</span>' : ''}</div>
          ${docs.length ? `<table style="margin-top:14px" class="stack-t"><thead><tr><th>الوثيقة</th><th>الصيغة</th><th>استخراج النص</th><th>الحالة</th></tr></thead><tbody>${docs.map((d) => `<tr><td>${esc(d.title)}</td><td><span class="badge">${esc(d.ext.toUpperCase())}</span></td><td>${d.extraction === 'real' ? `<span class="badge ok">تم (${(Z.Store.texts[d.id] || '').split(/\s+/).length} كلمة)</span>` : d.extraction === 'sample' ? '<span class="badge demo">نص نموذجي</span>' : '<span class="badge bad">تعذّر</span>'}</td><td>${U().statusBadge(d.status)}</td></tr>`).join('')}</tbody></table>` : ''}
          <div class="row" style="margin-top:16px"><button class="btn primary" id="ob-next2" ${docs.length ? '' : 'disabled'}>متابعة إلى التحليل</button><button class="btn ghost" id="ob-skip">تخطي</button></div></div>`;
      } else if (ob.step === 3) {
        const a = ob.analysis || (ob.analysis = aggregate(ob.orgId, ob.docIds));
        Z.progress.mark('analyzed');
        body = `<div class="card"><div class="card-head"><h3>نتائج التحليل</h3>${U().demo()}</div>
          <div class="notice demo small" style="margin-bottom:14px">${icon('info')}<div>استُخرجت هذه النتائج بقواعد نصية بسيطة (أنماط السنوات، أسطر «الرؤية/الرسالة/القيم»، تكرار المصطلحات) من ${a.docs} وثيقة و${a.words} كلمة. هي مقترحات تحتاج مراجعة بشرية وليست تحليلاً بنموذج ذكاء اصطناعي.</div></div>
          ${Z.AIProviderFactory.liveAvailable() ? `<div class="row" style="margin-bottom:14px"><button class="btn" id="ob-live">${icon('sparkle')} تحليل حقيقي بالذكاء الاصطناعي</button><span class="tiny">يرسل نص الوثائق إلى المزوّد الحي؛ النتائج تحتاج مراجعة.</span></div>` : ''}
          ${ob.live ? `<div class="notice ok" style="margin-bottom:14px">${icon('sparkle')}<div><b>تحليل AI حقيقي (بانتظار المراجعة):</b> ${esc(ob.live.summary || '')}<br><span class="small">النبرة: ${esc(ob.live.tone || '—')} · قيم: ${esc((ob.live.values || []).join('، '))}</span></div></div>` : ''}
          <div class="grid2"><div><h4>أحداث مقترحة للخط الزمني (${a.events.length})</h4>${a.events.length ? a.events.map((e, i) => `<label class="check"><input type="checkbox" data-ev="${i}" checked><span><b class="num">${e.year}</b> — ${esc(e.title)}</span></label>`).join('') : '<p class="small muted">لم تُرصد سنوات في النصوص.</p>'}</div>
          <div><h4>عناصر هوية مرصودة</h4><dl class="kv small"><dt>الرؤية</dt><dd>${esc(a.vision || '— لم تُرصد')}</dd><dt>الرسالة</dt><dd>${esc(a.mission || '— لم تُرصد')}</dd><dt>القيم</dt><dd>${a.values.map((v) => `<span class="chip">${esc(v)}</span>`).join('') || '—'}</dd><dt>الأهداف</dt><dd>${a.goals.map((g) => esc(g)).join('<br>') || '—'}</dd><dt>رسمية تقديرية</dt><dd class="num">${a.formality}/100</dd></dl>
          <h4 style="margin-top:12px">مصطلحات متكررة</h4>${a.terms.map((x) => `<span class="chip">${esc(x.term)} <span class="tiny num">${x.count}</span></span>`).join('') || '<p class="small muted">—</p>'}</div></div>
          <div class="row" style="margin-top:16px"><button class="btn primary" id="ob-apply">${icon('check')} إضافة المختار إلى الذاكرة وإنشاء مسودة هوية</button><button class="btn ghost" id="ob-back">رجوع</button></div></div>`;
      } else {
        const m = Z.metrics(ob.orgId);
        body = `<div class="card"><h3>اكتمل الإعداد الأولي</h3><p class="muted">أُضيفت الأحداث المقترحة بحالة «بانتظار الاعتماد»، وأُنشئت مسودة هوية. الخطوات التالية تحتاج مراجعة بشرية:</p>
          <div class="grid3" style="margin:14px 0"><div class="card tight"><b>1. اعتماد الوثائق</b><p class="small muted">راجع الوثائق في مكتبة المعرفة واعتمدها لتصبح مصادر موثوقة.</p><a class="btn sm" href="#library">مكتبة المعرفة</a></div>
          <div class="card tight"><b>2. مراجعة الهوية واعتمادها</b><p class="small muted">عدّل المسودة ثم اعتمدها لتصبح الإصدار الفعّال.</p><a class="btn sm primary" href="#identity">مختبر الهوية</a></div>
          <div class="card tight"><b>3. بناء البصمة الاتصالية</b><p class="small muted">حلّل نماذج الكتابة لتحديد النبرة والمفردات.</p><a class="btn sm" href="#dna">البصمة الاتصالية</a></div></div>
          <p class="small">اكتمال الذاكرة: <b class="num">${m.memory}%</b> · اكتمال الهوية: <b class="num">${m.identity}%</b></p>
          <button class="btn ghost" id="ob-new">إعداد منظمة أخرى</button></div>`;
      }
      const inner = `<div class="page-head"><div><h1>${Z.t('إعداد منظمة جديدة')}</h1><p>أربع خطوات لبناء الفهم الأولي لمنظمتك.</p></div></div>
        <div class="steps">${st.map((s, i) => `<span class="${ob.step === i + 1 ? 'on' : ob.step > i + 1 ? 'done' : ''}">${ob.step > i + 1 ? '✓ ' : (i + 1) + '. '}${s}</span>`).join('')}</div>${body}`;
      return full ? `<div class="content" style="max-width:980px"><div class="row between" style="margin-bottom:16px"><a class="brand" href="#home">${Z.mark()}<span>ذَكاء</span></a><button class="btn ghost sm" id="ob-logout">${icon('logout')} خروج</button></div>${inner}</div>` : inner;
    },
    bind(r) {
      const lo = $('#ob-logout', r); if (lo) lo.onclick = () => { Z.Session.clear(); location.hash = '#login'; };
      const f1 = $('#ob1', r);
      if (f1) f1.onsubmit = (e) => {
        e.preventDefault();
        U().guard(() => {
          const org = Z.Admin.createOrganization({ name: $('#o-name', r).value.trim(), name_en: $('#o-en', r).value.trim(), sector: $('#o-sector', r).value, type: $('#o-type', r).value.trim(), founded: Number($('#o-founded', r).value) || null, city: $('#o-city', r).value.trim(), description: $('#o-desc', r).value.trim(), website: $('#o-web', r).value.trim() });
          ob.orgId = org.id; ob.step = 2; ob.docIds = []; ob.analysis = null; ob.live = null;
          Z.progress.mark('createdOrg'); Z.progress.mark('orgData');
          U().toast('أُنشئت المنظمة: ' + org.name, 'ok');
          Z.app.render();
        });
      };
      const fi = $('#ob-files', r), drop = $('#drop', r);
      const handle = async (files) => { ob.busy = true; Z.app.refresh(); await U().guard(() => addFiles(Array.from(files), ob.orgId)); ob.busy = false; Z.app.refresh(); };
      if (fi) fi.onchange = () => handle(fi.files);
      if (drop) { drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over'); drop.ondrop = (e) => { e.preventDefault(); handle(e.dataTransfer.files); }; }
      const sm = $('#ob-sample', r);
      if (sm) sm.onclick = () => U().guard(() => {
        const org = R().org(ob.orgId);
        Z.seed.sampleDocsFor(org).forEach((s) => { const d = R().insert('documents', { title: s.title, category: s.category, ext: s.ext, size: s.text.length * 2, source: 'وثيقة نموذجية (Demo Data)', doc_date: new Date().toISOString().slice(0, 10), version: '1.0', status: 'pending', extraction: 'sample', uploaded_by: S().userId }, { orgId: ob.orgId }); R().setText(d.id, s.text, ob.orgId); ob.docIds.push(d.id); });
        Z.progress.mark('uploaded'); Z.app.refresh();
      });
      const n2 = $('#ob-next2', r); if (n2) n2.onclick = () => { ob.step = 3; ob.analysis = null; Z.app.refresh(); };
      const sk = $('#ob-skip', r); if (sk) sk.onclick = () => { ob.step = 4; Z.app.refresh(); };
      const bk = $('#ob-back', r); if (bk) bk.onclick = () => { ob.step = 2; Z.app.refresh(); };
      const lv = $('#ob-live', r);
      if (lv) lv.onclick = async () => {
        lv.disabled = true; lv.innerHTML = '<span class="spinner"></span> جارٍ التحليل…';
        try { const txt = ob.docIds.map((id) => Z.Store.texts[id] || '').join('\n\n'); ob.live = await Z.AIProviderFactory.get().analyze(txt, R().org(ob.orgId)); if (!ob.live) throw new Error('المزوّد الحالي لا يدعم التحليل الحي'); if (ob.live.events && ob.live.events.length) { ob.analysis.events = ob.live.events.filter((e) => e && e.year).map((e) => ({ ...e, source_doc_id: ob.docIds[0], origin: 'live_ai' })); } if (ob.live.vision) ob.analysis.vision = ob.live.vision; if (ob.live.mission) ob.analysis.mission = ob.live.mission; if (ob.live.values && ob.live.values.length) ob.analysis.values = ob.live.values; }
        catch (e) { U().toast(e.message, 'bad'); }
        Z.app.refresh();
      };
      const ap = $('#ob-apply', r);
      if (ap) ap.onclick = () => U().guard(() => {
        const a = ob.analysis;
        $$('[data-ev]', r).forEach((c) => { if (!c.checked) return; const e = a.events[Number(c.dataset.ev)]; R().insert('historical_events', { year: e.year, title: e.title, description: e.description, category: 'مستخرج من الوثائق', source_doc_id: e.source_doc_id, status: 'pending', origin: e.origin || 'demo_analysis', created_by: S().userId }, { orgId: ob.orgId }); });
        createIdentityDraft(ob.orgId, a);
        ob.step = 4; U().toast('أُضيفت الأحداث وأُنشئت مسودة الهوية', 'ok'); Z.app.refresh();
      });
      const nw = $('#ob-new', r); if (nw) nw.onclick = () => { ob.step = 1; ob.orgId = null; ob.docIds = []; Z.app.refresh(); };
    }
  };

  /* ======================= DASHBOARD ======================= */
  V.dashboard = {
    title: 'لوحة القيادة',
    render() {
      const org = R().org();
      const m = Z.metrics();
      const ip = m.identityProfile.approved;
      const alerts = [];
      if (m.pendingDocs) alerts.push(['warn', `${m.pendingDocs} وثيقة بانتظار المراجعة والاعتماد قبل استخدامها مصدراً`, 'library']);
      const pEv = R().list('historical_events').filter((e) => e.status === 'pending').length;
      if (pEv) alerts.push(['warn', `${pEv} حدث تاريخي مقترح بانتظار الاعتماد`, 'memory']);
      if (m.unsourced) alerts.push(['bad', `${m.unsourced} حدث معتمد بلا مصدر موثق`, 'memory']);
      if (m.identityProfile.draft) alerts.push(['info', `مسودة هوية (إصدار ${m.identityProfile.draft.version}) بانتظار المراجعة`, 'identity']);
      if (!ip) alerts.push(['bad', 'لا توجد هوية معتمدة — سيعمل المحرك دون مرجعية هوية', 'identity']);
      if (!Z.Ctx.dna(org.id).approved) alerts.push(['bad', 'لا توجد بصمة اتصالية معتمدة', 'dna']);
      R().list('compliance_rules').filter((x) => x.active && Z.Compliance.staleness(x).stale).forEach((x) => alerts.push(['warn', `قاعدة الامتثال ${x.code} تحتاج مراجعة (${x.source_incomplete ? 'مرجع غير مكتمل' : 'آخر تحديث قبل أكثر من سنة'})`, 'compliance']));
      const warnContents = R().list('generated_contents').filter((g) => g.score && g.score.unsupportedCount).length;
      if (warnContents) alerts.push(['bad', `${warnContents} محتوى يتضمن ادعاءات دون مصدر`, 'authenticity']);
      const logs = R().list('audit_logs').slice(-8).reverse();
      const AL = { create: 'أنشأ', update: 'عدّل', delete: 'حذف', approve: 'اعتمد', reject: 'رفض', login: 'سجّل الدخول', switch: 'بدّل المنظمة', grant: 'منح عضوية', role: 'غيّر دوراً', revoke: 'ألغى عضوية', submit: 'رفع للاعتماد', generate: 'ولّد محتوى', logout: 'سجّل الخروج', restore: 'استعاد إصداراً' };
      const EN = { documents: 'وثيقة', historical_events: 'حدثاً', identity_profiles: 'ملف هوية', communication_profiles: 'بصمة اتصالية', generated_contents: 'محتوى', compliance_rules: 'قاعدة امتثال', organizations: 'المنظمة', memberships: 'عضوية', knowledge_items: 'عنصر معرفة', users: '', content_requests: 'طلب محتوى' };
      return `<div class="page-head"><div><h1>${esc(org.name)}</h1><p>${esc(org.description || '')}</p></div><div class="row"><a class="btn primary" href="#studio">${icon('pen')} محتوى جديد</a><a class="btn" href="#library">${icon('upload')} رفع وثيقة</a></div></div>
        ${org.is_demo ? `<div class="notice demo small" style="margin-bottom:16px">${icon('flag')}<div><b>Demo Data:</b> هذه منظمة خيالية ببيانات تجريبية لأغراض العرض. أي تشابه مع جهات حقيقية غير مقصود.</div></div>` : ''}
        <div class="grid3">${[['memory', 'اكتمال الذاكرة المؤسسية', m.memory, `${m.approvedEvents} حدثاً معتمداً`], ['identity', 'اكتمال الهوية', m.identity, ip ? `الإصدار ${ip.version} معتمد` : 'غير معتمدة'], ['dna', 'اكتمال البصمة الاتصالية', m.dna, Z.Ctx.dna(org.id).approved ? 'معتمدة' : 'غير معتمدة']].map(([r, l, p, s]) => `<a class="card comp-card" href="#${r}" style="text-decoration:none;color:inherit">${U().ring(p, l)}<div><h3 style="margin:0 0 4px">${l}</h3><span class="small muted">${s}</span></div></a>`).join('')}</div>
        <div class="grid4" style="margin-top:14px">${[['الوثائق', m.docs, 'library'], ['الأحداث التاريخية', m.events, 'memory'], ['المحتويات المولّدة', m.contents, 'authenticity'], ['آخر تحديث للهوية', ip ? Z.fmtDate(ip.approved_at || ip.created_at) : '—', 'identity']].map(([l, v, r]) => `<a class="card kpi" href="#${r}" style="text-decoration:none;color:inherit"><span class="l">${l}</span><span class="v num">${v}</span></a>`).join('')}</div>
        <div class="grid2" style="margin-top:14px">
          <div class="card"><div class="card-head"><h3>التنبيهات</h3><span class="badge num">${alerts.length}</span></div>${alerts.length ? alerts.map(([k, t, r]) => `<div class="alert-item"><span class="badge ${k}">${k === 'bad' ? 'مهم' : k === 'warn' ? 'مراجعة' : 'معلومة'}</span><span class="small">${esc(t)}</span><a href="#${r}">فتح</a></div>`).join('') : U().empty('check', 'لا توجد تنبيهات', 'كل شيء محدّث.')}</div>
          <div class="card"><div class="card-head"><h3>الأنشطة الأخيرة</h3><a class="small" href="#settings" data-tab="audit">سجل التدقيق</a></div>${logs.length ? `<ul class="feed">${logs.map((l) => `<li><span class="dot"></span><span><b>${esc(U().userName(l.user_id))}</b> ${AL[l.action] || esc(l.action)} ${EN[l.entity] || ''} ${l.detail ? '«' + esc(l.detail) + '»' : ''}<br><span class="tiny">${Z.ago(l.at)}</span></span></li>`).join('')}</ul>` : U().empty('history', 'لا أنشطة بعد', '')}</div>
        </div>`;
    },
    bind(r) { $$('[data-tab]', r).forEach((a) => (a.onclick = () => { Z.settingsTab = a.dataset.tab; })); }
  };

  /* ======================= HISTORICAL MEMORY ======================= */
  const mem = { q: '', cat: '', status: '', mode: 'year' };
  const CATS = ['تأسيس', 'تحول استراتيجي', 'قرارات', 'إنجازات', 'مبادرات', 'برامج', 'شراكات', 'مستخرج من الوثائق'];
  function eventForm(ev) {
    const docs = R().list('documents');
    const canApprove = S().can('approve');
    return U().modal({
      title: ev ? 'تعديل حدث' : 'إضافة حدث تاريخي',
      body: `<form id="ev-f"><div class="grid2"><div class="field"><label class="f" for="ev-y">السنة *</label><input class="input" id="ev-y" type="number" min="1900" max="2100" required value="${esc(ev ? ev.year : new Date().getFullYear())}" inputmode="numeric"></div>
        <div class="field"><label class="f" for="ev-c">التصنيف</label><select class="input" id="ev-c">${CATS.map((c) => `<option ${ev && ev.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
        <div class="field"><label class="f" for="ev-t">عنوان الحدث *</label><input class="input" id="ev-t" required value="${esc(ev ? ev.title : '')}"></div>
        <div class="field"><label class="f" for="ev-d">الوصف</label><textarea class="input" id="ev-d">${esc(ev ? ev.description : '')}</textarea></div>
        <div class="field"><label class="f" for="ev-s">المصدر</label><select class="input" id="ev-s"><option value="">— بلا مصدر (سيظهر تحذير) —</option>${docs.map((d) => `<option value="${esc(d.id)}" ${ev && ev.source_doc_id === d.id ? 'selected' : ''}>${esc(d.title)}${d.status !== 'approved' ? ' (غير معتمدة)' : ''}</option>`).join('')}</select></div>
        <p class="tiny">${canApprove ? 'بصفتك مديراً يمكنك اعتماد الحدث مباشرة.' : 'سيُحفظ الحدث بحالة «بانتظار الاعتماد» حتى يعتمده مدير.'}</p></form>`,
      foot: `<button class="btn" data-close>إلغاء</button>${canApprove ? '<button class="btn" id="ev-save-p">حفظ بانتظار الاعتماد</button>' : ''}<button class="btn primary" id="ev-save">${canApprove ? 'حفظ واعتماد' : 'حفظ'}</button>`,
      onMount: (m) => {
        const save = (approve) => U().guard(() => {
          const f = $('#ev-f', m); if (!f.reportValidity()) return;
          const rec = { year: Number($('#ev-y', m).value), category: $('#ev-c', m).value, title: $('#ev-t', m).value.trim(), description: $('#ev-d', m).value.trim(), source_doc_id: $('#ev-s', m).value || null, status: approve ? 'approved' : 'pending' };
          if (ev) R().update('historical_events', ev.id, rec, { action: approve ? 'approve' : 'update', perm: approve ? 'approve' : 'write' });
          else R().insert('historical_events', { ...rec, created_by: S().userId }, { perm: approve ? 'approve' : 'write' });
          U().closeModal(); U().toast('حُفظ الحدث', 'ok'); Z.app.refresh();
        });
        $('#ev-save', m).onclick = () => save(canApprove);
        const p = $('#ev-save-p', m); if (p) p.onclick = () => save(false);
      }
    });
  }
  Z.openDocPreview = function (docId, highlight) {
    const d = R().get('documents', docId); if (!d) return U().toast('الوثيقة غير متاحة', 'bad');
    let txt = esc(R().text(docId) || '— لا يوجد نص مستخرج لهذه الوثيقة —');
    if (highlight) { const h = esc(highlight).slice(0, 60); if (h.length > 6) txt = txt.replace(h, `<mark>${h}</mark>`); }
    U().modal({ title: d.title, wide: true, body: `<div class="row" style="margin-bottom:10px">${U().statusBadge(d.status)}<span class="badge">${esc(d.ext.toUpperCase())}</span><span class="badge">${esc(d.category)}</span><span class="tiny">الإصدار ${esc(d.version)} · تاريخ الوثيقة ${esc(d.doc_date || '—')} · المصدر: ${esc(d.source)}</span></div>${d.status !== 'approved' ? `<div class="notice warn small" style="margin-bottom:10px">${icon('alert')} هذه الوثيقة غير معتمدة؛ لا تُستخدم مصدراً في التوليد أو التحقق.</div>` : ''}<div class="doc-preview">${txt}</div>` });
  };
  V.memory = {
    title: 'الذاكرة التاريخية',
    render() {
      const docs = R().list('documents');
      let ev = R().list('historical_events').slice().sort((a, b) => a.year - b.year);
      const years = Array.from(new Set(ev.map((e) => e.year)));
      if (mem.q) { const q = Z.text.norm(mem.q); ev = ev.filter((e) => Z.text.norm(e.title + ' ' + e.description + ' ' + e.year).includes(q)); }
      if (mem.cat) ev = ev.filter((e) => e.category === mem.cat);
      if (mem.status) ev = ev.filter((e) => e.status === mem.status);
      const groups = {};
      ev.forEach((e) => { const k = mem.mode === 'year' ? e.year : e.category; (groups[k] = groups[k] || []).push(e); });
      const card = (e) => {
        const d = docs.find((x) => x.id === e.source_doc_id);
        const src = d ? `<button class="btn ghost sm" data-doc="${esc(d.id)}" data-hl="${esc(e.title.slice(0, 30))}">${icon('link')} ${esc(d.title)}</button>${d.status !== 'approved' ? '<span class="badge warn">المصدر غير معتمد</span>' : ''}` : e.knowledge_id ? `<span class="badge info">${icon('link')} مصدر: عنصر معرفة معتمد</span>` : '<span class="badge bad">بلا مصدر موثق</span>';
        return `<div class="tl-item ${e.status === 'pending' ? 'pending' : ''}"><div class="row between"><h4>${mem.mode === 'cat' ? `<span class="num">${e.year}</span> — ` : ''}${esc(e.title)}</h4><div class="row">${U().statusBadge(e.status)}<span class="badge">${esc(e.category)}</span>${e.origin === 'demo_analysis' ? U().demo('Demo Analysis') : e.origin === 'live_ai' ? '<span class="badge info">تحليل AI</span>' : ''}</div></div>
          <p class="small muted" style="margin:4px 0 8px">${esc(e.description || '')}</p><div class="row">${src}<span class="grow" style="flex:1"></span>
          ${e.status === 'pending' ? `<button class="btn sm" data-approve="${esc(e.id)}"${U().dis('approve')}>${icon('check')} اعتماد</button>` : ''}
          <button class="btn ghost sm" data-edit="${esc(e.id)}"${U().dis('write')}>${icon('edit')}</button><button class="btn ghost sm" data-del="${esc(e.id)}"${U().dis('write')}>${icon('trash')}</button></div></div>`;
      };
      return `<div class="page-head"><div><h1>${Z.t('الذاكرة التاريخية')}</h1><p>الخط الزمني الموثّق للمنظمة. لا يدخل الحدث في التوليد إلا بعد اعتماده، ويُحذَّر من الأحداث التي لا مصدر لها.</p></div><button class="btn primary" id="ev-add"${U().dis('write')}>${icon('plus')} إضافة حدث</button></div>
        <div class="card tight" style="margin-bottom:16px"><div class="row"><div style="flex:2;min-width:200px"><input class="input" id="m-q" placeholder="ابحث في التاريخ المؤسسي…" value="${esc(mem.q)}" aria-label="بحث"></div>
          <select class="input" id="m-cat" style="flex:1;min-width:150px" aria-label="التصنيف"><option value="">كل التصنيفات</option>${CATS.map((c) => `<option ${mem.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
          <select class="input" id="m-st" style="flex:1;min-width:150px" aria-label="الحالة"><option value="">كل الحالات</option><option value="approved" ${mem.status === 'approved' ? 'selected' : ''}>معتمد</option><option value="pending" ${mem.status === 'pending' ? 'selected' : ''}>بانتظار الاعتماد</option></select>
          <div class="seg" role="group" aria-label="طريقة العرض"><button data-mode="year" class="${mem.mode === 'year' ? 'on' : ''}">حسب السنوات</button><button data-mode="cat" class="${mem.mode === 'cat' ? 'on' : ''}">حسب التصنيف</button></div></div>
          <div class="row" style="margin-top:10px">${years.map((y) => `<a class="chip num" href="#memory" data-jump="${y}">${y}</a>`).join('')}</div></div>
        ${ev.length ? `<div class="tl">${Object.keys(groups).map((k) => `<div class="tl-year num" id="y-${esc(k)}">${esc(k)}</div>${groups[k].map(card).join('')}`).join('')}</div>` : U().empty('clock', 'لا توجد أحداث مطابقة', mem.q || mem.cat || mem.status ? 'غيّر عوامل التصفية.' : 'ابدأ بإضافة حدث أو رفع وثائق لاستخراج الأحداث.')}`;
    },
    bind(r) {
      const q = $('#m-q', r); q.oninput = Z.debounce(() => { mem.q = q.value; Z.app.refresh(); setTimeout(() => { const n = $('#m-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 0); }, 300);
      $('#m-cat', r).onchange = (e) => { mem.cat = e.target.value; Z.app.refresh(); };
      $('#m-st', r).onchange = (e) => { mem.status = e.target.value; Z.app.refresh(); };
      $$('[data-mode]', r).forEach((b) => (b.onclick = () => { mem.mode = b.dataset.mode; Z.app.refresh(); }));
      $$('[data-jump]', r).forEach((a) => (a.onclick = (e) => { e.preventDefault(); if (mem.mode !== 'year') { mem.mode = 'year'; Z.app.refresh(); } const t = document.getElementById('y-' + a.dataset.jump); t && t.scrollIntoView({ behavior: 'smooth' }); }));
      $('#ev-add', r).onclick = () => eventForm(null);
      $$('[data-edit]', r).forEach((b) => (b.onclick = () => eventForm(R().get('historical_events', b.dataset.edit))));
      $$('[data-doc]', r).forEach((b) => (b.onclick = () => Z.openDocPreview(b.dataset.doc, b.dataset.hl)));
      $$('[data-approve]', r).forEach((b) => (b.onclick = () => U().guard(() => {
        const e = R().get('historical_events', b.dataset.approve);
        const d = e.source_doc_id && R().get('documents', e.source_doc_id);
        if (d && d.status !== 'approved') return U().toast('اعتمد الوثيقة المصدر أولاً في مكتبة المعرفة: ' + d.title, 'bad');
        R().update('historical_events', e.id, { status: 'approved', approved_by: S().userId }, { perm: 'approve', action: 'approve' });
        U().toast(e.source_doc_id ? 'اعتُمد الحدث' : 'اعتُمد الحدث — تنبيه: بلا مصدر موثق', e.source_doc_id ? 'ok' : ''); Z.app.refresh();
      })));
      $$('[data-del]', r).forEach((b) => (b.onclick = async () => { if (await U().confirm('حذف الحدث', 'سيُحذف الحدث من الذاكرة التاريخية ويُسجَّل ذلك في سجل التدقيق.', 'حذف', true)) U().guard(() => { R().remove('historical_events', b.dataset.del); Z.app.refresh(); }); }));
    }
  };

  /* ======================= IDENTITY LAB ======================= */
  const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
  function identityForm(p) {
    U().modal({
      title: `تحرير مسودة الهوية — إصدار ${p.version}`, wide: true,
      body: `<form id="id-f"><div class="field"><label class="f" for="i-v">الرؤية</label><textarea class="input" id="i-v" rows="2">${esc(p.vision)}</textarea></div>
        <div class="field"><label class="f" for="i-m">الرسالة</label><textarea class="input" id="i-m" rows="3">${esc(p.mission)}</textarea></div>
        <div class="grid2"><div class="field"><label class="f" for="i-val">القيم (سطر لكل قيمة: القيمة: الوصف)</label><textarea class="input" id="i-val" rows="6">${esc(p.values.map((v) => v.name + (v.desc ? ': ' + v.desc : '')).join('\n'))}</textarea></div>
        <div class="field"><label class="f" for="i-per">الشخصية المؤسسية (سطر لكل سمة)</label><textarea class="input" id="i-per" rows="6">${esc(p.personality.join('\n'))}</textarea></div>
        <div class="field"><label class="f" for="i-g">الأهداف الاستراتيجية (سطر لكل هدف)</label><textarea class="input" id="i-g" rows="5">${esc(p.goals.join('\n'))}</textarea></div>
        <div class="field"><label class="f" for="i-d">السمات المميزة (سطر لكل سمة)</label><textarea class="input" id="i-d" rows="5">${esc(p.differentiators.join('\n'))}</textarea></div></div>
        <div class="field"><label class="f" for="i-n">ملاحظة الإصدار</label><input class="input" id="i-n" value="${esc(p.note || '')}"></div></form>`,
      foot: `<button class="btn" data-close>إلغاء</button><button class="btn primary" id="i-save">${icon('save')} حفظ المسودة</button>`,
      onMount: (m) => { $('#i-save', m).onclick = () => U().guard(() => {
        R().update('identity_profiles', p.id, { vision: $('#i-v', m).value.trim(), mission: $('#i-m', m).value.trim(), values: lines($('#i-val', m).value).map((l) => { const [n, ...d] = l.split(/[:：]/); return { name: n.trim(), desc: d.join(':').trim() }; }), personality: lines($('#i-per', m).value), goals: lines($('#i-g', m).value), differentiators: lines($('#i-d', m).value), note: $('#i-n', m).value.trim(), status: 'draft' });
        Z.progress.mark('identityBuilt'); U().closeModal(); U().toast('حُفظت المسودة', 'ok'); Z.app.refresh();
      }); }
    });
  }
  const diffList = (a = [], b = []) => { const A = new Set(a), B = new Set(b); return [...b.filter((x) => !A.has(x)).map((x) => `<span class="chip diff-add">+ ${esc(x)}</span>`), ...a.filter((x) => !B.has(x)).map((x) => `<span class="chip diff-del">${esc(x)}</span>`)].join('') || '<span class="tiny">بلا تغيير</span>'; };
  const idBlock = (p) => `<div class="grid2"><div class="card tight"><h4 class="muted">الرؤية</h4><p style="font-size:18px;margin:6px 0 0">${esc(p.vision || '—')}</p></div><div class="card tight"><h4 class="muted">الرسالة</h4><p style="margin:6px 0 0">${esc(p.mission || '—')}</p></div></div>
    <div class="card tight" style="margin-top:14px"><h4 class="muted" style="margin-bottom:8px">القيم المؤسسية</h4><div class="grid3">${p.values.map((v) => `<div><b>${esc(v.name)}</b><p class="small muted" style="margin:2px 0 0">${esc(v.desc || '— بلا وصف')}</p></div>`).join('') || '<p class="small muted">—</p>'}</div></div>
    <div class="grid3" style="margin-top:14px"><div class="card tight"><h4 class="muted">الشخصية المؤسسية</h4>${p.personality.map((x) => `<span class="chip">${esc(x)}</span>`).join('') || '—'}</div><div class="card tight"><h4 class="muted">الأهداف الاستراتيجية</h4><ol class="small" style="padding-inline-start:18px;margin:6px 0 0">${p.goals.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div><div class="card tight"><h4 class="muted">السمات المميزة</h4><ul class="small" style="padding-inline-start:18px;margin:6px 0 0">${p.differentiators.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
  function identityAnalysis(p) {
    const orgId = S().orgId;
    const docs = R().list('documents').filter((d) => d.status === 'approved');
    const all = Z.text.norm(docs.map((d) => Z.Store.texts[d.id] || '').join(' '));
    const valsIn = p.values.filter((v) => all.includes(Z.text.norm(v.name)));
    const desc = p.values.filter((v) => v.desc).length;
    const goalsMeasurable = p.goals.filter((g) => /\d/.test(g)).length;
    const contents = R().list('generated_contents').map((g) => g.body || '').join(' ');
    const valsUsed = p.values.filter((v) => Z.text.norm(contents).includes(Z.text.norm(v.name)));
    void orgId;
    return [
      ['حضور القيم في الوثائق المعتمدة', p.values.length ? Math.round(100 * valsIn.length / p.values.length) : 0, `${valsIn.length} من ${p.values.length} قيمة وردت نصاً في ${docs.length} وثيقة معتمدة.`],
      ['تعريف القيم', p.values.length ? Math.round(100 * desc / p.values.length) : 0, `${desc} قيمة لها وصف سلوكي يوضّح معناها.`],
      ['قابلية قياس الأهداف', p.goals.length ? Math.round(100 * goalsMeasurable / p.goals.length) : 0, `${goalsMeasurable} من ${p.goals.length} أهداف تتضمن مستهدفاً رقمياً.`],
      ['انعكاس القيم في المحتوى المولّد', p.values.length ? Math.round(100 * valsUsed.length / p.values.length) : 0, `${valsUsed.length} قيمة ظهرت في المحتويات المحفوظة.`]
    ];
  }
  V.identity = {
    title: 'مختبر الهوية',
    render() {
      const id = Z.Ctx.identity(S().orgId);
      const ap = id.approved, dr = id.draft;
      const cur = ap || dr;
      const an = cur ? identityAnalysis(cur) : [];
      return `<div class="page-head"><div><h1>${Z.t('مختبر الهوية')}</h1><p>ملف الهوية المؤسسية المعتمد هو المرجع الذي يبني عليه المحرك كل محتوى. التعديل يتم في مسودة، ولا تُستخدم إلا بعد اعتمادها.</p></div>
        <div class="row">${dr ? '' : `<button class="btn" id="id-new"${U().dis('write')}>${icon('edit')} مسودة جديدة من المعتمد</button>`}<button class="btn primary" id="id-build"${U().dis('write')}>${icon('sparkle')} بناء من الوثائق</button></div></div>
        ${dr ? `<div class="card" style="margin-bottom:16px;border-color:var(--gold)"><div class="card-head"><div><h3>مسودة الهوية — إصدار ${dr.version}</h3><span class="tiny">${esc(dr.note || '')} · أنشأها ${esc(U().userName(dr.created_by))} · ${Z.fmtDate(dr.created_at)}</span></div><div class="row">${U().statusBadge(dr.status)}${dr.origin === 'demo_analysis' ? U().demo('مبنية من Demo Analysis') : ''}</div></div>
          ${ap ? `<div class="notice small" style="margin-bottom:12px">${icon('info')}<div><b>الفروقات عن الإصدار المعتمد ${ap.version}:</b><br>القيم: ${diffList(ap.values.map((v) => v.name), dr.values.map((v) => v.name))}<br>الأهداف: ${diffList(ap.goals, dr.goals)}${ap.vision !== dr.vision ? '<br>الرؤية: <span class="diff-add">تغيّرت</span>' : ''}${ap.mission !== dr.mission ? '<br>الرسالة: <span class="diff-add">تغيّرت</span>' : ''}</div></div>` : ''}
          ${idBlock(dr)}
          <div class="row" style="margin-top:14px"><button class="btn" id="id-edit"${U().dis('write')}>${icon('edit')} تحرير</button>
          ${dr.status === 'draft' ? `<button class="btn" id="id-submit"${U().dis('write')}>${icon('upload')} رفع للمراجعة</button>` : ''}
          <button class="btn primary" id="id-approve"${U().dis('approve', 'الاعتماد متاح للمالك والمدير فقط')}>${icon('check')} اعتماد كإصدار فعّال</button>
          <button class="btn ghost danger" id="id-discard"${U().dis('write')}>${icon('trash')} تجاهل المسودة</button></div></div>` : ''}
        ${ap ? `<div class="card"><div class="card-head"><div><h3>الهوية المعتمدة — إصدار ${ap.version}</h3><span class="tiny">اعتمدها ${esc(U().userName(ap.approved_by))} · ${Z.fmtDate(ap.approved_at)}</span></div>${U().statusBadge('approved')}</div>${idBlock(ap)}</div>` : !dr ? U().empty('fingerprint', 'لا توجد هوية بعد', 'ابنِ مسودة من الوثائق أو أنشئها يدوياً ثم اعتمدها.') : `<div class="notice bad">${icon('alert')} لا توجد هوية معتمدة بعد؛ يعمل المحرك دون مرجعية هوية حتى تُعتمد المسودة.</div>`}
        <div class="grid2" style="margin-top:16px"><div class="card"><div class="card-head"><h3>تحليل الهوية</h3>${U().demo('Demo Analysis')}</div>${an.length ? `<div class="bars">${an.map(([l, p, ex]) => `<div class="comp-row"><div class="row"><span>${l}</span><b class="num">${p}%</b></div>${U().meter(p, U().scoreClass(p))}<p>${ex}</p></div>`).join('')}</div><p class="tiny">مؤشرات محسوبة فعلياً بمقارنة نصية بين ملف الهوية والوثائق والمحتوى، وليست حكماً بنموذج ذكاء اصطناعي.</p>` : '<p class="muted small">لا يوجد ملف هوية للتحليل.</p>'}</div>
        <div class="card"><div class="card-head"><h3>سجل الإصدارات</h3></div><table class="stack-t"><thead><tr><th>الإصدار</th><th>الحالة</th><th>التاريخ</th><th>ملاحظة</th><th></th></tr></thead><tbody>${id.all.map((p) => `<tr><td class="num">${p.version}</td><td>${U().statusBadge(p.status)}</td><td class="num">${Z.fmtDate(p.approved_at || p.created_at)}</td><td class="small">${esc(p.note || '')}</td><td><button class="btn ghost sm" data-view="${esc(p.id)}">${icon('eye')}</button>${p.status === 'archived' && !dr ? `<button class="btn ghost sm" data-restore="${esc(p.id)}" title="استعادة كمسودة"${U().dis('write')}>${icon('history')}</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
    },
    bind(r) {
      const orgId = S().orgId;
      const id = Z.Ctx.identity(orgId);
      const nb = $('#id-new', r);
      if (nb) nb.onclick = () => U().guard(() => {
        const ap = id.approved; const ver = Math.max(0, ...id.all.map((p) => p.version)) + 1;
        const p = R().insert('identity_profiles', { version: ver, status: 'draft', vision: ap ? ap.vision : '', mission: ap ? ap.mission : '', values: ap ? Z.clone(ap.values) : [], personality: ap ? ap.personality.slice() : [], goals: ap ? ap.goals.slice() : [], differentiators: ap ? ap.differentiators.slice() : [], note: 'تحديث على الإصدار ' + (ap ? ap.version : '—'), created_by: S().userId }, { detail: 'مسودة هوية — إصدار ' + ver });
        Z.progress.mark('identityBuilt'); Z.app.refresh(); identityForm(p);
      });
      $('#id-build', r).onclick = () => U().guard(() => {
        if (id.draft) return U().toast('توجد مسودة قائمة؛ اعتمدها أو تجاهلها أولاً', 'bad');
        const docs = R().list('documents');
        let ids = docs.filter((d) => d.status === 'approved').map((d) => d.id);
        const usedPending = !ids.length;
        if (usedPending) ids = docs.map((d) => d.id);
        if (!ids.length) return U().toast('لا توجد وثائق للتحليل — ارفع وثائق في مكتبة المعرفة', 'bad');
        const a = Z.aggregateAnalysis(orgId, ids);
        createIdentityDraft(orgId, a, usedPending ? 'مسودة من وثائق غير معتمدة — تحتاج تحقق' : 'مسودة مبنية من الوثائق المعتمدة (Demo Analysis)');
        Z.progress.mark('analyzed');
        U().toast(usedPending ? 'أُنشئت المسودة من وثائق غير معتمدة بعد — راجعها بعناية' : 'أُنشئت مسودة الهوية من الوثائق المعتمدة', usedPending ? '' : 'ok');
        Z.app.refresh();
      });
      const dr = id.draft;
      if (dr) {
        $('#id-edit', r).onclick = () => identityForm(dr);
        const sb = $('#id-submit', r); if (sb) sb.onclick = () => U().guard(() => { R().update('identity_profiles', dr.id, { status: 'pending_review' }, { action: 'submit' }); U().toast('رُفعت المسودة للمراجعة'); Z.app.refresh(); });
        $('#id-approve', r).onclick = async () => {
          if (!S().can('approve')) return U().toast('الاعتماد متاح للمالك والمدير فقط', 'bad');
          if (!dr.vision || !dr.mission || dr.values.length < 1) return U().toast('أكمل الرؤية والرسالة وقيمة واحدة على الأقل قبل الاعتماد', 'bad');
          if (!(await U().confirm('اعتماد الهوية', `سيصبح الإصدار ${dr.version} المرجع الفعّال لكل المحتوى، ويُؤرشف الإصدار الحالي.`, 'اعتماد'))) return;
          U().guard(() => {
            if (id.approved) R().update('identity_profiles', id.approved.id, { status: 'archived' }, { perm: 'approve', action: 'update', detail: 'أرشفة الإصدار ' + id.approved.version });
            R().update('identity_profiles', dr.id, { status: 'approved', approved_by: S().userId, approved_at: Z.now() }, { perm: 'approve', action: 'approve', detail: 'اعتماد الهوية — الإصدار ' + dr.version });
            Z.progress.mark('identityApproved'); U().toast('اعتُمدت الهوية — الإصدار ' + dr.version, 'ok'); Z.app.refresh();
          });
        };
        $('#id-discard', r).onclick = async () => { if (await U().confirm('تجاهل المسودة', 'ستُحذف المسودة نهائياً.', 'حذف', true)) U().guard(() => { R().remove('identity_profiles', dr.id); Z.app.refresh(); }); };
      }
      $$('[data-view]', r).forEach((b) => (b.onclick = () => { const p = R().get('identity_profiles', b.dataset.view); U().modal({ title: `الهوية — إصدار ${p.version}`, wide: true, body: `<div class="row" style="margin-bottom:12px">${U().statusBadge(p.status)}<span class="tiny">${esc(p.note || '')}</span></div>${idBlock(p)}` }); }));
      $$('[data-restore]', r).forEach((b) => (b.onclick = () => U().guard(() => {
        const p = R().get('identity_profiles', b.dataset.restore); const ver = Math.max(0, ...id.all.map((x) => x.version)) + 1;
        R().insert('identity_profiles', { ...Z.clone(p), id: undefined, version: ver, status: 'draft', note: 'استعادة من الإصدار ' + p.version, approved_by: null, approved_at: null, created_by: S().userId }, { detail: 'استعادة الإصدار ' + p.version });
        U().toast('أُنشئت مسودة من الإصدار ' + p.version); Z.app.refresh();
      })));
    }
  };

  /* ======================= COMMUNICATION DNA ======================= */
  const emptyDNA = () => ({ formality: 65, warmth: 55, sentence_target: 18, addressing: '', message_nature: '', preferred_terms: [], avoid_terms: [], glossary: [], registers: { media: { label: 'الخطاب الإعلامي', formality: 60, guidance: '' }, admin: { label: 'الخطاب الإداري', formality: 85, guidance: '' }, awareness: { label: 'الخطاب التوعوي', formality: 50, guidance: '' } }, audiences: [] });
  function dnaDraft(orgId) {
    const d = Z.Ctx.dna(orgId);
    if (d.draft) return d.draft;
    const base = d.approved ? Z.clone(d.approved) : emptyDNA();
    delete base.id; delete base.approved_by;
    const ver = Math.max(0, ...d.all.map((p) => p.version || 0)) + 1;
    return R().insert('communication_profiles', { ...base, version: ver, status: 'draft', origin: base.origin || 'manual' }, { detail: 'مسودة بصمة — إصدار ' + ver });
  }
  function dnaAnalysis(orgId) {
    const samples = R().list('knowledge_items').filter((k) => /^sample/.test(k.kind) && k.status === 'approved').map((k) => k.text);
    const docs = R().list('documents').filter((d) => d.status === 'approved' || d.category === 'الاتصال').map((d) => Z.Store.texts[d.id] || '');
    const txt = [...samples, ...docs].join('\n');
    if (!txt.trim()) return null;
    const a = Z.Docs.analyze(txt);
    const sampleTxt = samples.join('\n');
    const sa = sampleTxt ? Z.Docs.analyze(sampleTxt) : a;
    return { ...a, sampleCount: samples.length, docCount: docs.length, sampleAvg: sa.avgSentence, sampleFormality: sa.formality };
  }
  let dnaShowAnalysis = false;
  V.dna = {
    title: 'البصمة الاتصالية',
    render() {
      const orgId = S().orgId;
      const d = Z.Ctx.dna(orgId);
      const p = d.draft || d.approved;
      const an = dnaShowAnalysis ? dnaAnalysis(orgId) : null;
      const ro = !S().can('write');
      const head = `<div class="page-head"><div><h1>${Z.t('البصمة الاتصالية')}</h1><p>الملف الرقمي لأسلوب المنظمة في الكتابة والتواصل. يُستخدم في كل طلب توليد وفي قياس مطابقة البصمة.</p></div><div class="row"><button class="btn" id="dna-an">${icon('sparkle')} تحليل نماذج الكتابة</button>${d.draft ? `<button class="btn primary" id="dna-approve"${U().dis('approve')}>${icon('check')} اعتماد المسودة</button>` : ''}</div></div>`;
      const anBox = dnaShowAnalysis ? `<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>تحليل نماذج الكتابة</h3>${U().demo()}</div>${an ? `<p class="small muted">حُلّلت ${an.sampleCount} نماذج منشورات/بيانات معتمدة و${an.docCount} وثيقة: ${an.words} كلمة في ${an.sentences} جملة.</p>
        <div class="grid4"><div class="kpi"><span class="l">متوسط طول الجملة (النماذج)</span><span class="v num">${an.sampleAvg}</span></div><div class="kpi"><span class="l">رسمية تقديرية</span><span class="v num">${an.sampleFormality}</span></div><div class="kpi"><span class="l">دفء الخطاب</span><span class="v num">${an.warmth}</span></div><div class="kpi"><span class="l">صيغة «نحن»</span><span class="v">${an.usesWe ? 'مستخدمة' : 'غير بارزة'}</span></div></div>
        <h4 style="margin-top:12px">المفردات الأكثر تكراراً</h4>${an.terms.map((t) => `<span class="chip">${esc(t.term)} <span class="tiny num">${t.count}</span></span>`).join('')}
        <div class="row" style="margin-top:12px"><button class="btn primary" id="dna-apply"${U().dis('write')}>تطبيق النتائج على المسودة</button><span class="tiny">يحدّث الرسمية وطول الجملة ويضيف المفردات المتكررة إلى «المفضلة»؛ تبقى المسودة بحاجة لاعتماد.</span></div>` : '<p class="muted">لا توجد نماذج كتابة أو وثائق معتمدة للتحليل. أضف نماذج من مكتبة المعرفة.</p>'}</div>` : '';
      if (!p) return head + anBox + U().empty('wave', 'لا توجد بصمة اتصالية بعد', 'حلّل نماذج الكتابة لبناء أول مسودة، أو أنشئها يدوياً.', `<button class="btn primary" id="dna-create"${U().dis('write')}>إنشاء مسودة يدوياً</button>`);
      const status = d.draft ? `<div class="notice ${d.draft.origin === 'demo_analysis' ? 'demo' : 'warn'} small" style="margin-bottom:14px">${icon('info')}<div>تعمل الآن على <b>مسودة الإصدار ${d.draft.version}</b>. ${d.approved ? 'المحرك يستخدم الإصدار المعتمد ' + d.approved.version + ' حتى تُعتمد المسودة.' : 'لا يوجد إصدار معتمد بعد.'}${d.draft.origin === 'demo_analysis' ? ' تتضمن نتائج Demo Analysis.' : ''}</div></div>` : `<div class="notice ok small" style="margin-bottom:14px">${icon('check')}<div>الإصدار ${p.version} معتمد${p.approved_by ? ' من ' + esc(U().userName(p.approved_by)) : ''}. أي تعديل ينشئ مسودة جديدة.</div></div>`;
      const dis = ro ? ' disabled' : '';
      return head + anBox + status + `<div class="grid2">
        <div class="card"><h3>النبرة والرسمية</h3>
          <div class="field"><label class="f" for="d-form">مستوى الرسمية: <b class="num" id="d-form-v">${p.formality}</b>/100</label><input type="range" id="d-form" min="0" max="100" value="${p.formality}"${dis}></div>
          <div class="field"><label class="f" for="d-warm">دفء الخطاب: <b class="num" id="d-warm-v">${p.warmth}</b>/100</label><input type="range" id="d-warm" min="0" max="100" value="${p.warmth}"${dis}></div>
          <div class="field"><label class="f" for="d-len">متوسط طول الجملة المستهدف (كلمة)</label><input class="input" type="number" id="d-len" min="6" max="40" value="${p.sentence_target}" inputmode="numeric"${dis}></div>
          <div class="field"><label class="f" for="d-addr">أسلوب المخاطبة</label><textarea class="input" id="d-addr" rows="2"${dis}>${esc(p.addressing)}</textarea></div>
          <div class="field"><label class="f" for="d-nat">طبيعة الرسائل</label><textarea class="input" id="d-nat" rows="2"${dis}>${esc(p.message_nature)}</textarea></div>
          ${ro ? '' : `<button class="btn primary" id="d-save">${icon('save')} حفظ في المسودة</button>`}</div>
        <div class="card"><h3>المفردات</h3>
          <h4 class="muted" style="margin:8px 0 4px">مفردات مفضلة</h4><div>${p.preferred_terms.map((t, i) => `<span class="chip">${esc(t)}${ro ? '' : `<button data-rmp="${i}" aria-label="حذف">×</button>`}</span>`).join('')}</div>
          ${ro ? '' : `<div class="row" style="margin-top:8px"><input class="input" id="d-pt" placeholder="أضف مفردة" style="flex:1"><button class="btn sm" id="d-pt-add">${icon('plus')}</button></div>`}
          <h4 class="muted" style="margin:16px 0 4px">مفردات يُتجنَّب استخدامها والبديل</h4><table><tbody>${p.avoid_terms.map((a, i) => `<tr><td class="diff-del" style="text-decoration:none">${esc(a.term)}</td><td>← ${esc(a.alt)}</td><td>${ro ? '' : `<button class="btn ghost sm" data-rma="${i}" aria-label="حذف">${icon('x')}</button>`}</td></tr>`).join('')}</tbody></table>
          ${ro ? '' : `<div class="row" style="margin-top:8px"><input class="input" id="d-at" placeholder="المفردة" style="flex:1"><input class="input" id="d-aa" placeholder="البديل" style="flex:1"><button class="btn sm" id="d-at-add">${icon('plus')}</button></div>`}
          <h4 class="muted" style="margin:16px 0 4px">المصطلحات المتخصصة</h4><dl class="kv small">${p.glossary.map((g, i) => `<dt>${esc(g.term)}</dt><dd>${esc(g.def)} ${ro ? '' : `<button class="btn ghost sm" data-rmg="${i}" aria-label="حذف">${icon('x')}</button>`}</dd>`).join('')}</dl>
          ${ro ? '' : `<div class="row" style="margin-top:8px"><input class="input" id="d-gt" placeholder="المصطلح" style="flex:1"><input class="input" id="d-gd" placeholder="التعريف" style="flex:2"><button class="btn sm" id="d-g-add">${icon('plus')}</button></div>`}</div></div>
        <div class="card" style="margin-top:14px"><h3>الاختلاف بين سجلات الخطاب</h3><div class="grid3">${Object.entries(p.registers).map(([k, rg]) => `<div class="card tight"><h4>${esc(rg.label)}</h4><label class="f" for="rg-${k}">الرسمية: <b class="num">${rg.formality}</b></label><input type="range" id="rg-${k}" data-rg="${k}" min="0" max="100" value="${rg.formality}"${dis}>${U().meter(rg.formality, 'gold')}<textarea class="input small" data-rgg="${k}" rows="3" style="margin-top:8px" aria-label="إرشاد ${esc(rg.label)}"${dis}>${esc(rg.guidance)}</textarea></div>`).join('')}</div></div>
        <div class="card" style="margin-top:14px"><h3>التواصل مع الفئات المستهدفة</h3><table class="stack-t"><thead><tr><th>الفئة</th><th>المقاربة</th><th></th></tr></thead><tbody>${p.audiences.map((a, i) => `<tr><td><b>${esc(a.name)}</b></td><td class="small">${esc(a.approach)}</td><td>${ro ? '' : `<button class="btn ghost sm" data-rmau="${i}" aria-label="حذف">${icon('x')}</button>`}</td></tr>`).join('')}</tbody></table>
          ${ro ? '' : `<div class="row" style="margin-top:8px"><input class="input" id="d-aun" placeholder="الفئة" style="flex:1"><input class="input" id="d-aua" placeholder="المقاربة الاتصالية" style="flex:2"><button class="btn sm" id="d-au-add">${icon('plus')}</button></div>`}</div>`;
    },
    bind(r) {
      const orgId = S().orgId;
      const an = $('#dna-an', r); an.onclick = () => { dnaShowAnalysis = !dnaShowAnalysis; if (dnaShowAnalysis) Z.progress.mark('analyzed'); Z.app.refresh(); };
      const cr = $('#dna-create', r); if (cr) cr.onclick = () => U().guard(() => { dnaDraft(orgId); Z.progress.mark('dnaBuilt'); Z.app.refresh(); });
      const ap = $('#dna-apply', r);
      if (ap) ap.onclick = () => U().guard(() => {
        const a = dnaAnalysis(orgId); const p = dnaDraft(orgId);
        const pref = Array.from(new Set([...p.preferred_terms, ...a.terms.slice(0, 5).map((t) => t.term)]));
        R().update('communication_profiles', p.id, { formality: a.sampleFormality, warmth: a.warmth, sentence_target: Z.clamp(a.sampleAvg || 18, 8, 30), preferred_terms: pref, origin: 'demo_analysis', addressing: p.addressing || (a.usesWe ? 'صيغة الجمع «نحن» بارزة في النماذج.' : ''), registers: p.registers || emptyDNA().registers, audiences: p.audiences || [] });
        Z.progress.mark('dnaBuilt'); dnaShowAnalysis = false; U().toast('طُبّقت نتائج التحليل على المسودة', 'ok'); Z.app.refresh();
      });
      const apr = $('#dna-approve', r);
      if (apr) apr.onclick = async () => {
        if (!S().can('approve')) return U().toast('الاعتماد متاح للمالك والمدير فقط', 'bad');
        if (!(await U().confirm('اعتماد البصمة الاتصالية', 'ستصبح المسودة البصمة الفعّالة في التوليد والتقييم.', 'اعتماد'))) return;
        U().guard(() => { const d = Z.Ctx.dna(orgId); if (d.approved) R().update('communication_profiles', d.approved.id, { status: 'archived' }, { perm: 'approve' }); R().update('communication_profiles', d.draft.id, { status: 'approved', approved_by: S().userId, approved_at: Z.now() }, { perm: 'approve', action: 'approve', detail: 'اعتماد البصمة — إصدار ' + d.draft.version }); Z.progress.mark('dnaBuilt'); U().toast('اعتُمدت البصمة الاتصالية', 'ok'); Z.app.refresh(); });
      };
      const mut = (fn, msg) => U().guard(() => { const p = dnaDraft(orgId); const patch = fn(Z.clone(p)); R().update('communication_profiles', p.id, patch); Z.progress.mark('dnaBuilt'); if (msg) U().toast(msg, 'ok'); Z.app.refresh(); });
      ['form', 'warm'].forEach((k) => { const s = $('#d-' + k, r); if (s) s.oninput = () => ($('#d-' + k + '-v', r).textContent = s.value); });
      const sv = $('#d-save', r); if (sv) sv.onclick = () => mut(() => ({ formality: Number($('#d-form', r).value), warmth: Number($('#d-warm', r).value), sentence_target: Number($('#d-len', r).value) || 18, addressing: $('#d-addr', r).value.trim(), message_nature: $('#d-nat', r).value.trim(), registers: Object.fromEntries(Object.entries((Z.Ctx.dna(orgId).draft || Z.Ctx.dna(orgId).approved).registers).map(([k, rg]) => [k, { ...rg, formality: Number($(`[data-rg="${k}"]`, r).value), guidance: $(`[data-rgg="${k}"]`, r).value.trim() }])) }), 'حُفظت التعديلات في المسودة');
      const add = (btn, fn) => { const b = $(btn, r); if (b) b.onclick = fn; };
      add('#d-pt-add', () => { const v = $('#d-pt', r).value.trim(); if (v) mut((p) => ({ preferred_terms: Array.from(new Set([...p.preferred_terms, v])) })); });
      add('#d-at-add', () => { const t = $('#d-at', r).value.trim(), a = $('#d-aa', r).value.trim(); if (t && a) mut((p) => ({ avoid_terms: [...p.avoid_terms, { term: t, alt: a }] })); else U().toast('أدخل المفردة والبديل', 'bad'); });
      add('#d-g-add', () => { const t = $('#d-gt', r).value.trim(), d = $('#d-gd', r).value.trim(); if (t && d) mut((p) => ({ glossary: [...p.glossary, { term: t, def: d }] })); });
      add('#d-au-add', () => { const n = $('#d-aun', r).value.trim(), a = $('#d-aua', r).value.trim(); if (n && a) mut((p) => ({ audiences: [...p.audiences, { name: n, approach: a }] })); });
      $$('[data-rmp]', r).forEach((b) => (b.onclick = () => mut((p) => ({ preferred_terms: p.preferred_terms.filter((_, i) => i !== Number(b.dataset.rmp)) }))));
      $$('[data-rma]', r).forEach((b) => (b.onclick = () => mut((p) => ({ avoid_terms: p.avoid_terms.filter((_, i) => i !== Number(b.dataset.rma)) }))));
      $$('[data-rmg]', r).forEach((b) => (b.onclick = () => mut((p) => ({ glossary: p.glossary.filter((_, i) => i !== Number(b.dataset.rmg)) }))));
      $$('[data-rmau]', r).forEach((b) => (b.onclick = () => mut((p) => ({ audiences: p.audiences.filter((_, i) => i !== Number(b.dataset.rmau)) }))));
    }
  };
})(window.Z);
