/* ZAKAA views (B): library, studio, authenticity, compliance, analytics, settings */
(function (Z) {
  'use strict';
  const { esc, icon, $, $$ } = Z;
  const U = () => Z.ui;
  const V = Z.views;
  const S = () => Z.Session;
  const R = () => Z.Repo;
  const DOC_CATS = ['الحوكمة', 'الاستراتيجية', 'التقارير', 'الاتصال', 'السياسات', 'التعريف', 'الأنظمة واللوائح', 'غير مصنف'];

  const snippet = (text, q, n = 160) => {
    const t = String(text || ''); const nt = Z.text.norm(t); const nq = Z.text.norm(q);
    const i = nq ? nt.indexOf(nq) : -1;
    if (i < 0) return esc(t.slice(0, n)) + (t.length > n ? '…' : '');
    const s = Math.max(0, i - 60), e = Math.min(t.length, i + nq.length + 80);
    return (s ? '…' : '') + esc(t.slice(s, i)) + '<mark>' + esc(t.slice(i, i + nq.length)) + '</mark>' + esc(t.slice(i + nq.length, e)) + (e < t.length ? '…' : '');
  };

  /* ======================= KNOWLEDGE LIBRARY ======================= */
  const lib = { q: '', cat: '', status: '', busy: false };
  function docMeta(d) {
    const events = R().list('historical_events');
    U().modal({
      title: 'بيانات الوثيقة', wide: true,
      body: `<form id="dm"><div class="grid2"><div class="field"><label class="f" for="dm-t">العنوان</label><input class="input" id="dm-t" value="${esc(d.title)}"></div>
        <div class="field"><label class="f" for="dm-c">التصنيف</label><select class="input" id="dm-c">${DOC_CATS.map((c) => `<option ${d.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label class="f" for="dm-s">الجهة المصدرة / المصدر</label><input class="input" id="dm-s" value="${esc(d.source)}"></div>
        <div class="field"><label class="f" for="dm-d">تاريخ الوثيقة</label><input class="input" id="dm-d" type="date" value="${esc(d.doc_date || '')}"></div>
        <div class="field"><label class="f" for="dm-v">الإصدار</label><input class="input" id="dm-v" value="${esc(d.version)}"></div>
        <div class="field"><label class="f">الربط</label><label class="check"><input type="checkbox" id="dm-id" ${d.linked_identity ? 'checked' : ''}><span>مرجع للهوية المؤسسية</span></label></div></div>
        <div class="field"><label class="f">ربط بأحداث تاريخية</label><div style="max-height:180px;overflow:auto;border:1px solid var(--line);border-radius:9px;padding:6px 10px">${events.map((e) => `<label class="check"><input type="checkbox" data-le="${esc(e.id)}" ${e.source_doc_id === d.id ? 'checked' : ''}><span><b class="num">${e.year}</b> ${esc(e.title)}</span></label>`).join('') || '<span class="tiny">لا أحداث</span>'}</div></div></form>`,
      foot: `<button class="btn" data-close>إلغاء</button><button class="btn primary" id="dm-save"${U().dis('write')}>حفظ</button>`,
      onMount: (m) => { $('#dm-save', m).onclick = () => U().guard(() => {
        R().update('documents', d.id, { title: $('#dm-t', m).value.trim() || d.title, category: $('#dm-c', m).value, source: $('#dm-s', m).value.trim(), doc_date: $('#dm-d', m).value, version: $('#dm-v', m).value.trim(), linked_identity: $('#dm-id', m).checked });
        $$('[data-le]', m).forEach((c) => { const e = R().get('historical_events', c.dataset.le); if (c.checked && e.source_doc_id !== d.id) R().update('historical_events', e.id, { source_doc_id: d.id }); if (!c.checked && e.source_doc_id === d.id) R().update('historical_events', e.id, { source_doc_id: null }); });
        U().closeModal(); U().toast('حُفظت بيانات الوثيقة', 'ok'); Z.app.refresh();
      }); }
    });
  }
  function docAnalysis(d) {
    const txt = R().text(d.id);
    if (!txt) return U().toast('لا يوجد نص مستخرج لتحليله', 'bad');
    const a = Z.Docs.analyze(txt);
    Z.progress.mark('analyzed');
    U().modal({
      title: 'تحليل الوثيقة: ' + d.title, wide: true,
      body: `<div class="row" style="margin-bottom:12px">${U().demo()}</div>
        <div class="grid4"><div class="kpi"><span class="l">الكلمات</span><span class="v num">${a.words}</span></div><div class="kpi"><span class="l">الجمل</span><span class="v num">${a.sentences}</span></div><div class="kpi"><span class="l">متوسط الجملة</span><span class="v num">${a.avgSentence}</span></div><div class="kpi"><span class="l">رسمية تقديرية</span><span class="v num">${a.formality}</span></div></div>
        <div class="grid2" style="margin-top:14px"><div><h4>أحداث مرصودة (${a.events.length})</h4>${a.events.map((e, i) => `<label class="check"><input type="checkbox" data-ae="${i}"><span><b class="num">${e.year}</b> — ${esc(e.title)}</span></label>`).join('') || '<p class="small muted">لا سنوات في النص.</p>'}</div>
        <div><h4>عناصر هوية</h4><dl class="kv small"><dt>الرؤية</dt><dd>${esc(a.vision || '—')}</dd><dt>الرسالة</dt><dd>${esc(a.mission || '—')}</dd><dt>القيم</dt><dd>${a.values.map((v) => `<span class="chip">${esc(v)}</span>`).join('') || '—'}</dd></dl><h4 style="margin-top:10px">مصطلحات متكررة</h4>${a.terms.map((t) => `<span class="chip">${esc(t.term)} <span class="tiny num">${t.count}</span></span>`).join('') || '—'}</div></div>
        <p class="tiny" style="margin-top:12px">قواعد نصية بسيطة؛ النتائج مقترحات تُضاف بحالة «بانتظار الاعتماد». الاستخراج الذكي الكامل (RAG) مخطط للمرحلة القادمة.</p>`,
      foot: `<button class="btn" data-close>إغلاق</button><button class="btn primary" id="ae-add"${U().dis('write')}>إضافة المختار للذاكرة</button>`,
      onMount: (m) => { $('#ae-add', m).onclick = () => U().guard(() => { let n = 0; $$('[data-ae]', m).forEach((c) => { if (!c.checked) return; const e = a.events[Number(c.dataset.ae)]; R().insert('historical_events', { year: e.year, title: e.title, description: e.description, category: 'مستخرج من الوثائق', source_doc_id: d.id, status: 'pending', origin: 'demo_analysis', created_by: S().userId }); n++; }); U().closeModal(); U().toast(n ? `أُضيف ${n} حدث بانتظار الاعتماد` : 'لم تختر أحداثاً'); Z.app.refresh(); }); }
    });
  }
  function kiForm(k) {
    U().modal({ title: k ? 'تعديل عنصر معرفة' : 'إضافة عنصر معرفة', body: `<form id="kf"><div class="field"><label class="f" for="kf-k">النوع</label><select class="input" id="kf-k">${[['fact', 'حقيقة مؤسسية'], ['sample_post', 'نموذج منشور'], ['sample_press', 'نموذج بيان صحفي']].map(([v, l]) => `<option value="${v}" ${k && k.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label class="f" for="kf-t">العنوان</label><input class="input" id="kf-t" required value="${esc(k ? k.title : '')}"></div><div class="field"><label class="f" for="kf-x">النص</label><textarea class="input" id="kf-x" rows="6" required>${esc(k ? k.text : '')}</textarea></div></form>`,
      foot: `<button class="btn" data-close>إلغاء</button><button class="btn primary" id="kf-s">حفظ</button>`,
      onMount: (m) => { $('#kf-s', m).onclick = () => U().guard(() => { if (!$('#kf', m).reportValidity()) return; const rec = { kind: $('#kf-k', m).value, title: $('#kf-t', m).value.trim(), text: $('#kf-x', m).value.trim() }; if (k) R().update('knowledge_items', k.id, { ...rec, status: 'pending' }); else R().insert('knowledge_items', { ...rec, status: 'pending', created_by: S().userId }); U().closeModal(); U().toast('حُفظ العنصر بحالة «بانتظار الاعتماد»', 'ok'); Z.app.refresh(); }); } });
  }
  V.library = {
    title: 'مكتبة المعرفة',
    render() {
      let docs = R().list('documents').slice().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
      const events = R().list('historical_events');
      const q = lib.q.trim();
      const hits = q ? docs.map((d) => ({ d, t: R().text(d.id) })).filter(({ d, t }) => Z.text.norm(d.title + ' ' + t).includes(Z.text.norm(q))) : null;
      if (lib.cat) docs = docs.filter((d) => d.category === lib.cat);
      if (lib.status) docs = docs.filter((d) => d.status === lib.status);
      const kis = R().list('knowledge_items');
      const KL = { fact: 'حقيقة', sample_post: 'نموذج منشور', sample_press: 'نموذج بيان' };
      return `<div class="page-head"><div><h1>${Z.t('مكتبة المعرفة')}</h1><p>الوثائق المرفوعة لا تُعدّ مصدراً موثوقاً تلقائياً: تبقى «بانتظار المراجعة» حتى يعتمدها مدير، ولا يستخدمها المحرك قبل ذلك.</p></div>
          <div class="row"><label class="btn primary" for="lib-file" ${S().can('write') ? '' : 'aria-disabled="true"'}>${icon('upload')} رفع وثائق</label><input type="file" id="lib-file" class="hidden" multiple accept=".pdf,.docx,.pptx,.xlsx,.txt" ${S().can('write') ? '' : 'disabled'}></div></div>
        <label class="drop" id="lib-drop" for="lib-file" style="margin-bottom:16px;padding:16px">${lib.busy ? '<span class="spinner"></span> جارٍ رفع الوثائق واستخراج نصوصها…' : `${icon('upload')} اسحب ملفات PDF أو DOCX أو PPTX أو XLSX أو TXT هنا`}</label>
        <div class="card tight" style="margin-bottom:16px"><div class="row"><div style="flex:2;min-width:200px"><input class="input" id="lib-q" placeholder="ابحث داخل نصوص الوثائق…" value="${esc(lib.q)}" aria-label="بحث في الوثائق"></div>
          <select class="input" id="lib-cat" style="flex:1;min-width:140px" aria-label="التصنيف"><option value="">كل التصنيفات</option>${DOC_CATS.map((c) => `<option ${lib.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
          <select class="input" id="lib-st" style="flex:1;min-width:140px" aria-label="الحالة"><option value="">كل الحالات</option><option value="approved" ${lib.status === 'approved' ? 'selected' : ''}>معتمدة</option><option value="pending" ${lib.status === 'pending' ? 'selected' : ''}>بانتظار المراجعة</option><option value="rejected" ${lib.status === 'rejected' ? 'selected' : ''}>مرفوضة</option></select></div></div>
        ${hits ? `<div class="card" style="margin-bottom:16px"><h3>نتائج البحث (${hits.length})</h3>${hits.map(({ d, t }) => `<div class="src"><div class="row between"><b>${esc(d.title)}</b>${U().statusBadge(d.status)}</div><div class="small muted" style="margin-top:4px">${snippet(d.title + ' — ' + t, q)}</div><button class="btn ghost sm" data-prev="${esc(d.id)}" data-hl="${esc(q)}">${icon('eye')} معاينة</button></div>`).join('') || '<p class="muted small">لا نتائج.</p>'}</div>` : ''}
        <div class="card"><div class="card-head"><h3>الوثائق (${docs.length})</h3><span class="tiny">${R().list('documents').filter((d) => d.status === 'pending').length} بانتظار المراجعة</span></div>
        ${docs.length ? `<div class="scroll"><table class="stack-t"><thead><tr><th>الوثيقة</th><th>التصنيف</th><th>الإصدار والتاريخ</th><th>النص</th><th>الحالة</th><th>الروابط</th><th></th></tr></thead><tbody>${docs.map((d) => { const ne = events.filter((e) => e.source_doc_id === d.id).length; const words = (Z.Store.texts[d.id] || '').split(/\s+/).filter(Boolean).length; return `<tr>
          <td><b>${esc(d.title)}</b><div class="tiny">${esc(d.ext.toUpperCase())} · ${U().fmtSize(d.size || 0)} · ${esc(d.source)}</div></td><td>${esc(d.category)}</td><td class="num small">v${esc(d.version)} · ${esc(d.doc_date || '—')}</td>
          <td>${d.extraction === 'failed' ? '<span class="badge bad">تعذّر الاستخراج</span>' : words ? `<span class="badge ${d.extraction === 'real' ? 'ok' : 'demo'}">${words} كلمة${d.extraction === 'real' ? '' : ' · Demo'}</span>` : '<span class="badge">لا نص</span>'}</td>
          <td>${U().statusBadge(d.status)}</td><td class="small">${ne ? ne + ' حدث' : ''}${d.linked_identity ? (ne ? ' · ' : '') + 'الهوية' : ''}</td>
          <td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn ghost sm" data-prev="${esc(d.id)}" title="معاينة">${icon('eye')}</button><button class="btn ghost sm" data-an="${esc(d.id)}" title="تحليل تجريبي">${icon('sparkle')}</button><button class="btn ghost sm" data-meta="${esc(d.id)}" title="البيانات والروابط">${icon('edit')}</button>
          ${d.status !== 'approved' ? `<button class="btn sm" data-ok="${esc(d.id)}"${U().dis('approve')}>${icon('check')} اعتماد</button>` : ''}${d.status === 'pending' ? `<button class="btn ghost sm" data-rej="${esc(d.id)}" title="رفض"${U().dis('approve')}>${icon('x')}</button>` : ''}<button class="btn ghost sm" data-del="${esc(d.id)}" title="حذف"${U().dis('write')}>${icon('trash')}</button></div></td></tr>`; }).join('')}</tbody></table></div>` : U().empty('library', 'لا توجد وثائق', 'ارفع وثائق المنظمة لبدء بناء الذاكرة.')}</div>
        <div class="card" style="margin-top:16px"><div class="card-head"><div><h3>عناصر المعرفة ونماذج الكتابة</h3><span class="tiny">حقائق مؤسسية تُسترجع في التوليد، ونماذج كتابة تُستخدم لتحليل البصمة الاتصالية وقياس الأصالة.</span></div><button class="btn sm" id="ki-add"${U().dis('write')}>${icon('plus')} إضافة</button></div>
        ${kis.length ? kis.map((k) => `<div class="src"><div class="row between"><b>${esc(k.title)}</b><div class="row"><span class="badge">${KL[k.kind] || k.kind}</span>${U().statusBadge(k.status)}${k.status !== 'approved' ? `<button class="btn sm" data-kok="${esc(k.id)}"${U().dis('approve')}>اعتماد</button>` : ''}<button class="btn ghost sm" data-ked="${esc(k.id)}"${U().dis('write')}>${icon('edit')}</button><button class="btn ghost sm" data-kdel="${esc(k.id)}"${U().dis('write')}>${icon('trash')}</button></div></div><p class="small muted" style="margin:6px 0 0">${esc(k.text)}</p></div>`).join('') : '<p class="muted small">لا عناصر.</p>'}</div>`;
    },
    bind(r) {
      const fi = $('#lib-file', r), drop = $('#lib-drop', r);
      const handle = async (files) => { if (!S().can('write')) return U().toast('لا تملك صلاحية الرفع', 'bad'); lib.busy = true; Z.app.refresh(); await U().guard(() => Z.addFiles(Array.from(files), S().orgId)); lib.busy = false; U().toast('رُفعت الوثائق بحالة «بانتظار المراجعة»', 'ok'); Z.app.refresh(); };
      fi.onchange = () => handle(fi.files);
      drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over'); drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); handle(e.dataTransfer.files); };
      const q = $('#lib-q', r); q.oninput = Z.debounce(() => { lib.q = q.value; Z.app.refresh(); setTimeout(() => { const n = $('#lib-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 0); }, 350);
      $('#lib-cat', r).onchange = (e) => { lib.cat = e.target.value; Z.app.refresh(); };
      $('#lib-st', r).onchange = (e) => { lib.status = e.target.value; Z.app.refresh(); };
      $$('[data-prev]', r).forEach((b) => (b.onclick = () => Z.openDocPreview(b.dataset.prev, b.dataset.hl)));
      $$('[data-an]', r).forEach((b) => (b.onclick = () => docAnalysis(R().get('documents', b.dataset.an))));
      $$('[data-meta]', r).forEach((b) => (b.onclick = () => docMeta(R().get('documents', b.dataset.meta))));
      $$('[data-ok]', r).forEach((b) => (b.onclick = () => U().guard(() => { const d = R().get('documents', b.dataset.ok); if (d.extraction === 'failed' || !Z.Store.texts[d.id]) return U().toast('لا يمكن اعتماد وثيقة دون نص مستخرج قابل للتحقق', 'bad'); R().update('documents', d.id, { status: 'approved', approved_by: S().userId, approved_at: Z.now() }, { perm: 'approve', action: 'approve' }); U().toast('اعتُمدت الوثيقة مصدراً موثوقاً', 'ok'); Z.app.refresh(); })));
      $$('[data-rej]', r).forEach((b) => (b.onclick = () => U().guard(() => { R().update('documents', b.dataset.rej, { status: 'rejected' }, { perm: 'approve', action: 'reject' }); Z.app.refresh(); })));
      $$('[data-del]', r).forEach((b) => (b.onclick = async () => { if (await U().confirm('حذف الوثيقة', 'ستُحذف الوثيقة ونصها المستخرج، وتُفصل الأحداث المرتبطة بها عن المصدر.', 'حذف', true)) U().guard(() => { const id = b.dataset.del; R().list('historical_events').filter((e) => e.source_doc_id === id).forEach((e) => R().update('historical_events', e.id, { source_doc_id: null })); R().remove('documents', id); delete Z.Store.texts[id]; Z.Store.markText(id); Z.app.refresh(); }); }));
      $('#ki-add', r).onclick = () => kiForm(null);
      $$('[data-ked]', r).forEach((b) => (b.onclick = () => kiForm(R().get('knowledge_items', b.dataset.ked))));
      $$('[data-kok]', r).forEach((b) => (b.onclick = () => U().guard(() => { R().update('knowledge_items', b.dataset.kok, { status: 'approved' }, { perm: 'approve', action: 'approve' }); Z.app.refresh(); })));
      $$('[data-kdel]', r).forEach((b) => (b.onclick = async () => { if (await U().confirm('حذف العنصر', 'سيُحذف عنصر المعرفة.', 'حذف', true)) U().guard(() => { R().remove('knowledge_items', b.dataset.kdel); Z.app.refresh(); }); }));
    }
  };

  /* ======================= SMART CONTENT STUDIO ======================= */
  const T = Z.CONTENT.TYPES;
  const st = { req: { type: 'post', goal: '', audience: '', channel: 'منصة X', formality: 75, length: 'short', language: 'ar', instructions: '' }, steps: {}, running: false, result: null, error: null, contentId: null, tab: 'sources', col: 'settings', text: '', verify: null, sources: [] };
  Z.studioState = st;
  const scoreView = (sc) => {
    if (!sc) return '<p class="muted small">ولّد محتوى أو افتح محتوى محفوظاً لعرض المؤشر.</p>';
    const crit = sc.warnings.find((w) => w.critical);
    return `${crit ? `<div class="notice bad small" style="margin-bottom:12px">${icon('alert')}<div><b>تحذير:</b> ${esc(crit.text)}</div></div>` : ''}
      <div class="score-big">${U().ring(sc.overall, 'مؤشر الأصالة')}<div><b>مؤشر الأصالة والاتساق</b><div class="tiny">أداة تقييم داخلية تجريبية — ليست معياراً علمياً معتمداً ولا كاشفاً لاستخدام الذكاء الاصطناعي.</div></div></div>
      ${sc.components.map((c) => `<div class="comp-row"><div class="row"><span>${esc(c.label)}</span><b class="num">${c.score}</b></div>${U().meter(c.score, U().scoreClass(c.score))}<p>${esc(c.explain)}</p></div>`).join('')}
      ${sc.warnings.filter((w) => !w.critical).map((w) => `<div class="notice ${w.level} small" style="margin-top:8px">${icon('alert')}<span>${esc(w.text)}</span></div>`).join('')}
      ${sc.claims.length ? `<h4 style="margin-top:14px">الادعاءات المتحقق منها</h4><table><tbody>${sc.claims.map((c) => `<tr><td class="num">${esc(c.value)}</td><td class="small">${esc(c.kind)}</td><td>${c.supported ? '<span class="badge ok">موجود في المصادر</span>' : '<span class="badge bad">بلا مصدر</span>'}</td></tr>`).join('')}</tbody></table>` : ''}`;
  };
  const complianceView = (c) => {
    if (!c) return '<p class="muted small">لا نتائج بعد.</p>';
    return `<div class="row" style="margin-bottom:10px">${U().riskBadge(c.level)}<span class="tiny">فُحصت ${c.checkedRules} قاعدة فعّالة</span></div>
      ${c.hits.length ? c.hits.map((h) => `<div class="src"><div class="row between"><b>${esc(h.rule.code)} — ${esc(h.rule.title)}</b>${U().riskBadge(h.rule.risk)}</div><p class="small muted" style="margin:4px 0">${esc(h.rule.description)}</p><div class="small">رُصد: ${h.matches.map((m) => `<mark>${esc(m)}</mark>`).join(' ')}</div><div class="tiny" style="margin-top:4px">المرجع: ${h.rule.source_url && /^https:\/\//.test(h.rule.source_url) ? `<a href="${esc(h.rule.source_url)}" target="_blank" rel="noopener">${esc(h.rule.source_name)}</a>` : esc(h.rule.source_name)} · آخر تحديث للقاعدة ${esc(h.rule.last_updated)}</div>${h.rule.requires_human_review ? '<span class="badge warn" style="margin-top:6px">يتطلب مراجعة بشرية</span>' : ''}</div>`).join('') : `<div class="notice ok small">${icon('check')}<span>لم تُرصد مخالفات محتملة وفق القواعد المفعّلة.</span></div>`}
      <p class="tiny" style="margin-top:10px">نتائج مساعدة آلية لا تمثل رأياً قانونياً ولا تعني توافقاً نظامياً نهائياً.</p>`;
  };
  function rightPanel() {
    const tabs = [['sources', 'المصادر'], ['score', 'الأصالة'], ['compliance', 'الامتثال'], ['identity', 'الهوية']];
    const orgId = S().orgId;
    const id = Z.Ctx.identity(orgId).approved, dna = Z.Ctx.dna(orgId).approved;
    const v = st.verify;
    const cn = v && v.compliance.hits.length;
    let body = '';
    if (st.tab === 'sources') body = st.sources.length ? `<p class="tiny">مصادر معتمدة استرجعها المحرك من ذاكرة المنظمة فقط. الرموز [م#] في النص تشير إليها.</p>${st.sources.map((s) => `<div class="src"><div class="row between"><span><b class="ref">${esc(s.ref)}</b>${esc(s.title)}</span><span class="badge">${{ identity: 'الهوية', event: 'حدث', document: 'وثيقة', knowledge: 'معرفة' }[s.kind] || s.kind}</span></div><p class="small muted" style="margin:6px 0">${esc(s.text.slice(0, 220))}${s.text.length > 220 ? '…' : ''}</p>${s.kind === 'document' ? `<button class="btn ghost sm" data-sdoc="${esc(s.id)}" data-hl="${esc(s.text.slice(0, 40))}">${icon('eye')} فتح الوثيقة</button>` : s.kind === 'event' ? `<a class="btn ghost sm" href="#memory">${icon('clock')} الذاكرة التاريخية</a>` : ''}</div>`).join('')}` : '<p class="muted small">ستظهر هنا المصادر المسترجعة بعد التوليد.</p>';
    if (st.tab === 'score') body = scoreView(v && v.score);
    if (st.tab === 'compliance') body = complianceView(v && v.compliance);
    if (st.tab === 'identity') body = id ? `<h4>الهوية المعتمدة — إصدار ${id.version}</h4><p class="small">${esc(id.vision)}</p><div>${id.values.map((x) => `<span class="chip">${esc(x.name)}</span>`).join('')}</div>${dna ? `<h4 style="margin-top:12px">البصمة الاتصالية</h4><dl class="kv small"><dt>الرسمية</dt><dd class="num">${dna.formality}/100</dd><dt>طول الجملة</dt><dd class="num">${dna.sentence_target} كلمة</dd><dt>المخاطبة</dt><dd>${esc(dna.addressing)}</dd><dt>مفضلة</dt><dd>${dna.preferred_terms.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</dd><dt>تجنّب</dt><dd>${dna.avoid_terms.map((t) => `<span class="chip diff-del" style="text-decoration:none">${esc(t.term)}</span>`).join('')}</dd></dl>` : '<div class="notice warn small">لا بصمة اتصالية معتمدة.</div>'}` : '<div class="notice bad small">لا هوية معتمدة — اعتمد الهوية أولاً للحصول على محتوى متسق.</div>';
    return `<div class="card"><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" data-rt="${k}" class="${st.tab === k ? 'on' : ''}">${l}${k === 'score' && v ? ` <span class="badge ${U().scoreClass(v.score.overall)} num">${v.score.overall}</span>` : ''}${k === 'compliance' && cn ? ` <span class="badge warn num">${cn}</span>` : ''}${k === 'sources' && st.sources.length ? ` <span class="badge num">${st.sources.length}</span>` : ''}</button>`).join('')}</div><div id="rp-body">${body}</div></div>`;
  }
  function bindRight(root) {
    $$('[data-rt]', root).forEach((b) => (b.onclick = () => { st.tab = b.dataset.rt; markTab(); const host = $('#col-r'); host.innerHTML = rightPanel(); bindRight(host); }));
    $$('[data-sdoc]', root).forEach((b) => (b.onclick = () => Z.openDocPreview(b.dataset.sdoc, b.dataset.hl)));
  }
  function markTab() { if (!st.verify) return; if (st.tab === 'sources') Z.progress.mark('sourcesViewed'); if (st.tab === 'score') Z.progress.mark('scoreViewed'); if (st.tab === 'compliance') Z.progress.mark('complianceViewed'); }
  const reverify = Z.debounce(() => {
    if (!st.text) return;
    st.verify = Z.Engine.verify(st.text, st.req, st.sources);
    const host = $('#col-r'); if (host) { host.innerHTML = rightPanel(); bindRight(host); }
    const lab = $('#ed-status'); if (lab) lab.textContent = 'أُعيد التحقق تلقائياً بعد التعديل';
  }, 700);
  V.studio = {
    title: 'استوديو المحتوى',
    mount() { Z.progress.mark('studioVisited'); },
    render() {
      Z.progress.mark('studioVisited');
      const orgId = S().orgId;
      const dna = Z.Ctx.dna(orgId).approved;
      const q = st.req;
      const prov = Z.AIProviderFactory.describe();
      const saved = R().list('generated_contents').slice().sort((a, b) => (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at)).slice(0, 8);
      const cur = st.contentId ? R().get('generated_contents', st.contentId) : null;
      const can = S().can('write');
      const audiences = dna ? dna.audiences.map((a) => a.name) : [];
      const col = (k) => (st.col === k ? 'show' : '');
      return `<div class="page-head"><div><h1>${Z.t('استوديو المحتوى')}</h1><p>كل محتوى يمر عبر: فهم ← استرجاع ← تحليل ← توليد ← تحقق، ويُبنى على الهوية والمصادر المعتمدة فقط.</p></div><div class="row"><span class="badge ${prov.failing ? 'bad' : prov.real ? 'ok' : 'gold'}">${icon('sparkle')} ${esc(prov.label)}</span><button class="btn sm" id="st-new">${icon('plus')} طلب جديد</button></div></div>
        ${!prov.real ? `<div class="notice demo small" style="margin-bottom:14px">${icon('info')}<div>المزوّد الحالي <b>محاكاة (MockAIProvider)</b>: يركّب النص من قوالب ومن مصادر المنظمة المسترجعة فعلياً، وليس نموذج ذكاء اصطناعي. ${Z.AIProviderFactory.liveAvailable() ? 'المزوّد الحي متاح ويمكن تفعيله من الإعدادات.' : 'المزوّد الحي يعمل عند فتح الصفحة داخل Claude.'}</div></div>` : ''}
        <div class="studio-tabs"><div class="seg" role="tablist">${[['settings', 'الإعدادات'], ['editor', 'المحرر'], ['right', 'المصادر والتقييم']].map(([k, l]) => `<button data-col="${k}" class="${st.col === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div class="studio">
          <div class="col ${col('settings')}"><form class="card" id="st-form"><h3>إعدادات المحتوى</h3>
            <div class="field"><label class="f" for="q-type">نوع المحتوى</label><select class="input" id="q-type">${Object.entries(T).map(([k, t]) => `<option value="${k}" ${q.type === k ? 'selected' : ''}>${t.label}</option>`).join('')}</select></div>
            <div class="field"><label class="f" for="q-goal">الهدف *</label><textarea class="input" id="q-goal" rows="3" required placeholder="مثال: الإعلان عن إطلاق الدورة الثانية من جائزة أفق للمبادرات المجتمعية">${esc(q.goal)}</textarea></div>
            <div class="field"><label class="f" for="q-aud">الجمهور المستهدف</label><input class="input" id="q-aud" list="aud-l" value="${esc(q.audience)}"><datalist id="aud-l">${audiences.map((a) => `<option value="${esc(a)}">`).join('')}</datalist></div>
            <div class="field"><label class="f" for="q-ch">القناة الاتصالية</label><select class="input" id="q-ch">${Z.CONTENT.CHANNELS.map((c) => `<option ${q.channel === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
            <div class="field"><label class="f" for="q-form">مستوى الرسمية: <b class="num" id="q-form-v">${q.formality}</b>/100</label><input type="range" id="q-form" min="0" max="100" value="${q.formality}"></div>
            <div class="field"><span class="f">طول المحتوى</span><div class="seg" role="group" aria-label="الطول">${Object.entries(Z.CONTENT.LENGTHS).map(([k, l]) => `<button type="button" data-len="${k}" class="${q.length === k ? 'on' : ''}">${l.label}</button>`).join('')}</div></div>
            <div class="field"><label class="f" for="q-lang">اللغة</label><select class="input" id="q-lang"><option value="ar" ${q.language === 'ar' ? 'selected' : ''}>العربية</option><option value="en" ${q.language === 'en' ? 'selected' : ''}>English</option></select></div>
            <div class="field"><label class="f" for="q-ins">تعليمات إضافية</label><textarea class="input" id="q-ins" rows="2">${esc(q.instructions)}</textarea></div>
            <button class="btn primary" style="width:100%" id="st-gen" ${can && !st.running ? '' : 'disabled'} ${can ? '' : 'title="دورك لا يسمح بإنشاء المحتوى"'}>${st.running ? '<span class="spinner"></span> جارٍ العمل…' : icon('sparkle') + ' توليد المحتوى'}</button>
            <button type="button" class="btn ghost sm" style="width:100%;margin-top:8px" id="st-preset">تعبئة مثال: منشور رسمي</button></form>
            <div class="card" style="margin-top:14px"><h3>محتويات محفوظة</h3>${saved.length ? saved.map((g) => `<button class="persona" data-open="${esc(g.id)}" style="padding:8px 10px"><span style="flex:1"><b class="small">${esc(g.title)}</b><br><span class="tiny">${T[g.type] ? T[g.type].label : ''} · ${Z.fmtDate(g.updated_at || g.created_at)}</span></span>${g.score && g.score.overall ? `<span class="badge ${U().scoreClass(g.score.overall)} num">${g.score.overall}</span>` : ''}</button>`).join('') : '<p class="small muted">لا محتويات بعد.</p>'}</div></div>
          <div class="col ${col('editor')}"><div class="pipe" id="pipe">${Z.Engine.STEPS.map(([k, l], i) => `<span class="st ${st.steps[k] || ''}" data-step="${k}"><i></i>${i + 1}. ${l}</span>`).join('')}</div>
            ${st.error ? `<div class="notice bad" style="margin-bottom:12px">${icon('alert')}<div><b>تعذّر التوليد.</b> ${esc(st.error)}<div class="row" style="margin-top:8px"><button class="btn sm" id="st-retry">${icon('refresh')} إعادة المحاولة</button><button class="btn sm" id="st-mock">استخدام المحاكاة لهذا الطلب</button></div></div></div>` : ''}
            ${st.result && st.result.plan ? `<details class="card tight" style="margin-bottom:12px"><summary class="small"><b>خطة التحليل</b> (${esc(st.result.understood.typeLabel)} · ${esc(st.result.providerLabel)})</summary><ul class="small" style="margin:8px 0 0;padding-inline-start:18px">${st.result.plan.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></details>` : ''}
            ${st.result && st.result.note ? `<div class="notice warn small" style="margin-bottom:12px">${icon('info')}<span>${esc(st.result.note)}</span></div>` : ''}
            <textarea class="editor" id="editor" aria-label="مساحة كتابة المحتوى" placeholder="سيظهر المحتوى المولّد هنا، ويمكنك تحريره مباشرة. يُعاد التحقق تلقائياً بعد كل تعديل.">${esc(st.text)}</textarea>
            <div class="row between" style="margin-top:10px"><span class="tiny" id="ed-status">${cur ? `محفوظ: ${esc(cur.title)} · ${cur.versions.length} إصدار${cur.provider === 'live' ? ' · مولّد بمزوّد حي' : ' · مولّد بالمحاكاة'}` : st.text ? 'غير محفوظ' : ''}</span>
              <div class="row"><button class="btn sm" id="st-copy" ${st.text ? '' : 'disabled'}>${icon('copy')} نسخ</button>${cur ? `<button class="btn sm" id="st-vers">${icon('history')} الإصدارات</button>` : ''}<button class="btn primary sm" id="st-save" ${st.text && can ? '' : 'disabled'}>${icon('save')} حفظ</button></div></div></div>
          <div class="col col-r ${col('right')}" id="col-r">${rightPanel()}</div>
        </div>`;
    },
    bind(r) {
      const q = st.req;
      const read = () => { q.type = $('#q-type', r).value; q.goal = $('#q-goal', r).value.trim(); q.audience = $('#q-aud', r).value.trim(); q.channel = $('#q-ch', r).value; q.formality = Number($('#q-form', r).value); q.language = $('#q-lang', r).value; q.instructions = $('#q-ins', r).value.trim(); };
      $('#q-form', r).oninput = (e) => ($('#q-form-v', r).textContent = e.target.value);
      $$('[data-len]', r).forEach((b) => (b.onclick = () => { read(); q.length = b.dataset.len; $$('[data-len]', r).forEach((x) => x.classList.toggle('on', x === b)); }));
      $$('[data-col]', r).forEach((b) => (b.onclick = () => { read(); st.col = b.dataset.col; if (st.col === 'right') markTab(); Z.app.refresh(); }));
      $('#st-preset', r).onclick = () => { const org = R().org(); Object.assign(q, { type: 'post', goal: org.id === 'org_afaq' ? 'الإعلان عن إطلاق الدورة الثانية من جائزة أفق للمبادرات المجتمعية' : 'الإعلان عن إطلاق مبادرة جديدة لخدمة المستفيدين', audience: org.id === 'org_afaq' ? 'الشباب والمبادرون' : '', channel: 'لينكدإن', formality: 80, length: 'medium', instructions: 'ذكّر بأثر الدورة الأولى' }); Z.app.refresh(); };
      $('#st-new', r).onclick = () => { Object.assign(st, { result: null, error: null, contentId: null, text: '', verify: null, sources: [], steps: {} }); Z.app.refresh(); };
      const gen = async (forceMock) => {
        read();
        if (!q.goal) { U().toast('اكتب هدف المحتوى أولاً', 'bad'); $('#q-goal', r).focus(); return; }
        if (!S().can('write')) return U().toast('دورك لا يسمح بإنشاء المحتوى', 'bad');
        Object.assign(st, { running: true, error: null, steps: {}, text: '', result: null, verify: null, sources: [], contentId: null, col: 'editor' });
        Z.progress.mark('requested');
        const savedSetting = Z.Admin.settings();
        const prev = { provider: savedSetting.provider, simulateFailure: savedSetting.simulateFailure };
        if (forceMock) { savedSetting.provider = 'mock'; savedSetting.simulateFailure = false; }
        Z.app.refresh();
        const reqRec = R().insert('content_requests', { ...q, created_by: S().userId }, { detail: T[q.type].label + ': ' + q.goal.slice(0, 60) });
        try {
          const res = await Z.Engine.run({ ...q }, {
            step: (k, s) => { st.steps[k] = s; const el = document.querySelector(`[data-step="${k}"]`); if (el) el.className = 'st ' + s; },
            onText: (t) => { st.text = t; const ed = document.getElementById('editor'); if (ed) ed.value = t; }
          });
          st.result = res; st.text = res.text; st.sources = res.sources; st.verify = { score: res.score, compliance: res.compliance };
          const title = `${T[q.type].label}: ${q.goal.slice(0, 50)}`;
          const g = R().insert('generated_contents', { request_id: reqRec.id, title, type: q.type, channel: q.channel, status: 'draft', provider: res.provider, body: res.text, sources: res.sources.map((s) => ({ ref: s.ref, kind: s.kind, id: s.id, title: s.title, text: s.text.slice(0, 600) })), score: { overall: res.score.overall, unsupportedCount: res.unsupported ? res.unsupported.length : res.score.unsupported.length }, compliance_level: res.compliance.level, req: { ...q }, versions: [{ body: res.text, at: Z.now(), by: S().userId, note: 'نسخة مولّدة' }], created_by: S().userId }, { detail: title });
          st.contentId = g.id;
          R().audit('generate', 'generated_contents', g.id, `${res.providerLabel} · مؤشر ${res.score.overall}`);
          Z.progress.mark('generated'); Z.progress.mark('sourcesViewed');
          st.tab = res.score.warnings.some((w) => w.critical) ? 'score' : res.compliance.hits.length ? 'compliance' : 'sources';
          markTab();
        } catch (e) {
          console.error(e); st.error = e.message || String(e);
        } finally {
          if (forceMock) Object.assign(savedSetting, prev);
          st.running = false; Z.app.refresh();
        }
      };
      $('#st-form', r).onsubmit = (e) => { e.preventDefault(); gen(false); };
      const rt = $('#st-retry', r); if (rt) rt.onclick = () => gen(false);
      const mk = $('#st-mock', r); if (mk) mk.onclick = () => gen(true);
      const ed = $('#editor', r);
      ed.oninput = () => { st.text = ed.value; const s = $('#ed-status', r); if (s) s.textContent = 'تعديل غير محفوظ…'; const sv = $('#st-save', r); if (sv) sv.disabled = !st.text || !S().can('write'); reverify(); };
      $('#st-copy', r).onclick = async () => { try { await navigator.clipboard.writeText(st.text); U().toast('نُسخ النص', 'ok'); } catch (e) { ed.select(); U().toast('حدّد النص وانسخه يدوياً (الحافظة غير متاحة)'); } };
      $('#st-save', r).onclick = () => U().guard(() => {
        st.text = ed.value;
        const v = Z.Engine.verify(st.text, st.req, st.sources); st.verify = v;
        const data = { body: st.text, status: 'saved', score: { overall: v.score.overall, unsupportedCount: v.score.unsupported.length }, compliance_level: v.compliance.level };
        if (st.contentId) {
          const g = R().get('generated_contents', st.contentId);
          const edited = g.versions.length && g.versions[g.versions.length - 1].body !== st.text;
          R().update('generated_contents', g.id, { ...data, versions: [...g.versions, { body: st.text, at: Z.now(), by: S().userId, note: edited ? 'تعديل يدوي' : 'حفظ' }] }, { detail: g.title });
          if (edited) Z.progress.mark('savedEdit');
        } else {
          const title = st.req.goal ? `${T[st.req.type].label}: ${st.req.goal.slice(0, 50)}` : 'محتوى يدوي';
          const g = R().insert('generated_contents', { ...data, title, type: st.req.type, channel: st.req.channel, provider: 'manual', sources: st.sources, req: { ...st.req }, versions: [{ body: st.text, at: Z.now(), by: S().userId, note: 'إنشاء يدوي' }], created_by: S().userId });
          st.contentId = g.id;
        }
        U().toast('حُفظ المحتوى وأُعيد التحقق', 'ok'); Z.app.refresh();
      });
      const vb = $('#st-vers', r);
      if (vb) vb.onclick = () => { const g = R().get('generated_contents', st.contentId); U().modal({ title: 'إصدارات المحتوى', wide: true, body: g.versions.slice().reverse().map((x, i) => `<div class="src"><div class="row between"><b>${esc(x.note || 'إصدار')} · ${Z.fmtDate(x.at, true)}</b><span class="row"><span class="tiny">${esc(U().userName(x.by))}</span><button class="btn ghost sm" data-restore-v="${g.versions.length - 1 - i}">استعادة</button></span></div><div class="doc-preview" style="max-height:160px;margin-top:6px">${esc(x.body)}</div></div>`).join(''), onMount: (m) => $$('[data-restore-v]', m).forEach((b) => (b.onclick = () => { st.text = g.versions[Number(b.dataset.restoreV)].body; U().closeModal(); Z.app.refresh(); reverify(); U().toast('استُعيد الإصدار في المحرر — احفظ لتثبيته'); })) }); };
      $$('[data-open]', r).forEach((b) => (b.onclick = () => {
        const g = R().get('generated_contents', b.dataset.open);
        if (!g.body) return U().toast('هذا سجل تاريخي من البيانات التجريبية بلا نص محفوظ', '');
        Object.assign(st, { contentId: g.id, text: g.body, sources: g.sources || [], req: { ...st.req, ...(g.req || { type: g.type, channel: g.channel }) }, result: null, error: null, steps: {}, col: 'editor' });
        st.verify = Z.Engine.verify(g.body, st.req, st.sources); Z.app.refresh();
      }));
      bindRight($('#col-r', r));
    }
  };

  /* ======================= AUTHENTICITY LAB ======================= */
  const au = { sel: null, text: '', result: null };
  V.authenticity = {
    title: 'مختبر الأصالة',
    render() {
      const list = R().list('generated_contents').slice().sort((a, b) => (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at));
      const sel = au.sel ? R().get('generated_contents', au.sel) : null;
      const selRes = sel && sel.body ? Z.Engine.verify(sel.body, sel.req || { type: sel.type, channel: sel.channel, length: 'medium' }, sel.sources || []) : null;
      const avg = list.filter((g) => g.score && g.score.overall).reduce((s, g, _, a) => s + g.score.overall / a.length, 0);
      return `<div class="page-head"><div><h1>${Z.t('مختبر الأصالة')}</h1><p>يقيس اتساق المحتوى مع هوية المنظمة وبصمتها ومصادرها عبر ستة مكونات مفسَّرة.</p></div></div>
        <div class="notice warn" style="margin-bottom:16px">${icon('info')}<div><b>تنبيه منهجي:</b> المؤشر أداة تقييم داخلية تجريبية قائمة على قواعد قابلة للتفسير، وليس معياراً علمياً معتمداً، ولا كاشفاً لاستخدام الذكاء الاصطناعي. أي ادعاء جوهري بلا مصدر موثوق يُظهر تحذيراً حتى لو ارتفعت بقية الدرجات.</div></div>
        <div class="grid4" style="margin-bottom:16px"><div class="card kpi"><span class="l">محتويات مقيّمة</span><span class="v num">${list.filter((g) => g.score && g.score.overall).length}</span></div><div class="card kpi"><span class="l">متوسط المؤشر</span><span class="v num">${Math.round(avg) || '—'}</span></div><div class="card kpi"><span class="l">محتويات بادعاءات بلا مصدر</span><span class="v num">${list.filter((g) => g.score && g.score.unsupportedCount).length}</span></div><div class="card kpi"><span class="l">أوزان المكونات</span><span class="small">الهوية 20 · البصمة 20 · الدقة 20 · السياق 15 · الأصالة 10 · الأدلة 15</span></div></div>
        <div class="grid2"><div class="card"><h3>المحتويات</h3>${list.length ? `<table class="stack-t"><thead><tr><th>المحتوى</th><th>المزوّد</th><th>المؤشر</th><th></th></tr></thead><tbody>${list.map((g) => `<tr><td><b class="small">${esc(g.title)}</b><div class="tiny">${Z.fmtDate(g.updated_at || g.created_at)} ${g.body ? '' : '· سجل تاريخي (Demo)'}</div></td><td><span class="badge">${g.provider === 'live' ? 'حي' : g.provider === 'manual' ? 'يدوي' : 'محاكاة'}</span></td><td>${g.score && g.score.overall ? `<span class="badge ${U().scoreClass(g.score.overall)} num">${g.score.overall}</span>${g.score.unsupportedCount ? ' <span class="badge bad">ادعاء بلا مصدر</span>' : ''}` : '—'}</td><td>${g.body ? `<button class="btn ghost sm" data-sel="${esc(g.id)}">${icon('eye')} التفاصيل</button>` : ''}</td></tr>`).join('')}</tbody></table>` : U().empty('shield', 'لا محتويات', 'ولّد محتوى من الاستوديو.')}</div>
        <div class="card">${sel ? `<div class="card-head"><h3>${esc(sel.title)}</h3><a class="btn sm" href="#studio" id="au-open">${icon('pen')} فتح في الاستوديو</a></div>${scoreView(selRes.score)}` : `<h3>تقييم نص خارجي</h3><p class="small muted">الصق نصاً (مثلاً منشوراً سابقاً أو مسودة من جهة أخرى) لتقييمه مقابل هوية المنظمة ومصادرها المعتمدة.</p><textarea class="input" id="au-text" rows="7" placeholder="الصق النص هنا…">${esc(au.text)}</textarea><button class="btn primary" id="au-run" style="margin-top:10px">${icon('shield')} تقييم</button>${au.result ? `<div style="margin-top:16px">${scoreView(au.result.score)}<h4 style="margin-top:14px">الامتثال</h4>${complianceView(au.result.compliance)}</div>` : ''}`}</div></div>`;
    },
    bind(r) {
      $$('[data-sel]', r).forEach((b) => (b.onclick = () => { au.sel = b.dataset.sel; Z.progress.mark('scoreViewed'); Z.app.refresh(); }));
      const o = $('#au-open', r); if (o) o.onclick = () => { const g = R().get('generated_contents', au.sel); Object.assign(st, { contentId: g.id, text: g.body, sources: g.sources || [], req: { ...st.req, ...(g.req || {}) }, result: null, error: null, steps: {} }); st.verify = Z.Engine.verify(g.body, st.req, st.sources); au.sel = null; };
      const run = $('#au-run', r); if (run) run.onclick = () => { au.text = $('#au-text', r).value; if (!au.text.trim()) return U().toast('الصق نصاً أولاً', 'bad'); au.result = Z.Engine.verify(au.text, { type: 'post', length: 'medium', formality: 70 }, []); Z.progress.mark('scoreViewed'); Z.app.refresh(); };
    }
  };

  /* ======================= COMPLIANCE CENTER ======================= */
  const co = { text: '', result: null };
  function ruleForm(rule) {
    U().modal({ title: rule ? 'تعديل قاعدة امتثال' : 'قاعدة امتثال جديدة', wide: true,
      body: `<form id="rf"><div class="grid2"><div class="field"><label class="f" for="rf-code">الرمز *</label><input class="input" id="rf-code" required value="${esc(rule ? rule.code : '')}" dir="ltr"></div><div class="field"><label class="f" for="rf-cat">التصنيف</label><input class="input" id="rf-cat" value="${esc(rule ? rule.category : '')}"></div></div>
        <div class="field"><label class="f" for="rf-title">العنوان *</label><input class="input" id="rf-title" required value="${esc(rule ? rule.title : '')}"></div>
        <div class="field"><label class="f" for="rf-desc">الوصف</label><textarea class="input" id="rf-desc" rows="2">${esc(rule ? rule.description : '')}</textarea></div>
        <div class="field"><label class="f" for="rf-pat">أنماط الرصد (سطر لكل نمط؛ ابدأ بـ re: للتعبير النمطي)</label><textarea class="input" id="rf-pat" rows="4" dir="auto">${esc(rule ? rule.patterns.join('\n') : '')}</textarea></div>
        <div class="grid2"><div class="field"><label class="f" for="rf-risk">درجة المخاطر</label><select class="input" id="rf-risk">${[['high', 'مرتفع'], ['medium', 'متوسط'], ['low', 'منخفض']].map(([v, l]) => `<option value="${v}" ${rule && rule.risk === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label class="f" for="rf-upd">تاريخ آخر تحديث</label><input class="input" type="date" id="rf-upd" value="${esc(rule ? rule.last_updated : new Date().toISOString().slice(0, 10))}"></div></div>
        <div class="field"><label class="f" for="rf-src">المصدر الرسمي</label><input class="input" id="rf-src" value="${esc(rule ? rule.source_name : '')}"></div>
        <div class="field"><label class="f" for="rf-url">رابط المصدر (https)</label><input class="input" id="rf-url" dir="ltr" value="${esc(rule ? rule.source_url : '')}"></div>
        <label class="check"><input type="checkbox" id="rf-hr" ${!rule || rule.requires_human_review ? 'checked' : ''}><span>تتطلب مراجعة بشرية</span></label></form>`,
      foot: `<button class="btn" data-close>إلغاء</button><button class="btn primary" id="rf-save">حفظ</button>`,
      onMount: (m) => { $('#rf-save', m).onclick = () => U().guard(() => {
        if (!$('#rf', m).reportValidity()) return;
        const pats = $('#rf-pat', m).value.split('\n').map((x) => x.trim()).filter(Boolean);
        pats.forEach((p) => { if (p.startsWith('re:')) new RegExp(p.slice(3), 'u'); });
        const url = $('#rf-url', m).value.trim();
        if (url && !/^https:\/\//.test(url)) throw new Error('رابط المصدر يجب أن يبدأ بـ https://');
        const rec = { code: $('#rf-code', m).value.trim(), category: $('#rf-cat', m).value.trim(), title: $('#rf-title', m).value.trim(), description: $('#rf-desc', m).value.trim(), patterns: pats, risk: $('#rf-risk', m).value, last_updated: $('#rf-upd', m).value, source_name: $('#rf-src', m).value.trim(), source_url: url, requires_human_review: $('#rf-hr', m).checked, source_incomplete: !$('#rf-src', m).value.trim() };
        if (rule) R().update('compliance_rules', rule.id, rec, { perm: 'manage_rules' }); else R().insert('compliance_rules', { ...rec, active: true }, { perm: 'manage_rules' });
        U().closeModal(); U().toast('حُفظت القاعدة', 'ok'); Z.app.refresh();
      }); } });
  }
  V.compliance = {
    title: 'مركز الامتثال',
    render() {
      const rules = R().list('compliance_rules');
      const can = S().can('manage_rules');
      return `<div class="page-head"><div><h1>${Z.t('مركز الامتثال')}</h1><p>قواعد قابلة للتخصيص تساعد على مراعاة الأنظمة والسياسات ذات الصلة بالمحتوى، مرتبطة بمصادرها الرسمية وتاريخ آخر تحديث.</p></div><button class="btn primary" id="rl-add"${U().dis('manage_rules')}>${icon('plus')} قاعدة جديدة</button></div>
        <div class="notice warn" style="margin-bottom:16px">${icon('scale')}<div>النتائج مساعدة ولا تمثل رأياً قانونياً ولا تعني أن المحتوى متوافق نظامياً بشكل نهائي. القواعد المعلَّمة «تتطلب مراجعة بشرية» تُحال إلى المختص قبل النشر. تحقق من النص الرسمي المحدّث للأنظمة عبر مصادرها.</div></div>
        <div class="grid2"><div class="card" style="grid-column:1/-1"><div class="card-head"><h3>قواعد الامتثال (${rules.length})</h3><span class="tiny">${rules.filter((x) => Z.Compliance.staleness(x).stale).length} تحتاج مراجعة</span></div>
        <div class="scroll"><table class="stack-t"><thead><tr><th>القاعدة</th><th>المخاطر</th><th>المصدر الرسمي</th><th>آخر تحديث</th><th>مراجعة بشرية</th><th>مفعّلة</th><th></th></tr></thead><tbody>${rules.map((x) => { const s = Z.Compliance.staleness(x); return `<tr><td><b class="num">${esc(x.code)}</b> — ${esc(x.title)}<div class="tiny">${esc(x.category)}</div></td><td>${U().riskBadge(x.risk)}</td><td class="small">${x.source_url && /^https:\/\//.test(x.source_url) ? `<a href="${esc(x.source_url)}" target="_blank" rel="noopener">${esc(x.source_name)}</a>` : esc(x.source_name || '—')}${x.source_incomplete ? ' <span class="badge warn">مرجع غير مكتمل</span>' : ''}</td><td class="num small">${esc(x.last_updated)}${s.stale && !x.source_incomplete ? ' <span class="badge warn">قديمة</span>' : ''}</td><td>${x.requires_human_review ? '<span class="badge warn">نعم</span>' : '<span class="badge">لا</span>'}</td><td><input type="checkbox" data-act="${esc(x.id)}" ${x.active ? 'checked' : ''} ${can ? '' : 'disabled'} aria-label="تفعيل القاعدة" style="width:20px;height:20px"></td><td><button class="btn ghost sm" data-redit="${esc(x.id)}"${U().dis('manage_rules')}>${icon('edit')}</button><button class="btn ghost sm" data-rdel="${esc(x.id)}"${U().dis('manage_rules')}>${icon('trash')}</button></td></tr>`; }).join('')}</tbody></table></div></div>
        <div class="card" style="grid-column:1/-1"><h3>فحص نص</h3><p class="small muted">الصق محتوى لفحصه مقابل القواعد المفعّلة.</p><textarea class="input" id="co-text" rows="5" placeholder="مثال: للتواصل مع المستفيدة سارة: 0551234567 — قصة نجاح ملهمة…">${esc(co.text)}</textarea><button class="btn primary" id="co-run" style="margin-top:10px">${icon('scale')} فحص</button>${co.result ? `<div style="margin-top:14px">${complianceView(co.result)}</div>` : ''}</div></div>`;
    },
    bind(r) {
      $('#rl-add', r).onclick = () => ruleForm(null);
      $$('[data-redit]', r).forEach((b) => (b.onclick = () => ruleForm(R().get('compliance_rules', b.dataset.redit))));
      $$('[data-rdel]', r).forEach((b) => (b.onclick = async () => { if (await U().confirm('حذف القاعدة', 'ستُحذف القاعدة من فحوص هذه المنظمة.', 'حذف', true)) U().guard(() => { R().remove('compliance_rules', b.dataset.rdel, { perm: 'manage_rules' }); Z.app.refresh(); }); }));
      $$('[data-act]', r).forEach((c) => (c.onchange = () => U().guard(() => { R().update('compliance_rules', c.dataset.act, { active: c.checked }, { perm: 'manage_rules' }); U().toast(c.checked ? 'فُعّلت القاعدة' : 'عُطّلت القاعدة'); })));
      $('#co-run', r).onclick = () => { co.text = $('#co-text', r).value; if (!co.text.trim()) return U().toast('الصق نصاً أولاً', 'bad'); co.result = Z.Compliance.check(co.text, S().orgId); Z.progress.mark('complianceViewed'); Z.app.refresh(); };
    }
  };

  /* ======================= ANALYTICS ======================= */
  const bars = (rows, max, cls = '') => `<div class="bars">${rows.map(([l, v, suf = '']) => `<div class="bar-row"><span class="small" title="${esc(l)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l)}</span>${U().meter(max ? (v / max) * 100 : 0, cls)}<b class="num small">${v}${suf}</b></div>`).join('')}</div>`;
  V.analytics = {
    title: 'التحليلات',
    render() {
      const gc = R().list('generated_contents');
      const byType = {}; gc.forEach((g) => (byType[g.type] = (byType[g.type] || 0) + 1));
      const typeRows = Object.entries(byType).map(([k, v]) => [T[k] ? T[k].label : k, v]).sort((a, b) => b[1] - a[1]);
      const months = []; const d0 = new Date(); for (let i = 11; i >= 0; i--) { const d = new Date(d0.getFullYear(), d0.getMonth() - i, 1); months.push([d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { month: 'short', year: '2-digit' })]); }
      const monthRows = months.map(([k, l]) => [l, gc.filter((g) => (g.created_at || '').slice(0, 7) === k).length]);
      const withBody = gc.filter((g) => g.body);
      const comp = {}; const lvl = { high: 0, medium: 0, low: 0, none: 0 }; const srcUse = {};
      withBody.forEach((g) => { const v = Z.Engine.verify(g.body, g.req || { type: g.type, channel: g.channel, length: 'medium' }, g.sources || []); v.score.components.forEach((c) => { (comp[c.label] = comp[c.label] || []).push(c.score); }); lvl[v.compliance.level]++; (g.sources || []).forEach((s) => (srcUse[s.title] = (srcUse[s.title] || 0) + 1)); });
      const compRows = Object.entries(comp).map(([l, a]) => [l, Math.round(a.reduce((x, y) => x + y, 0) / a.length)]);
      const srcRows = Object.entries(srcUse).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const logs = R().list('audit_logs'); const byUser = {}; logs.forEach((l) => { const n = U().userName(l.user_id); byUser[n] = (byUser[n] || 0) + 1; });
      const m = Z.metrics();
      const scored = gc.filter((g) => g.score && g.score.overall);
      const avg = scored.length ? Math.round(scored.reduce((s, g) => s + g.score.overall, 0) / scored.length) : 0;
      return `<div class="page-head"><div><h1>${Z.t('التحليلات')}</h1><p>مؤشرات الإنتاج والجودة والامتثال محسوبة من بيانات المنظمة الحالية فقط.</p></div>${R().org().is_demo ? '<span class="badge demo">تتضمن سجلات Demo Data</span>' : ''}</div>
        <div class="grid4"><div class="card kpi"><span class="l">المحتويات المولّدة</span><span class="v num">${gc.length}</span></div><div class="card kpi"><span class="l">متوسط مؤشر الأصالة</span><span class="v num">${avg || '—'}</span></div><div class="card kpi"><span class="l">اكتمال الذاكرة / الهوية / البصمة</span><span class="v num" style="font-size:22px">${m.memory} / ${m.identity} / ${m.dna}</span></div><div class="card kpi"><span class="l">عمليات مسجلة في التدقيق</span><span class="v num">${logs.length}</span></div></div>
        <div class="grid2" style="margin-top:14px">
          <div class="card"><h3>الإنتاج الشهري (آخر 12 شهراً)</h3>${bars(monthRows, Math.max(1, ...monthRows.map((x) => x[1])))}</div>
          <div class="card"><h3>المحتوى حسب النوع</h3>${typeRows.length ? bars(typeRows, Math.max(...typeRows.map((x) => x[1]))) : '<p class="muted small">لا بيانات.</p>'}</div>
          <div class="card"><h3>متوسط مكونات الأصالة</h3>${compRows.length ? bars(compRows.map(([l, v]) => [l, v]), 100, 'gold') : '<p class="muted small">ولّد محتوى لحساب المكونات.</p>'}<p class="tiny">محسوب على ${withBody.length} محتوى محفوظ بنصه.</p></div>
          <div class="card"><h3>تنبيهات الامتثال حسب المخاطر</h3>${bars([['مرتفع', lvl.high], ['متوسط', lvl.medium], ['منخفض', lvl.low], ['بلا تنبيهات', lvl.none]], Math.max(1, withBody.length))}</div>
          <div class="card"><h3>أكثر المصادر استخداماً في التوليد</h3>${srcRows.length ? bars(srcRows, Math.max(...srcRows.map((x) => x[1]))) : '<p class="muted small">لا بيانات بعد.</p>'}</div>
          <div class="card"><h3>النشاط حسب المستخدم</h3>${bars(Object.entries(byUser).sort((a, b) => b[1] - a[1]).slice(0, 6), Math.max(1, ...Object.values(byUser)))}</div>
        </div>`;
    }
  };

  /* ======================= SETTINGS & USER MANAGEMENT ======================= */
  const isoTests = () => {
    const out = []; const orgId = S().orgId;
    const t = (name, fn) => { try { const r = fn(); out.push({ name, ok: r.ok, detail: r.detail }); } catch (e) { out.push({ name, ok: false, detail: 'خطأ غير متوقع: ' + e.message }); } };
    const expectDenied = (fn, code) => { try { fn(); return { ok: false, detail: 'سُمح بالعملية — فشل الاختبار' }; } catch (e) { return { ok: e instanceof Z.AccessError && (!code || e.code === code), detail: 'رُفضت العملية: ' + e.message }; } };
    const has = (id) => Z.Store.ws.users.some((u) => u.id === id) && Z.Store.orgs.org_afaq && Z.Store.orgs.org_sadeem;
    if (has('usr_fahad')) t('محرر في «أفق» يحاول قراءة وثائق «سديم»', () => expectDenied(() => R().list('documents', 'org_sadeem', 'usr_fahad'), 'no_membership'));
    if (has('usr_salman')) t('مالك «سديم» يحاول قراءة أحداث «أفق»', () => expectDenied(() => R().list('historical_events', 'org_afaq', 'usr_salman'), 'no_membership'));
    if (has('usr_reem')) t('مشاهد يحاول إضافة حدث (كتابة)', () => expectDenied(() => R().insert('historical_events', { year: 2026, title: 'اختبار' }, { orgId: 'org_afaq', actor: 'usr_reem' }), 'forbidden'));
    if (has('usr_fahad')) t('محرر يحاول اعتماد الهوية', () => { const p = R().list('identity_profiles', 'org_afaq', 'usr_fahad')[0]; return expectDenied(() => R().update('identity_profiles', p.id, { status: 'approved' }, { orgId: 'org_afaq', actor: 'usr_fahad', perm: 'approve' }), 'forbidden'); });
    t('إدراج سجل بمعرّف منظمة مزوّر', () => { if (!S().can('write')) return { ok: true, detail: 'تخطي: دورك لا يسمح بالكتابة (الرفض بحد ذاته سلوك صحيح)' }; const row = R().insert('knowledge_items', { kind: 'fact', title: 'اختبار عزل (يُحذف تلقائياً)', text: '-', status: 'pending', organization_id: 'org_forged' }, { detail: 'اختبار عزل' }); const ok = row.organization_id === orgId; R().remove('knowledge_items', row.id); return { ok, detail: ok ? 'فُرض organization_id للمنظمة الحالية وتجوهل المعرّف المزوّر' : 'قُبل المعرّف المزوّر' }; });
    t('البحث الدلالي لا يتجاوز حدود المنظمة', () => { const term = 'مرجانيات سديم'; const leak = orgId !== 'org_sadeem' && Z.Retrieval.search(orgId, term, 5).some((c) => /مرجانيات/.test(c.text)); const exists = Object.values(Z.Store.texts).some((x) => /مرجانيات/.test(x)); return { ok: !leak, detail: orgId === 'org_sadeem' ? 'تخطي جزئي: أنت داخل «سديم» نفسها' : leak ? 'تسرّب محتوى منظمة أخرى!' : `المصطلح موجود في منظمة أخرى (${exists ? 'نعم' : 'لا'}) ولم يظهر في نتائج منظمتك` }; });
    t('الوثائق غير المعتمدة لا تدخل في الاسترجاع', () => { const pend = R().list('documents').filter((d) => d.status !== 'approved').map((d) => d.id); const leak = Z.Retrieval.corpus(orgId).some((c) => c.kind === 'document' && pend.includes(c.refId)); return { ok: !leak, detail: leak ? 'وثيقة غير معتمدة دخلت الاسترجاع' : `${pend.length} وثيقة غير معتمدة مستبعدة من الاسترجاع` }; });
    t('طلب سجل بمعرّفه من منظمة أخرى', () => { const foreign = Object.values(Z.Store.orgs).find((b) => b.organization.id !== orgId); if (!foreign || !foreign.documents.length) return { ok: true, detail: 'تخطي: لا توجد منظمة أخرى بوثائق' }; const got = R().get('documents', foreign.documents[0].id, orgId); return { ok: got === null, detail: got ? 'أُعيد سجل منظمة أخرى!' : 'لم يُعد السجل (غير موجود ضمن نطاق منظمتك)' }; });
    return out;
  };
  Z.isoTests = isoTests;
  let isoRes = null, aiTest = null;
  V.settings = {
    title: 'الإعدادات والمستخدمون',
    render() {
      const tab = Z.settingsTab || 'org';
      const org = R().org();
      const tabs = [['org', 'المنظمة'], ['users', 'المستخدمون والأدوار'], ['ai', 'مزوّد الذكاء الاصطناعي'], ['security', 'الأمان والعزل'], ['audit', 'سجل التدقيق'], ['data', 'البيانات'], ['arch', 'المعمارية']];
      let body = '';
      if (tab === 'org') body = `<form class="card" id="org-f"><h3>بيانات المنظمة</h3><div class="grid2">${[['name', 'الاسم'], ['name_en', 'الاسم بالإنجليزية'], ['sector', 'القطاع'], ['type', 'نوع الكيان'], ['founded', 'سنة التأسيس'], ['city', 'المدينة'], ['website', 'الموقع']].map(([k, l]) => `<div class="field"><label class="f" for="of-${k}">${l}</label><input class="input" id="of-${k}" value="${esc(org[k] || '')}" ${S().can('manage_org') ? '' : 'disabled'}></div>`).join('')}</div><div class="field"><label class="f" for="of-description">النبذة</label><textarea class="input" id="of-description" ${S().can('manage_org') ? '' : 'disabled'}>${esc(org.description || '')}</textarea></div><button class="btn primary"${U().dis('manage_org')}>${icon('save')} حفظ</button><p class="tiny" style="margin-top:8px">معرّف المنظمة (organization_id): <code>${esc(org.id)}</code></p></form>`;
      if (tab === 'users') { const ms = Z.Admin.members(); body = `<div class="card"><div class="card-head"><h3>أعضاء ${esc(org.name)}</h3></div><table class="stack-t"><thead><tr><th>المستخدم</th><th>البريد</th><th>الدور</th><th></th></tr></thead><tbody>${ms.map((m) => `<tr><td><b>${esc(m.user.name)}</b><div class="tiny">${esc(m.user.title || '')}</div></td><td class="small" dir="ltr" style="text-align:start">${esc(m.user.email)}</td><td><select class="input" data-role="${esc(m.user_id)}" ${S().can('manage_users') ? '' : 'disabled'} aria-label="الدور">${Object.entries(Z.ROLES).map(([k, r]) => `<option value="${k}" ${m.role === k ? 'selected' : ''}>${r.label}</option>`).join('')}</select></td><td>${m.user_id !== S().userId ? `<button class="btn ghost sm" data-rm="${esc(m.user_id)}"${U().dis('manage_users')}>${icon('trash')}</button>` : '<span class="badge">أنت</span>'}</td></tr>`).join('')}</tbody></table></div>
        <form class="card" id="add-m" style="margin-top:14px"><h3>إضافة عضو</h3><div class="grid4"><div class="field"><label class="f" for="am-n">الاسم</label><input class="input" id="am-n" required></div><div class="field"><label class="f" for="am-e">البريد</label><input class="input" id="am-e" type="email" required dir="ltr"></div><div class="field"><label class="f" for="am-t">المسمى</label><input class="input" id="am-t"></div><div class="field"><label class="f" for="am-r">الدور</label><select class="input" id="am-r">${Object.entries(Z.ROLES).map(([k, r]) => `<option value="${k}" ${k === 'editor' ? 'selected' : ''}>${r.label}</option>`).join('')}</select></div></div><button class="btn primary"${U().dis('manage_users')}>${icon('plus')} إضافة</button><p class="tiny" style="margin-top:8px">في الإنتاج تُرسل دعوة عبر البريد وتُنشأ العضوية بعد قبولها.</p></form>
        <div class="card" style="margin-top:14px"><h3>مصفوفة الصلاحيات</h3><div class="scroll"><table><thead><tr><th>الصلاحية</th>${Object.values(Z.ROLES).map((r) => `<th>${r.label}</th>`).join('')}</tr></thead><tbody>${Object.entries(Z.PERM_LABEL).map(([p, l]) => `<tr><td>${l}</td>${Object.values(Z.ROLES).map((r) => `<td>${r.perms.includes(p) ? '<span class="badge ok">✓</span>' : '<span class="tiny">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`; }
      if (tab === 'ai') { const s = Z.Admin.settings(); const live = Z.AIProviderFactory.liveAvailable(); body = `<div class="card"><h3>مزوّد الذكاء الاصطناعي</h3><p class="small muted">المعمارية مستقلة عن المزوّد: AIProviderFactory يختار بين MockAIProvider وLiveAIProvider دون تغيير بقية التطبيق. لا يُحفظ أي مفتاح API في الواجهة؛ المزوّد الحي يُستدعى عبر بيئة التشغيل الآمنة (وفي الإنتاج عبر API Route على الخادم).</p>
        <div class="field">${[['auto', 'تلقائي', 'المزوّد الحي إن توفر، وإلا المحاكاة'], ['mock', 'محاكاة (MockAIProvider)', 'قوالب مبنية على مصادر المنظمة — دون نموذج ذكاء اصطناعي'], ['live', 'مزوّد حي (LiveAIProvider)', live ? 'متاح في هذه الجلسة' : 'غير متاح في هذه الجلسة — يعمل عند فتح الصفحة داخل Claude']].map(([v, l, d]) => `<label class="check"><input type="radio" name="prov" value="${v}" ${s.provider === v ? 'checked' : ''}${U().dis('manage_org')}><span><b>${l}</b><br><span class="tiny">${d}</span></span></label>`).join('')}</div>
        <label class="check"><input type="checkbox" id="sim-fail" ${s.simulateFailure ? 'checked' : ''}${U().dis('manage_org')}><span><b>محاكاة فشل الاتصال بالمزوّد</b><br><span class="tiny">لاختبار حالات الخطأ وإعادة المحاولة في الاستوديو.</span></span></label>
        <div class="row" style="margin-top:12px"><span class="badge ${live ? 'ok' : 'warn'}">المزوّد الحي: ${live ? 'متصل' : 'غير متاح'}</span><span class="badge">الحالي: ${esc(Z.AIProviderFactory.describe().label)}</span><button class="btn sm" id="ai-test">${icon('play')} اختبار الاتصال</button></div>${aiTest ? `<div class="notice ${aiTest.ok ? 'ok' : 'bad'} small" style="margin-top:12px">${icon(aiTest.ok ? 'check' : 'alert')}<span>${esc(aiTest.msg)}</span></div>` : ''}</div>`; }
      if (tab === 'security') body = `<div class="card"><div class="card-head"><h3>اختبارات عزل البيانات والصلاحيات</h3><button class="btn primary sm" id="iso-run">${icon('play')} تشغيل الاختبارات</button></div><p class="small muted">تُنفَّذ فعلياً على طبقة الوصول (Repository) التي تمر عبرها كل قراءة وكتابة في التطبيق.</p>${isoRes ? `<table class="stack-t"><thead><tr><th>الاختبار</th><th>النتيجة</th><th>التفاصيل</th></tr></thead><tbody>${isoRes.map((x) => `<tr><td>${esc(x.name)}</td><td>${x.ok ? '<span class="badge ok">نجح</span>' : '<span class="badge bad">فشل</span>'}</td><td class="small">${esc(x.detail)}</td></tr>`).join('')}</tbody></table><p class="small" style="margin-top:8px"><b class="num">${isoRes.filter((x) => x.ok).length}/${isoRes.length}</b> اختبارات ناجحة.</p>` : ''}</div>
        <div class="card" style="margin-top:14px"><h3>ضوابط الحماية المطبّقة</h3><dl class="kv small"><dt>تعدد المستأجرين</dt><dd>كل منظمة وحدة بيانات منفصلة، وكل سجل يحمل organization_id يُفرض عند الإدراج.</dd><dt>الصلاحيات حسب الدور</dt><dd>مالك، مدير، محرر، مشاهد — تُتحقق في طبقة الوصول قبل أي عملية، وتنعكس في الواجهة.</dd><dt>Row Level Security</dt><dd>في هذا النموذج تُحاكى في طبقة الوصول؛ ملف schema.sql المرفق يطبّقها فعلياً في PostgreSQL/Supabase.</dd><dt>سجل التدقيق</dt><dd>كل إنشاء وتعديل واعتماد وحذف وتوليد يُسجَّل بالمستخدم والوقت.</dd><dt>إصدارات الهوية</dt><dd>لا تعديل مباشر على الهوية المعتمدة؛ كل تغيير مسودة باعتماد وأرشفة.</dd><dt>المصادر الموثوقة</dt><dd>الوثائق والأحداث وعناصر المعرفة لا تُستخدم قبل اعتمادها.</dd><dt>التخزين</dt><dd>${Z.Store.backend === 'cloud' ? 'مخزن سحابي خاص بحسابك (لا يراه غيرك، ولا مالك الصفحة).' : Z.Store.backend === 'local' ? 'تخزين محلي في هذا المتصفح فقط.' : 'ذاكرة مؤقتة تُفقد بإغلاق الصفحة.'} في الإنتاج: Supabase Storage بسياسات وصول لكل منظمة.</dd></dl></div>`;
      if (tab === 'audit') { const logs = R().list('audit_logs').slice().reverse(); body = `<div class="card"><div class="card-head"><h3>سجل التدقيق (${logs.length})</h3><span class="tiny">آخر 500 عملية لهذه المنظمة</span></div><div class="scroll"><table class="stack-t"><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>الكيان</th><th>التفاصيل</th></tr></thead><tbody>${logs.slice(0, 150).map((l) => `<tr><td class="num small">${Z.fmtDate(l.at, true)}</td><td class="small">${esc(U().userName(l.user_id))}</td><td><span class="badge">${esc(l.action)}</span></td><td class="small"><code>${esc(l.entity)}</code></td><td class="small">${esc(l.detail || '')}</td></tr>`).join('')}</tbody></table></div></div>`; }
      if (tab === 'data') body = `<div class="card"><h3>البيانات والتخزين</h3><dl class="kv small"><dt>مكان الحفظ</dt><dd>${{ cloud: 'مخزن سحابي خاص بحسابك على Claude — يبقى بين الزيارات والأجهزة', local: 'التخزين المحلي لهذا المتصفح', memory: 'ذاكرة مؤقتة' }[Z.Store.backend]}</dd><dt>المنظمات</dt><dd class="num">${Object.keys(Z.Store.orgs).length}</dd><dt>المستخدمون</dt><dd class="num">${Z.Store.ws.users.length}</dd></dl>
        <div class="row" style="margin-top:14px"><button class="btn" id="exp">${icon('copy')} نسخ بيانات المنظمة الحالية (JSON)</button><button class="btn" id="gr">${icon('compass')} إعادة ضبط دليل العرض</button><button class="btn danger" id="reset">${icon('refresh')} إعادة البيانات التجريبية</button></div><p class="tiny" style="margin-top:8px">إعادة البيانات تحذف كل ما أنشأته وتعيد «مؤسسة أفق» و«جمعية سديم» إلى حالتهما الأولى.</p></div>`;
      if (tab === 'arch') body = `<div class="card"><h3>المعمارية التقنية</h3><dl class="kv small"><dt>هذا النموذج</dt><dd>تطبيق ويب أحادي الصفحة (HTML/CSS/JavaScript) مع طبقات منفصلة: Store ← Repository (عزل وصلاحيات) ← Engine ← Views.</dd><dt>الإنتاج المستهدف</dt><dd>Next.js + TypeScript + Tailwind CSS + shadcn/ui + Lucide + Recharts؛ API Routes ثم خدمات Python/FastAPI عند الحاجة.</dd><dt>البيانات</dt><dd>PostgreSQL على Supabase مع RLS، وSupabase Storage للملفات، وpgvector عند تفعيل RAG (انظر schema.sql).</dd><dt>الذكاء الاصطناعي</dt><dd>واجهة مزوّد موحدة؛ المفتاح على الخادم فقط.</dd></dl>
        <pre class="doc-preview" dir="ltr" style="text-align:left;font-size:13px">interface AIProvider {
  name: 'mock' | 'live';
  generate(ctx: GenerationContext, onText?: (t: string) =&gt; void): Promise&lt;{ text: string }&gt;;
  analyze(text: string, org: Organization): Promise&lt;DocAnalysis | null&gt;;
}
// AIProviderFactory.get(settings) → LiveAIProvider | MockAIProvider
// Engine.run(req): understand → retrieve(approved sources, org-scoped) → reason → generate → verify</pre></div>`;
      return `<div class="page-head"><div><h1>${Z.t('الإعدادات والمستخدمون')}</h1><p>إدارة المنظمة والأعضاء والصلاحيات والمزوّد والأمان.</p></div></div><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button data-st="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>${body}`;
    },
    bind(r) {
      $$('[data-st]', r).forEach((b) => (b.onclick = () => { Z.settingsTab = b.dataset.st; Z.app.refresh(); }));
      const of = $('#org-f', r); if (of) of.onsubmit = (e) => { e.preventDefault(); U().guard(() => { const p = {}; ['name', 'name_en', 'sector', 'type', 'founded', 'city', 'website', 'description'].forEach((k) => (p[k] = $('#of-' + k, r).value.trim())); if (!p.name) throw new Error('الاسم مطلوب'); p.founded = Number(p.founded) || null; R().updateOrg(p); Z.progress.mark('orgData'); U().toast('حُفظت بيانات المنظمة', 'ok'); Z.app.refresh(); }); };
      $$('[data-role]', r).forEach((s) => (s.onchange = () => U().guard(() => { try { Z.Admin.setRole(s.dataset.role, s.value); U().toast('تم تحديث الدور', 'ok'); } finally { Z.app.refresh(); } })));
      $$('[data-rm]', r).forEach((b) => (b.onclick = async () => { if (await U().confirm('إزالة العضو', 'سيفقد المستخدم الوصول إلى بيانات هذه المنظمة فوراً.', 'إزالة', true)) U().guard(() => { Z.Admin.removeMember(b.dataset.rm); Z.app.refresh(); }); }));
      const am = $('#add-m', r); if (am) am.onsubmit = (e) => { e.preventDefault(); U().guard(() => { Z.Admin.addMember({ name: $('#am-n', r).value.trim(), email: $('#am-e', r).value.trim(), title: $('#am-t', r).value.trim(), role: $('#am-r', r).value }); U().toast('أُضيف العضو', 'ok'); Z.app.refresh(); }); };
      $$('[name=prov]', r).forEach((x) => (x.onchange = () => U().guard(() => { if (!S().can('manage_org')) throw new Z.AccessError('تغيير المزوّد للمالك والمدير'); Z.Admin.saveSettings({ provider: x.value }); aiTest = null; Z.app.refresh(); })));
      const sf = $('#sim-fail', r); if (sf) sf.onchange = () => U().guard(() => { Z.Admin.saveSettings({ simulateFailure: sf.checked }); Z.app.refresh(); });
      const at = $('#ai-test', r);
      if (at) at.onclick = async () => {
        at.disabled = true; at.innerHTML = '<span class="spinner"></span> جارٍ الاختبار…';
        try { const p = Z.AIProviderFactory.get(); const ctx = { req: { type: 'post', goal: 'اختبار اتصال', audience: '', channel: 'منصة X', formality: 70, length: 'short', language: 'ar' }, org: R().org(), identity: Z.Ctx.identity(S().orgId).approved, dna: Z.Ctx.dna(S().orgId).approved, sources: [], rules: [] }; const res = await p.generate(ctx); aiTest = { ok: true, msg: `نجح الاتصال بـ ${p.label}. أول ${Math.min(80, res.text.length)} حرفاً: ${res.text.slice(0, 80)}…` }; }
        catch (e) { aiTest = { ok: false, msg: e.message }; }
        Z.app.refresh();
      };
      const ir = $('#iso-run', r); if (ir) ir.onclick = () => { isoRes = isoTests(); Z.app.refresh(); };
      const ex = $('#exp', r); if (ex) ex.onclick = async () => { const b = Z.Store.orgs[S().orgId]; const data = JSON.stringify({ ...b, audit_logs: b.audit_logs.slice(-50) }, null, 2); try { await navigator.clipboard.writeText(data); U().toast('نُسخت بيانات المنظمة', 'ok'); } catch (e) { U().modal({ title: 'بيانات المنظمة', wide: true, body: `<textarea class="input" rows="16" dir="ltr">${esc(data)}</textarea>` }); } };
      const gr = $('#gr', r); if (gr) gr.onclick = () => { Z.progress.reset(); U().toast('أُعيد ضبط دليل العرض'); };
      const rs = $('#reset', r); if (rs) rs.onclick = async () => { if (!(await U().confirm('إعادة البيانات التجريبية', 'سيُحذف كل ما أنشأته (منظمات ووثائق ومحتويات) وتعود البيانات إلى حالتها الأولى. لا يمكن التراجع.', 'إعادة الضبط', true))) return; await Z.Store.resetAll(); Z.progress.reset(); Z.Session.clear(); location.hash = '#login'; Z.app.render(); U().toast('أُعيدت البيانات التجريبية', 'ok'); };
    }
  };
})(window.Z);
