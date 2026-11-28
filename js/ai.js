/* ZAKAA Intelligence Engine — Understand → Retrieve → Reason → Generate → Verify
   Provider-independent: MockAIProvider / LiveAIProvider behind AIProviderFactory. */
(function (Z) {
  'use strict';
  const { tokens, sentences, norm } = Z.text;

  /* ======================= organizational context ======================= */
  const Ctx = {
    identity(orgId) {
      const list = Z.Repo.list('identity_profiles', orgId).slice().sort((a, b) => b.version - a.version);
      return { approved: list.find((p) => p.status === 'approved') || null, draft: list.find((p) => p.status === 'draft' || p.status === 'pending_review') || null, all: list };
    },
    dna(orgId) {
      const list = Z.Repo.list('communication_profiles', orgId).slice().sort((a, b) => b.version - a.version);
      return { approved: list.find((p) => p.status === 'approved') || null, draft: list.find((p) => p.status !== 'approved' && p.status !== 'archived') || null, all: list };
    }
  };
  Z.Ctx = Ctx;

  /* ======================= retrieval (keyword BM25 over APPROVED sources only) =======================
     Production path: pgvector embeddings + contextual retrieval; the interface stays the same. */
  const Retrieval = {
    corpus(orgId) {
      const chunks = [];
      const push = (kind, refId, title, text, extra = {}) => { if (text && text.trim()) chunks.push({ kind, refId, title, text: text.trim(), tk: tokens(title + ' ' + text), ...extra }); };
      const id = Ctx.identity(orgId).approved;
      if (id) {
        push('identity', id.id, `الهوية المعتمدة (إصدار ${id.version}) — الرؤية والرسالة`, `الرؤية: ${id.vision}\nالرسالة: ${id.mission}`);
        push('identity', id.id, `الهوية المعتمدة — القيم`, id.values.map((v) => `${v.name}: ${v.desc || ''}`).join('\n'));
        if (id.goals.length) push('identity', id.id, 'الهوية المعتمدة — الأهداف الاستراتيجية', id.goals.join('\n'));
        if (id.differentiators.length) push('identity', id.id, 'الهوية المعتمدة — السمات المميزة', id.differentiators.join('\n'));
      }
      const docs = Z.Repo.list('documents', orgId);
      Z.Repo.list('historical_events', orgId).filter((e) => e.status === 'approved').forEach((e) => {
        const src = e.source_doc_id ? docs.find((d) => d.id === e.source_doc_id && d.status === 'approved') : null;
        push('event', e.id, `حدث ${e.year}: ${e.title}`, `${e.year}: ${e.title}. ${e.description || ''}`, { year: e.year, sourced: !!(src || e.knowledge_id) });
      });
      docs.filter((d) => d.status === 'approved').forEach((d) => {
        const txt = Z.Store.texts[d.id] || '';
        const paras = txt.split(/\n+/).map((p) => p.trim()).filter((p) => p.length > 25);
        // group short lines into ~400 char passages
        let buf = '';
        paras.forEach((p) => { if ((buf + ' ' + p).length > 420 && buf) { push('document', d.id, d.title, buf); buf = p; } else buf = buf ? buf + '\n' + p : p; });
        if (buf) push('document', d.id, d.title, buf);
      });
      Z.Repo.list('knowledge_items', orgId).filter((k) => k.status === 'approved').forEach((k) => push('knowledge', k.id, k.title, k.text, { sample: /^sample/.test(k.kind) }));
      return chunks;
    },
    search(orgId, query, k = 6, opts = {}) {
      let chunks = this.corpus(orgId);
      if (opts.exclude) chunks = chunks.filter((c) => !opts.exclude.includes(c.kind));
      const q = Array.from(new Set(tokens(query)));
      if (!q.length) return [];
      const N = chunks.length, avg = chunks.reduce((s, c) => s + c.tk.length, 0) / Math.max(1, N);
      const df = {}; q.forEach((t) => (df[t] = chunks.filter((c) => c.tk.includes(t)).length));
      const k1 = 1.4, b = 0.7;
      const scored = chunks.map((c) => {
        let s = 0;
        q.forEach((t) => {
          const f = c.tk.filter((x) => x === t).length; if (!f) return;
          const idf = Math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5));
          s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * c.tk.length / avg));
        });
        if (c.kind === 'event' && c.sourced) s *= 1.08;
        return { ...c, score: s };
      }).filter((c) => c.score > 0).sort((a, b2) => b2.score - a.score);
      const out = [], seen = new Set();
      for (const c of scored) { const key = c.kind + c.refId + c.text.slice(0, 40); if (seen.has(key)) continue; seen.add(key); out.push(c); if (out.length >= k) break; }
      return out;
    }
  };
  Z.Retrieval = Retrieval;

  /* ======================= content types ======================= */
  const TYPES = {
    post: { label: 'منشور إعلامي', register: 'media' }, press: { label: 'بيان صحفي', register: 'media' },
    speech: { label: 'خطاب رسمي', register: 'admin' }, report: { label: 'تقرير', register: 'admin' },
    opening: { label: 'كلمة افتتاحية', register: 'admin' }, campaign: { label: 'حملة اتصالية', register: 'media' },
    article: { label: 'مقال', register: 'media' }, awareness: { label: 'محتوى توعوي', register: 'awareness' },
    script: { label: 'سيناريو', register: 'awareness' }, web: { label: 'محتوى موقع إلكتروني', register: 'media' },
    internal: { label: 'رسالة داخلية', register: 'admin' }, presentation: { label: 'عرض تقديمي', register: 'admin' }
  };
  const LENGTHS = { short: { label: 'قصير', words: [25, 110] }, medium: { label: 'متوسط', words: [110, 320] }, long: { label: 'طويل', words: [300, 800] } };
  const CHANNELS = ['منصة X', 'لينكدإن', 'إنستغرام', 'وسائل الإعلام', 'الموقع الإلكتروني', 'البريد الداخلي', 'فعالية', 'تقرير مطبوع'];
  Z.CONTENT = { TYPES, LENGTHS, CHANNELS };

  /* ======================= providers ======================= */
  class ProviderError extends Error { constructor(msg, code) { super(msg); this.code = code; } }

  const pickSentence = (text, keys) => {
    const ss = sentences(text).filter((s) => s.length > 20 && !/بيانات تجريبية/.test(s));
    if (!ss.length) return '';
    const kt = new Set(keys);
    const sc = ss.map((s) => ({ s, v: tokens(s).filter((t) => kt.has(t)).length + (/\d/.test(s) ? 0.6 : 0) }));
    sc.sort((a, b) => b.v - a.v);
    return sc[0].s.replace(/\s+/g, ' ').replace(/[.。]+$/, '');
  };
  const goalPhrase = (g) => String(g || '').trim()
    .replace(/^(أريد|نريد|اكتب|اكتبي|كتابة|إعداد|صياغة|أعدّ|اعداد)\s+/, '')
    .replace(/^(منشوراً?|منشور|بياناً?|بيان صحفي|خطاباً?|كلمة|تقريراً?|رسالة|مقالاً?|حملة|محتوى)\s*/, '')
    .replace(/^(عن|حول|بشأن|بمناسبة)\s+/, '')
    .replace(/^(الإعلان عن|الإعلان|إعلان)\s+/, '')
    .replace(/[.。]+$/, '') || 'مبادرة جديدة';

  class MockAIProvider {
    constructor() { this.name = 'mock'; this.label = 'محاكاة (Mock)'; this.real = false; }
    async generate(ctx, onText) {
      await new Promise((r) => setTimeout(r, 450));
      const text = this.compose(ctx);
      // simulate streaming for UX parity with the live provider
      if (onText) { let i = 0; while (i < text.length) { i = Math.min(text.length, i + 28); onText(text.slice(0, i)); await new Promise((r) => setTimeout(r, 12)); } }
      const notes = [];
      if (ctx.req.language === 'en') notes.push('المحاكاة تُنتج العربية فقط؛ للإنجليزية فعّل المزوّد الحي.');
      if (ctx.req.instructions) notes.push('المحاكاة لا تطبّق «التعليمات الإضافية» نصاً؛ يطبّقها المزوّد الحي. راجِع النص وعدّله يدوياً عند الحاجة.');
      return { text, provider: 'mock', note: notes.join(' ') };
    }
    compose(ctx) {
      const { req, org, identity: id, dna, sources } = ctx;
      const keys = tokens(req.goal + ' ' + (req.instructions || ''));
      const evSent = (t) => { const m = t.match(/^(\d{4}): ([^\n]+?)\. ([\s\S]*)$/); if (!m) return pickSentence(t, keys); const d = m[3].trim().replace(/[.。]+$/, ''); return `${m[2]} عام ${m[1]}${d && !/يحتاج إلى اعتماد/.test(d) ? ': ' + d : ''}`; };
      const facts = sources.filter((s) => s.kind !== 'identity' && !s.sample).map((s) => ({ ref: s.ref, s: s.kind === 'event' ? evSent(s.text) : pickSentence(s.text, keys) })).filter((f) => f.s);
      const nF = req.length === 'short' ? 1 : req.length === 'medium' ? 2 : 4;
      const F = facts.slice(0, nF);
      const idRef = (sources.find((s) => s.kind === 'identity') || {}).ref;
      const vals = id ? id.values.slice(0, 2).map((v) => v.name) : [];
      const pref = dna ? dna.preferred_terms : [];
      const W = ['الأثر', 'الأثر', 'المبادرات', 'الشراكات', 'التمكين', 'الاستدامة', 'المجتمع', 'الشركاء'];
      const term = (i) => W[i % W.length];
      const g = goalPhrase(req.goal);
      const n = org.name;
      const formal = Number(req.formality) >= 70;
      const fl = (f) => `${f.s} [${f.ref}]`;
      const factLines = F.map(fl);
      const valueLine = vals.length ? `وينطلق ذلك من ${vals.length > 1 ? 'قيمتَي' : 'قيمة'} ${vals.map((v) => '«' + v + '»').join(' و')}${idRef ? ` [${idRef}]` : ''}.` : '';
      const mission = id && id.mission ? `${id.mission}${idRef ? ` [${idRef}]` : ''}` : '';
      const audience = req.audience ? `إلى فئة «${req.audience}»` : '';
      const today = new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
      const cta = /X|إنستغرام|لينكدإن/.test(req.channel) ? 'تابعوا التفاصيل عبر حساباتنا الرسمية.' : 'للمزيد من المعلومات يمكن زيارة الموقع الرسمي للمؤسسة.';
      let out;
      switch (req.type) {
        case 'press':
          out = `${n} ${formal ? 'تعلن' : 'تُطلق'}: ${g}\n\n${org.city || ''} — ${today}: أعلنت ${n} اليوم ${/^(عن|إطلاق|افتتاح)/.test(g) ? '' : 'عن '}${g}${audience ? '، موجّهةً ' + audience : ''}. ${factLines[0] || ''}\n\n${factLines.slice(1).join('\n\n')}${factLines.length > 1 ? '\n\n' : ''}${valueLine}\n\nاقتباس مقترح للمتحدث الرسمي (يُعتمد من صاحبه قبل النشر): «هذه الخطوة امتداد لالتزامنا${vals.length ? ' بقيم ' + vals.join(' و') : ''}، ونمضي فيها مع شركائنا لتحقيق أثر ملموس في المجتمع».\n\nنبذة عن ${n}: ${org.description || mission}\n\n${cta}`;
          break;
        case 'speech': case 'opening':
          out = `بسم الله الرحمن الرحيم\n\n${formal ? 'أصحاب السعادة، الحضور الكرام،' : 'الحضور الكرام،'}\nالسلام عليكم ورحمة الله وبركاته،\n\nيسعدني أن أرحب بكم باسم ${n} ${req.type === 'opening' ? 'في افتتاح هذا اللقاء المخصص لـ' : 'في مناسبة '}${g}.\n\n${mission ? 'لقد حملنا منذ البداية رسالة واضحة: ' + mission + '\n\n' : ''}${factLines.map((f) => '— ' + f).join('\n')}\n\n${valueLine}\n\nختاماً، أشكر شركاءنا وفرق العمل والمتطوعين، وأدعوكم إلى أن نواصل معاً صناعة ${term(1)}.\n\nوالسلام عليكم ورحمة الله وبركاته.`;
          break;
        case 'report':
          out = `تقرير: ${g}\n\nالملخص التنفيذي\nيعرض هذا التقرير ${g}، في ضوء الأهداف الاستراتيجية لـ${n}.\n\nالسياق\n${mission}\n\nأبرز المؤشرات والحقائق الموثقة\n${factLines.map((f, i) => (i + 1) + '. ' + f).join('\n') || '— لا توجد مؤشرات موثقة مسترجعة لهذا الموضوع.'}\n\nالتحليل\n${valueLine} وتشير المعطيات إلى ضرورة مواصلة قياس ${term(1)} وتوسيع ${term(3)}.\n\nالتوصيات\n1. اعتماد مؤشرات قياس واضحة لـ${g}.\n2. مشاركة النتائج مع ${term(7) || 'الشركاء'} بشفافية.\n3. مراجعة المحتوى من الإدارة المختصة قبل النشر.`;
          break;
        case 'campaign':
          out = `حملة اتصالية: ${g}\n\nالرسالة الرئيسية\n${n} تدعو ${req.audience ? 'فئة «' + req.audience + '»' : 'المجتمع'} إلى المشاركة في ${g}.\n\nالرسائل الفرعية\n1. ${factLines[0] || 'نبني على تجربة موثقة في ' + term(2) + '.'}\n2. ${valueLine || 'نعمل بشراكة وشفافية.'}\n3. المشاركة متاحة ${/دون رسوم/.test(pref.join(' ')) ? 'دون رسوم' : 'للجميع'} عبر القنوات الرسمية.\n\nمنشورات مقترحة\n• المنشور 1 (تمهيد): هل تعرف كيف تبدأ؟ ${g} قريباً.\n• المنشور 2 (الإطلاق): نعلن اليوم ${g}. ${factLines[1] || ''}\n• المنشور 3 (التذكير): بقيت أيام على إغلاق المشاركة. ${cta}\n\nالقنوات: ${req.channel || 'المنصات الرقمية'}`;
          break;
        case 'awareness':
          out = `هل تساءلت يوماً عن ${g}؟\n\nفي ${n} نؤمن بأنك قادر على صناعة ${term(1)} في مجتمعك. إليك خطوات عملية:\n\n1. ابدأ بفهم الاحتياج من حولك.\n2. ${factLines[0] ? 'استفد من التجارب الموثقة: ' + factLines[0] : 'تواصل مع من يشاركك الاهتمام.'}\n3. حوّل فكرتك إلى خطوة صغيرة قابلة للتجربة.\n\n${valueLine}\n\n${cta}`;
          break;
        case 'script':
          out = `سيناريو قصير: ${g}\n\nالمشهد 1 — صورة: صباح في حي سكني. صوت الراوي: «كل مبادرة كبيرة بدأت بسؤال صغير».\nالمشهد 2 — صورة: فريق يعمل على فكرة. الراوي: «في ${n}، نرافق الأفكار من البداية».\nالمشهد 3 — نص على الشاشة: ${factLines[0] || term(1)}\nالمشهد 4 — الراوي: ${valueLine}\nالمشهد 5 — شعار ${n} ودعوة: ${cta}\n\nملاحظة: أي ظهور لأشخاص حقيقيين يتطلب موافقة موثقة.`;
          break;
        case 'web':
          out = `${g}\n\n${n} — ${org.description || ''}\n\nماذا نقدم\n${factLines.map((f) => '• ' + f).join('\n') || '• برامج ومبادرات تخدم ' + term(6) + '.'}\n\nلماذا ${n}\n${valueLine}\n${id && id.differentiators.length ? id.differentiators.slice(0, 3).map((d) => '• ' + d).join('\n') : ''}\n\nابدأ الآن — ${cta}`;
          break;
        case 'internal':
          out = `الزملاء الأعزاء،\n\nتحية طيبة، وبعد،\n\nنحيطكم علماً بـ${g}. ${factLines[0] || ''}\n\n${factLines.slice(1).join('\n')}\n\n${valueLine} ونعوّل على تعاونكم في إنجاح هذه الخطوة.\n\nلأي استفسار يرجى التواصل مع إدارة الاتصال المؤسسي.\n\nمع خالص التحية،\nإدارة الاتصال المؤسسي — ${n}`;
          break;
        case 'presentation':
          out = `عرض تقديمي: ${g}\n\nالشريحة 1 — العنوان: ${g} | ${n}\nالشريحة 2 — من نحن: ${mission}\nالشريحة 3 — السياق والإنجازات:\n${factLines.map((f) => '  • ' + f).join('\n') || '  • —'}\nالشريحة 4 — قيمنا: ${(id ? id.values.map((v) => v.name).join('، ') : '')}\nالشريحة 5 — ما الذي نطلبه: دعم ${g} عبر ${term(3)}.\nالشريحة 6 — الخاتمة والتواصل.`;
          break;
        case 'article':
          out = `${g}: قراءة في تجربة ${n}\n\n${mission ? 'حين نتحدث عن ' + term(1) + '، فإننا نتحدث عن رسالة واضحة: ' + mission : ''}\n\n${factLines.join('\n\n')}\n\n${valueLine}\n\nإن ${g} ليس هدفاً بذاته، بل وسيلة لتعزيز ${term(4)} و${term(5)}. ومع شركائنا، نمضي في هذا الطريق بثقة مبنية على الدليل.`;
          break;
        default: // post
          out = `${formal ? 'تعلن' : 'يسعدنا في'} ${n} ${formal ? 'عن' : 'الإعلان عن'} ${g}${audience ? '، في دعوة موجّهة ' + audience : ''}.\n\n${factLines.join('\n')}\n\n${valueLine}\n\n${cta}${req.channel === 'منصة X' ? '' : ''}`;
      }
      return out.replace(/\n{3,}/g, '\n\n').trim();
    }
    async analyze() { return null; } // mock analysis is rule-based (Z.Docs.analyze), labelled Demo Analysis
  }

  class LiveAIProvider {
    constructor(sample) { this.name = 'live'; this.label = 'مزوّد حي (Claude)'; this.real = true; this.sample = sample; }
    _err(e) {
      const code = e && e.code;
      if (code === 'not_granted') return new ProviderError('لم يُمنح إذن استخدام الذكاء الاصطناعي في هذه الصفحة.', 'not_granted');
      if (code === 'rate_limited') return new ProviderError('تم تجاوز حد الطلبات مؤقتاً. حاول بعد قليل.', 'rate_limited');
      return new ProviderError('تعذّر الاتصال بمزوّد الذكاء الاصطناعي: ' + ((e && e.message) || 'خطأ غير معروف'), code || 'provider_error');
    }
    buildPrompt(ctx) {
      const { req, org, identity: id, dna, sources, rules } = ctx;
      const reg = dna && dna.registers && dna.registers[TYPES[req.type].register];
      const lang = req.language === 'en' ? 'English' : 'العربية الفصحى';
      return `أنت محرّر محتوى مؤسسي يكتب باسم «${org.name}». مهمتك إنتاج محتوى أصيل ومتسق مع هوية المنظمة وبصمتها الاتصالية، بالاعتماد حصراً على المصادر المعتمدة المرفقة.

قواعد صارمة:
1) لا تذكر أي رقم أو تاريخ أو إنجاز أو اسم شخص أو جهة غير موجود في المصادر المرفقة.
2) بعد كل جملة تتضمن حقيقة من المصادر، ضع رمز الإحالة بين معقوفين مثل [م1]. لا تخترع رموزاً غير موجودة.
3) إذا احتجت اقتباساً لمسؤول فاكتب: «اقتباس مقترح للمتحدث الرسمي (يُعتمد قبل النشر)» ولا تنسبه إلى اسم.
4) تجنّب هذه المفردات واستخدم البدائل: ${(dna ? dna.avoid_terms.map((a) => `«${a.term}» ← «${a.alt}»`).join('، ') : 'لا يوجد')}.
5) لا تنشر بيانات شخصية أو حساسة، ولا تدّعِ توافقاً نظامياً نهائياً.
6) أخرج النص النهائي فقط، دون مقدمة أو شرح، بتنسيق نصي بسيط (فقرات وعناوين بسيطة وقوائم مرقّمة عند الحاجة).

هوية المنظمة (معتمدة):
- الرؤية: ${id ? id.vision : '—'}
- الرسالة: ${id ? id.mission : '—'}
- القيم: ${id ? id.values.map((v) => v.name + (v.desc ? ' (' + v.desc + ')' : '')).join('، ') : '—'}
- الشخصية: ${id ? id.personality.join('، ') : '—'}

البصمة الاتصالية:
- مستوى الرسمية العام: ${dna ? dna.formality : 70}/100 — المطلوب في هذا الطلب: ${req.formality}/100
- متوسط طول الجملة المستهدف: ${dna ? dna.sentence_target : 18} كلمة
- أسلوب المخاطبة: ${dna ? dna.addressing : '—'}
- طبيعة الرسائل: ${dna ? dna.message_nature : '—'}
- المفردات المفضلة: ${dna ? dna.preferred_terms.join('، ') : '—'}
- إرشاد ${reg ? reg.label : 'السجل'}: ${reg ? reg.guidance : '—'}

الطلب:
- نوع المحتوى: ${TYPES[req.type].label}
- الهدف: ${req.goal}
- الجمهور المستهدف: ${req.audience || 'عام'}
- القناة: ${req.channel}${req.channel === 'منصة X' ? ' (لا يتجاوز 280 حرفاً)' : ''}
- الطول: ${LENGTHS[req.length].label} (${LENGTHS[req.length].words.join('–')} كلمة تقريباً)
- اللغة: ${lang}
- تعليمات إضافية: ${req.instructions || 'لا يوجد'}

قواعد امتثال يجب مراعاتها: ${rules.filter((r) => r.active).map((r) => r.title).join('؛ ')}

المصادر المعتمدة (استخدم رموزها فقط):
${sources.map((s) => `[${s.ref}] ${s.title}\n${s.text}`).join('\n\n') || 'لا توجد مصادر مسترجعة — اكتب محتوى عاماً دون أي أرقام أو ادعاءات.'}`;
    }
    async generate(ctx, onText) {
      try {
        const r = await this.sample(this.buildPrompt(ctx), { modelTier: 'default', cache: false, onText: onText ? ({ text }) => onText(text === 'Thinking...' ? '' : text) : undefined });
        if (!r || !r.text) throw new ProviderError('لم يُرجع المزوّد نصاً.', 'empty');
        return { text: r.text.trim(), provider: 'live', truncated: r.truncated };
      } catch (e) { throw e instanceof ProviderError ? e : this._err(e); }
    }
    async analyze(text, org) {
      const prompt = `حلّل الوثيقة التالية لمنظمة «${org.name}» وأعد JSON فقط بهذا الشكل دون أي نص آخر:
{"events":[{"year":2020,"title":"...","description":"..."}],"vision":"","mission":"","values":["..."],"terms":["..."],"formality":0-100,"tone":"وصف قصير للنبرة","summary":"ملخص من جملتين"}
استخرج فقط ما هو مذكور صراحة في النص. لا تخترع.

الوثيقة:
${String(text).slice(0, 12000)}`;
      try {
        let v;
        if (typeof this.sample.json === 'function') v = await this.sample.json(prompt, { modelTier: 'default' });
        else { const r = await this.sample(prompt, { modelTier: 'default' }); v = JSON.parse((r.text.match(/\{[\s\S]*\}/) || ['{}'])[0]); }
        return v && typeof v === 'object' ? v : null;
      } catch (e) { throw this._err(e); }
    }
  }

  class FailingProvider {
    constructor(inner) { this.inner = inner; this.name = inner.name; this.label = inner.label + ' (فشل محاكى)'; this.real = inner.real; }
    async generate() { await new Promise((r) => setTimeout(r, 700)); throw new ProviderError('انتهت مهلة الاتصال بمزوّد الذكاء الاصطناعي (فشل محاكى لاختبار حالات الخطأ).', 'timeout'); }
    async analyze() { await new Promise((r) => setTimeout(r, 500)); throw new ProviderError('انتهت مهلة الاتصال بمزوّد الذكاء الاصطناعي (فشل محاكى).', 'timeout'); }
  }

  const AIProviderFactory = {
    _sample: null, _probed: false,
    async probe() {
      if (this._probed) return !!this._sample;
      this._probed = true;
      try {
        if (window.claude && typeof window.claude.use === 'function') {
          this._sample = await Promise.race([window.claude.use('sample'), new Promise((r) => setTimeout(() => r(null), 10000))]);
        }
      } catch (e) { this._sample = null; }
      return !!this._sample;
    },
    liveAvailable() { return !!this._sample; },
    get() {
      const s = Z.Admin.settings();
      let p;
      if (s.provider === 'mock') p = new MockAIProvider();
      else if (s.provider === 'live') p = this._sample ? new LiveAIProvider(this._sample) : null;
      else p = this._sample ? new LiveAIProvider(this._sample) : new MockAIProvider();
      if (!p) { p = new MockAIProvider(); p.forcedFallback = true; }
      return s.simulateFailure ? new FailingProvider(p) : p;
    },
    describe() {
      const p = this.get();
      return { name: p.name, label: p.label, real: p.real, fallback: !!p.forcedFallback, failing: p instanceof FailingProvider };
    }
  };
  Z.AIProviderFactory = AIProviderFactory;
  Z.MockAIProvider = MockAIProvider;

  /* ======================= compliance engine ======================= */
  const Compliance = {
    matchRule(text, rule) {
      const out = [];
      const nt = norm(text);
      (rule.patterns || []).forEach((p) => {
        if (p.startsWith('re:')) {
          try { const re = new RegExp(p.slice(3), 'gu'); let m; while ((m = re.exec(text)) && out.length < 6) { out.push(m[0]); if (m.index === re.lastIndex) re.lastIndex++; } } catch (e) {}
        } else if (nt.includes(norm(p))) out.push(p);
      });
      return Array.from(new Set(out));
    },
    check(text, orgId) {
      const rules = Z.Repo.list('compliance_rules', orgId).filter((r) => r.active);
      const hits = [];
      rules.forEach((r) => { const m = this.matchRule(text, r); if (m.length) hits.push({ rule: r, matches: m }); });
      const order = { high: 3, medium: 2, low: 1 };
      hits.sort((a, b) => order[b.rule.risk] - order[a.rule.risk]);
      return { hits, level: hits.length ? hits[0].rule.risk : 'none', needsHuman: hits.some((h) => h.rule.requires_human_review), checkedRules: rules.length };
    },
    staleness(rule) {
      const days = (Date.now() - new Date(rule.last_updated).getTime()) / 86400000;
      return { days: Math.round(days), stale: days > 365 || rule.source_incomplete };
    }
  };
  Z.Compliance = Compliance;

  /* ======================= authenticity lab (experimental, rule-based, explainable) ======================= */
  const CLICHES = ['في ظل', 'لا يخفى على أحد', 'في عالمنا المتسارع', 'غني عن التعريف', 'بكل فخر واعتزاز', 'يسرنا ويسعدنا', 'نقلة نوعية غير مسبوقة', 'على أكمل وجه', 'منذ فجر التاريخ'];
  const SUPER = ['الأول من نوعه', 'الأفضل', 'الوحيد', 'الأكبر', 'الأضخم', 'غير مسبوق', 'لا مثيل', 'الرائد الأول'];
  const COLLOQ = ['يا جماعة', 'وايد', 'مره حلو', 'حيل', 'زين', 'كذا', 'عشان', 'ايش'];
  const Authenticity = {
    corpusNumbers(orgId) {
      const all = Retrieval.corpus(orgId).map((c) => c.text).join(' ');
      const nums = new Set((all.match(/\d[\d,٬.]*/g) || []).map((x) => x.replace(/[,٬]/g, '').replace(/\.$/, '')));
      return { nums, normAll: norm(all) };
    },
    evaluate(text, ctx) {
      const orgId = ctx.orgId;
      const id = ctx.identity, dna = ctx.dna, req = ctx.req || {};
      const sources = ctx.sources || [];
      const body = String(text || '');
      const nb = norm(body);
      const words = body.split(/\s+/).filter(Boolean);
      const ss = sentences(body).filter((s) => !/^\[?م\d+\]?$/.test(s));
      const comps = [];
      const warn = [];

      // 1 identity
      const idTerms = id ? [...id.values.map((v) => v.name), ...tokens(id.mission).slice(0, 12)] : [];
      const valHits = id ? id.values.filter((v) => nb.includes(norm(v.name))).map((v) => v.name) : [];
      const missionTk = id ? new Set(tokens(id.mission)) : new Set();
      const missionHits = tokens(body).filter((t) => missionTk.has(t));
      const sId = id ? Z.clamp(45 + valHits.length * 14 + Math.min(25, new Set(missionHits).size * 5), 0, 100) : 30;
      comps.push({ key: 'identity', label: 'الاتساق مع الهوية', score: sId, explain: id ? `ظهرت ${valHits.length ? 'القيم: ' + valHits.join('، ') : 'أي قيمة معلنة: لا'}، و${new Set(missionHits).size} مفهوماً من الرسالة المعتمدة.` : 'لا توجد هوية معتمدة للمقارنة.' });
      void idTerms;

      // 2 DNA
      let sD = 100; const dEx = [];
      const avgLen = ss.length ? Math.round(words.length / ss.length) : 0;
      const target = dna ? dna.sentence_target : 18;
      const dev = Math.abs(avgLen - target);
      if (dev > 4) { sD -= Math.min(25, (dev - 4) * 2); dEx.push(`متوسط الجملة ${avgLen} كلمة مقابل ${target} مستهدفة`); } else dEx.push(`متوسط الجملة ${avgLen} كلمة (قريب من المستهدف ${target})`);
      const avoidHits = dna ? dna.avoid_terms.filter((a) => nb.includes(norm(a.term))) : [];
      avoidHits.forEach((a) => { sD -= 15; });
      if (avoidHits.length) dEx.push('مفردات يُتجنَّب استخدامها: ' + avoidHits.map((a) => `«${a.term}» (البديل: ${a.alt})`).join('، '));
      const prefHits = dna ? dna.preferred_terms.filter((p) => nb.includes(norm(p))) : [];
      if (dna) { if (prefHits.length) { sD = Math.min(100, sD + Math.min(8, prefHits.length * 2)); dEx.push('مفردات مفضلة مستخدمة: ' + prefHits.join('، ')); } else { sD -= 10; dEx.push('لم تُستخدم أي مفردة مفضلة'); } }
      const colloq = COLLOQ.filter((c) => nb.includes(norm(c)));
      if (colloq.length && Number(req.formality || 70) >= 60) { sD -= colloq.length * 8; dEx.push('عبارات عامية لا تناسب مستوى الرسمية: ' + colloq.join('، ')); }
      comps.push({ key: 'dna', label: 'مطابقة البصمة الاتصالية', score: Z.clamp(Math.round(sD), 0, 100), explain: dna ? dEx.join('؛ ') + '.' : 'لا توجد بصمة اتصالية معتمدة.' });

      // 3 historical accuracy — numbers, years, superlatives must exist in approved sources
      const { nums, normAll } = this.corpusNumbers(orgId);
      const claims = [];
      ss.forEach((s) => {
        const ns = (s.replace(/\[م\d+\]/g, '').match(/\d[\d,٬.]*%?/g) || []).map((x) => x.replace(/[,٬]/g, '').replace(/[.%]+$/, '')).filter((x) => (x.length >= 2 || /%/.test(x)) && !/^(05|9665|\+?966)\d{7,}$/.test(x) && x.length < 9);
        ns.forEach((n) => claims.push({ text: s, value: n, kind: /^(19|20)\d{2}$/.test(n) ? 'تاريخ' : 'رقم', supported: nums.has(n) }));
        SUPER.forEach((w) => { if (norm(s).includes(norm(w))) claims.push({ text: s, value: w, kind: 'ادعاء تفضيلي', supported: normAll.includes(norm(w)) }); });
      });
      const uniq = []; const seen = new Set(); claims.forEach((c) => { const k = c.kind + c.value; if (!seen.has(k)) { seen.add(k); uniq.push(c); } });
      const unsupported = uniq.filter((c) => !c.supported);
      const sH = uniq.length ? Math.round(100 * (uniq.length - unsupported.length) / uniq.length) : 88;
      comps.push({ key: 'history', label: 'الدقة التاريخية', score: sH, explain: uniq.length ? `${uniq.length - unsupported.length} من ${uniq.length} ادعاءات (أرقام/تواريخ/تفضيل) موجودة في المصادر المعتمدة.` : 'لا توجد أرقام أو تواريخ أو ادعاءات تفضيلية تحتاج تحققاً.' });

      // 4 contextual suitability
      let sC = 100; const cEx = [];
      const L = LENGTHS[req.length] || LENGTHS.medium;
      if (words.length < L.words[0] * 0.7) { sC -= 20; cEx.push(`أقصر من الطول المطلوب (${words.length} كلمة)`); }
      else if (words.length > L.words[1] * 1.3) { sC -= 20; cEx.push(`أطول من الطول المطلوب (${words.length} كلمة)`); }
      else cEx.push(`الطول مناسب (${words.length} كلمة)`);
      if (req.channel === 'منصة X' && body.length > 280) { sC -= 25; cEx.push(`يتجاوز 280 حرفاً لمنصة X (${body.length})`); }
      if (req.audience) { const at = tokens(req.audience); if (at.some((t) => tokens(body).includes(t))) cEx.push('يخاطب الجمهور المحدد صراحة'); else { sC -= 8; cEx.push('لا يذكر الجمهور المستهدف صراحة'); } }
      comps.push({ key: 'context', label: 'الملاءمة السياقية', score: Z.clamp(sC, 0, 100), explain: cEx.join('؛ ') + '.' });

      // 5 stylistic originality
      let sO = 100; const oEx = [];
      const cl = CLICHES.filter((c) => nb.includes(norm(c)));
      if (cl.length) { sO -= cl.length * 9; oEx.push('عبارات مستهلكة: ' + cl.join('، ')); }
      const grams = (t) => { const w = tokens(t); const g = new Set(); for (let i = 0; i + 4 < w.length; i++) g.add(w.slice(i, i + 5).join(' ')); return g; };
      const gB = grams(body);
      let maxOv = 0, ovTitle = '';
      Z.Repo.list('knowledge_items', orgId).filter((k) => /^sample/.test(k.kind)).forEach((k) => { const g = grams(k.text); if (!g.size || !gB.size) return; let inter = 0; g.forEach((x) => gB.has(x) && inter++); const ov = inter / Math.min(g.size, gB.size); if (ov > maxOv) { maxOv = ov; ovTitle = k.title; } });
      if (maxOv > 0.3) { sO -= Math.round(maxOv * 50); oEx.push(`تشابه مرتفع (${Math.round(maxOv * 100)}%) مع «${ovTitle}»`); }
      const ws = tokens(body); const ratio = ws.length ? new Set(ws).size / ws.length : 1;
      if (ratio < 0.45 && ws.length > 40) { sO -= 12; oEx.push('تكرار ملحوظ في المفردات'); }
      if (!oEx.length) oEx.push('لا عبارات مستهلكة ولا تشابه مرتفع مع نماذج سابقة');
      comps.push({ key: 'originality', label: 'الأصالة الأسلوبية', score: Z.clamp(sO, 0, 100), explain: oEx.join('؛ ') + '.' });

      // 6 evidence traceability
      const refs = new Set(sources.map((s) => s.ref));
      const cited = (body.match(/\[م\d+\]/g) || []).map((x) => x.slice(1, -1));
      const badRefs = Array.from(new Set(cited.filter((r) => !refs.has(r))));
      const claimSent = ss.filter((s) => /\d/.test(s.replace(/\[م\d+\]/g, '')) || SUPER.some((w) => norm(s).includes(norm(w))));
      const claimCited = claimSent.filter((s) => /\[م\d+\]/.test(s));
      let sT = claimSent.length ? Math.round(100 * claimCited.length / claimSent.length) : (cited.length ? 85 : 70);
      if (badRefs.length) { sT -= 25; warn.push({ level: 'bad', text: `إحالات غير موجودة في المصادر: ${badRefs.join('، ')}` }); }
      comps.push({ key: 'trace', label: 'قابلية تتبع الأدلة', score: Z.clamp(sT, 0, 100), explain: claimSent.length ? `${claimCited.length} من ${claimSent.length} جمل تتضمن ادعاءً مرفقة بإحالة مصدر.` : `لا جمل ادعائية؛ عدد الإحالات ${cited.length}.` });

      const W = { identity: 0.2, dna: 0.2, history: 0.2, context: 0.15, originality: 0.1, trace: 0.15 };
      const overall = Math.round(comps.reduce((s, c) => s + c.score * W[c.key], 0));
      if (unsupported.length) warn.unshift({ level: 'bad', critical: true, text: `يحتوي المحتوى على ${unsupported.length} ادعاء جوهري لا يوجد له مصدر معتمد: ` + unsupported.slice(0, 4).map((c) => `«${c.value}»`).join('، ') + '. لا يُنشر قبل التحقق، مهما كانت الدرجة الإجمالية.' });
      if (avoidHits.length) warn.push({ level: 'warn', text: 'استُخدمت مفردات يوصي دليل الهوية بتجنبها.' });
      return { overall, components: comps, claims: uniq, unsupported, warnings: warn, at: Z.now() };
    }
  };
  Z.Authenticity = Authenticity;

  /* ======================= pipeline ======================= */
  const Engine = {
    STEPS: [['understand', 'فهم'], ['retrieve', 'استرجاع'], ['reason', 'تحليل'], ['generate', 'توليد'], ['verify', 'تحقق']],
    async run(req, hooks = {}) {
      const orgId = Z.Session.orgId;
      const step = async (k, fn) => { hooks.step && hooks.step(k, 'run'); try { const v = await fn(); hooks.step && hooks.step(k, 'done'); return v; } catch (e) { hooks.step && hooks.step(k, 'err'); throw e; } };
      const org = Z.Repo.org(orgId);
      const identity = Ctx.identity(orgId).approved;
      const dna = Ctx.dna(orgId).approved;
      const rules = Z.Repo.list('compliance_rules', orgId);
      const understood = await step('understand', async () => {
        await new Promise((r) => setTimeout(r, 200));
        const t = TYPES[req.type];
        return { typeLabel: t.label, register: t.register, keywords: Array.from(new Set(tokens(req.goal + ' ' + (req.instructions || '')))).slice(0, 10) };
      });
      const sources = await step('retrieve', async () => {
        await new Promise((r) => setTimeout(r, 250));
        const q = `${req.goal} ${req.instructions || ''} ${req.audience || ''} ${understood.typeLabel}`;
        let found = Retrieval.search(orgId, q, 6, { exclude: ['knowledge-sample'] }).filter((c) => !c.sample);
        const idChunk = Retrieval.corpus(orgId).find((c) => c.kind === 'identity');
        if (idChunk && !found.some((f) => f.kind === 'identity')) found = [idChunk, ...found].slice(0, 6);
        return found.map((c, i) => ({ ref: 'م' + (i + 1), kind: c.kind, id: c.refId, title: c.title, text: c.text, score: c.score || 0 }));
      });
      const plan = await step('reason', async () => {
        await new Promise((r) => setTimeout(r, 200));
        const reg = dna && dna.registers ? dna.registers[understood.register] : null;
        return [
          `السجل الاتصالي: ${reg ? reg.label + ' — ' + reg.guidance : 'افتراضي'}`,
          `القيم الحاضرة: ${identity ? identity.values.slice(0, 3).map((v) => v.name).join('، ') : 'لا هوية معتمدة'}`,
          `مصادر معتمدة مسترجعة: ${sources.length}`,
          `مفردات يُتجنَّب استخدامها: ${dna ? dna.avoid_terms.length : 0}`,
          `قواعد امتثال فعّالة: ${rules.filter((r) => r.active).length}`
        ];
      });
      const ctx = { orgId, req, org, identity, dna, sources, rules };
      const provider = AIProviderFactory.get();
      const gen = await step('generate', () => provider.generate(ctx, hooks.onText));
      const verification = await step('verify', async () => {
        await new Promise((r) => setTimeout(r, 200));
        return { score: Authenticity.evaluate(gen.text, ctx), compliance: Compliance.check(gen.text, orgId) };
      });
      return { text: gen.text, provider: gen.provider, providerLabel: provider.label, note: gen.note, sources, plan, understood, ...verification, ctx };
    },
    verify(text, req, sources) {
      const orgId = Z.Session.orgId;
      const ctx = { orgId, req, identity: Ctx.identity(orgId).approved, dna: Ctx.dna(orgId).approved, sources: sources || [] };
      return { score: Authenticity.evaluate(text, ctx), compliance: Compliance.check(text, orgId) };
    }
  };
  Z.Engine = Engine;

  /* ======================= document extraction & demo analysis ======================= */
  const loadScript = (src) => new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('تعذّر تحميل مكتبة الاستخراج')); document.head.appendChild(s); });
  const CDN = { jszip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', pdfw: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js' };
  const xmlText = (xml, tag) => { const out = []; const re = new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`, 'g'); let m; while ((m = re.exec(xml))) out.push(m[1]); return out; };
  const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const Docs = {
    EXT: ['pdf', 'docx', 'pptx', 'xlsx', 'txt'],
    ext(name) { return (String(name).split('.').pop() || '').toLowerCase(); },
    async extract(file) {
      const ext = this.ext(file.name);
      try {
        if (ext === 'txt' || ext === 'md' || ext === 'csv') return { text: await file.text(), method: 'real' };
        if (['docx', 'pptx', 'xlsx'].includes(ext)) {
          await loadScript(CDN.jszip);
          const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
          let parts = [];
          if (ext === 'docx') { const x = await zip.file('word/document.xml').async('string'); parts = x.split(/<\/w:p>/).map((p) => xmlText(p, 'w:t').join('')).filter(Boolean); }
          if (ext === 'pptx') { const names = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0])); for (const n of names) { const x = await zip.file(n).async('string'); parts.push(x.split(/<\/a:p>/).map((p) => xmlText(p, 'a:t').join('')).filter(Boolean).join('\n')); } }
          if (ext === 'xlsx') { const f = zip.file('xl/sharedStrings.xml'); if (f) parts = xmlText(await f.async('string'), 't'); }
          return { text: decode(parts.join('\n')), method: 'real' };
        }
        if (ext === 'pdf') {
          await loadScript(CDN.pdfw); await loadScript(CDN.pdf);
          const lib = window.pdfjsLib; lib.GlobalWorkerOptions.workerSrc = CDN.pdfw;
          const pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
          const out = [];
          for (let i = 1; i <= Math.min(pdf.numPages, 40); i++) { const pg = await pdf.getPage(i); const tc = await pg.getTextContent(); out.push(tc.items.map((it) => it.str).join(' ')); }
          return { text: out.join('\n'), method: 'real' };
        }
        return { text: '', method: 'unsupported' };
      } catch (e) { console.warn(e); return { text: '', method: 'failed', error: e.message }; }
    },
    VALUE_LEX: ['الشفافية', 'الابتكار', 'الإتقان', 'الشراكة', 'المسؤولية', 'الجودة', 'التميز', 'النزاهة', 'الاستدامة', 'المبادرة', 'الأثر', 'الريادة', 'التمكين', 'الاحترافية', 'العدالة', 'الأمانة', 'التعاون', 'السلامة', 'الالتزام', 'المرونة'],
    analyze(text) {
      const t = String(text || '');
      const ss = sentences(t);
      const words = t.split(/\s+/).filter(Boolean);
      const events = [];
      ss.forEach((s) => { const m = s.match(/\b(19[5-9]\d|20[0-4]\d)\b/); if (m && !/بيانات تجريبية|وثيقة نموذجية/.test(s)) events.push({ year: Number(m[1]), title: s.replace(/^[\d.\-–\s]+/, '').slice(0, 90), description: s }); });
      const line = (label) => { const m = t.match(new RegExp(label + '\\s*[:：]\\s*(.+)')); return m ? m[1].trim() : ''; };
      const valuesLine = line('القيم');
      const values = Array.from(new Set([...(valuesLine ? valuesLine.split(/[،,]/).map((v) => v.trim().replace(/[.]$/, '')).filter(Boolean) : []), ...this.VALUE_LEX.filter((v) => norm(t).includes(norm(v)))])).slice(0, 8);
      const goals = (t.match(/^\s*\d+[.)-]\s*(.+)$/gm) || []).map((g) => g.replace(/^\s*\d+[.)-]\s*/, '').trim()).slice(0, 6);
      const freq = {};
      words.map((w) => w.replace(/[^\p{L}]/gu, '')).filter((w) => w.length >= 4 && !Z.text.STOP.has(norm(w))).forEach((w) => (freq[w] = (freq[w] || 0) + 1));
      const terms = Object.entries(freq).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([w, c]) => ({ term: w, count: c }));
      const formalM = ['تلتزم', 'يتولى', 'المادة', 'بناءً على', 'اعتمد', 'قرر', 'تهدف', 'وفق'].filter((w) => t.includes(w)).length;
      const warmM = ['يسعدنا', 'شاركونا', 'تابعونا', 'نشكر', 'هل', 'أنت', 'معاً'].filter((w) => t.includes(w)).length;
      const avg = ss.length ? Math.round(words.length / ss.length) : 0;
      return { mode: 'demo', words: words.length, sentences: ss.length, avgSentence: avg, events: events.slice(0, 8), vision: line('الرؤية'), mission: line('الرسالة'), values, goals, terms, formality: Z.clamp(55 + formalM * 7 - warmM * 5, 20, 95), warmth: Z.clamp(40 + warmM * 9, 10, 95), usesWe: /(^|\s)ن(حن|عمل|ؤمن|سعى|قدم)/.test(t) };
    }
  };
  Z.Docs = Docs;
})(window.Z);
