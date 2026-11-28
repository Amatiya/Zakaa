/* ZAKAA — Demo Data. All organizations, people, documents and figures below are fictional. */
(function (Z) {
  'use strict';
  const D = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 9, 0)).toISOString();

  const USERS = [
    { id: 'usr_noura', name: 'سارة الخريجي', email: 'sara.k@afaq.demo', title: 'مديرة الاتصال المؤسسي — أفق' },
    { id: 'usr_fahad', name: 'فهد القحطاني', email: 'fahad@afaq.demo', title: 'أخصائي محتوى — أفق' },
    { id: 'usr_reem', name: 'سارة المعثم', email: 'sara.m@afaq.demo', title: 'مراجِعة جودة المحتوى — أفق' },
    { id: 'usr_salman', name: 'سلمان الدوسري', email: 'salman@sadeem.demo', title: 'المدير التنفيذي — جمعية سديم' }
  ];
  const MEMBERSHIPS = [
    { id: 'mem_1', user_id: 'usr_noura', organization_id: 'org_afaq', role: 'owner' },
    { id: 'mem_2', user_id: 'usr_fahad', organization_id: 'org_afaq', role: 'editor' },
    { id: 'mem_3', user_id: 'usr_reem', organization_id: 'org_afaq', role: 'viewer' },
    { id: 'mem_4', user_id: 'usr_salman', organization_id: 'org_sadeem', role: 'owner' }
  ];

  /* ---------- Afaq documents (texts) ---------- */
  const T = {
    doc_charter: `النظام الأساسي لمؤسسة أفق للتنمية والابتكار (بيانات تجريبية)
تأسست مؤسسة أفق للتنمية والابتكار في مدينة الرياض عام 2012 بمبادرة من مجموعة من المختصين في التنمية المجتمعية وريادة الأعمال، بوصفها مؤسسة غير ربحية تعنى بتمكين الأفراد والمجتمعات المحلية.
المادة الثانية: تهدف المؤسسة إلى تحويل الأفكار المجتمعية إلى مبادرات تنموية مستدامة، وبناء قدرات الشباب في الابتكار الاجتماعي، وتعزيز الشراكة بين القطاعات.
المادة الثالثة: تلتزم المؤسسة بالشفافية في الإفصاح عن برامجها ومواردها، وبقياس أثر برامجها وفق مؤشرات معلنة.
المادة الرابعة: يتولى مجلس الأمناء رسم السياسات العامة واعتماد الخطط الاستراتيجية والتقارير السنوية.`,
    doc_strategy: `الخطة الاستراتيجية 2023–2027 «أثر مستدام» (بيانات تجريبية)
اعتمد مجلس الأمناء الخطة الاستراتيجية الثانية للمؤسسة في عام 2023 تحت شعار «أثر مستدام».
الرؤية: مجتمعٌ مبادِر يصنع حلوله بنفسه.
الرسالة: نمكّن الأفراد والمجتمعات من تحويل أفكارهم إلى مبادرات تنموية مستدامة، عبر برامج نوعية وشراكات فاعلة وقياس دقيق للأثر.
القيم: المبادرة، الشراكة، الأثر، الشفافية، الإتقان.
الأهداف الاستراتيجية:
1. الوصول إلى 50,000 مستفيد تراكمياً بحلول عام 2027.
2. احتضان 300 مبادرة مجتمعية.
3. رفع نسبة البرامج المقاسة الأثر إلى 80%.
4. بناء شراكات فاعلة مع 20 جهة من القطاعين العام والخاص.
منهجية العمل: نعتمد منهجية «من الفكرة إلى الأثر» التي تمر بأربع مراحل: الاكتشاف، والتصميم، والتجريب، والتوسع.`,
    doc_annual: `التقرير السنوي 2024 (بيانات تجريبية)
بلغ عدد المستفيدين من برامج المؤسسة 25,000 مستفيد تراكمياً منذ التأسيس، منهم 6,400 مستفيد خلال عام 2024.
احتضن «مختبر أفق للابتكار المجتمعي» 46 مبادرة جديدة خلال العام، وانتقلت 11 مبادرة منها إلى مرحلة التوسع.
بلغت نسبة البرامج المقاسة الأثر 62% مقارنة بـ 48% في عام 2023.
أطلقت المؤسسة منصة «أفق تطوع» عام 2021، وبلغ عدد المتطوعين المسجلين فيها 3,900 متطوع بنهاية 2024.
نعمل مع شركائنا على توسيع برنامج «رواد أفق» ليشمل مدناً جديدة خلال عام 2025.`,
    doc_voice: `دليل الهوية الاتصالية — الإصدار الثاني (بيانات تجريبية)
نتحدث بصوت رصين قريب من المجتمع، نبني رسائلنا على الدليل ونتجنب المبالغة.
نخاطب جمهورنا بصيغة الجمع «نحن»، ونتوجه إلى المستفيد مباشرة بـ«أنت» في المحتوى التوعوي.
نفضّل المفردات: المستفيدون، الأثر، المبادرة، الشراكة، التمكين، الاستدامة، المجتمع المحلي.
نتجنب: «الفقراء» ونستخدم «الفئات الأولى بالرعاية»، ونتجنب «الأفضل على الإطلاق» و«الأول من نوعه» ما لم يوجد دليل موثق، ونستخدم «دون رسوم» بدلاً من «مجاني 100%».
الخطاب الإعلامي: جمل قصيرة، يبدأ بالإنجاز ثم السياق ثم الدعوة إلى المشاركة.
الخطاب الإداري: رسمي، يشير إلى القرارات ومرجعياتها، ويستخدم الترقيم.
الخطاب التوعوي: مباشر ودافئ، يطرح سؤالاً ثم يقدم خطوات عملية.`,
    doc_privacy: `سياسة الخصوصية وحماية البيانات الشخصية لمؤسسة أفق (بيانات تجريبية)
تلتزم المؤسسة بأحكام نظام حماية البيانات الشخصية ولوائحه التنفيذية.
لا تُنشر أسماء المستفيدين أو صورهم أو بيانات تواصلهم إلا بموافقة صريحة موثقة.
لا تُنشر أي بيانات صحية أو اجتماعية حساسة عن المستفيدين في المحتوى الإعلامي.
تُراجع إدارة الاتصال المؤسسي أي محتوى يتضمن قصص مستفيدين قبل نشره.`,
    doc_minutes: `محضر اجتماع مجلس الأمناء — الربع الأول 2026 (بيانات تجريبية — بانتظار الاعتماد)
ناقش المجلس تقرير الأداء للربع الأول، واطّلع على تقدم مؤشرات الخطة الاستراتيجية.
قرر المجلس الموافقة المبدئية على افتتاح فرع للمؤسسة في المنطقة الشرقية خلال عام 2026، على أن تُعرض دراسة الجدوى في الاجتماع القادم.
أوصى المجلس بإطلاق الدورة الثانية من جائزة أفق للمبادرات المجتمعية.`
  };

  const AFAQ = () => ({
    organization: {
      id: 'org_afaq', name: 'مؤسسة أفق للتنمية والابتكار', name_en: 'Afaq Foundation for Development & Innovation',
      sector: 'القطاع غير الربحي', type: 'مؤسسة أهلية', founded: 2012, city: 'الرياض', website: 'afaq.demo',
      description: 'مؤسسة غير ربحية تمكّن الأفراد والمجتمعات المحلية من تحويل أفكارهم إلى مبادرات تنموية مستدامة.',
      is_demo: true, created_at: D(2025, 1, 12)
    },
    documents: [
      { id: 'doc_charter', title: 'النظام الأساسي لمؤسسة أفق', category: 'الحوكمة', ext: 'pdf', size: 184000, source: 'الأمانة العامة', doc_date: '2012-03-10', version: '1.0', status: 'approved', extraction: 'demo', linked_identity: true, created_at: D(2025, 1, 14), uploaded_by: 'usr_noura' },
      { id: 'doc_strategy', title: 'الخطة الاستراتيجية 2023–2027 «أثر مستدام»', category: 'الاستراتيجية', ext: 'pptx', size: 2310000, source: 'إدارة التخطيط الاستراتيجي', doc_date: '2023-02-20', version: '2.0', status: 'approved', extraction: 'demo', linked_identity: true, created_at: D(2025, 1, 14), uploaded_by: 'usr_noura' },
      { id: 'doc_annual', title: 'التقرير السنوي 2024', category: 'التقارير', ext: 'pdf', size: 3920000, source: 'إدارة الأداء', doc_date: '2025-03-30', version: '1.0', status: 'approved', extraction: 'demo', linked_identity: false, created_at: D(2025, 4, 2), uploaded_by: 'usr_fahad' },
      { id: 'doc_voice', title: 'دليل الهوية الاتصالية — الإصدار الثاني', category: 'الاتصال', ext: 'docx', size: 640000, source: 'إدارة الاتصال المؤسسي', doc_date: '2025-01-05', version: '2.0', status: 'approved', extraction: 'demo', linked_identity: true, created_at: D(2025, 1, 15), uploaded_by: 'usr_noura' },
      { id: 'doc_privacy', title: 'سياسة الخصوصية وحماية البيانات', category: 'السياسات', ext: 'pdf', size: 210000, source: 'الشؤون القانونية', doc_date: '2024-09-01', version: '1.2', status: 'approved', extraction: 'demo', linked_identity: false, created_at: D(2025, 1, 16), uploaded_by: 'usr_noura' },
      { id: 'doc_minutes', title: 'محضر اجتماع مجلس الأمناء — الربع الأول 2026', category: 'الحوكمة', ext: 'docx', size: 98000, source: 'أمانة المجلس', doc_date: '2026-04-12', version: '1.0', status: 'pending', extraction: 'demo', linked_identity: false, created_at: D(2026, 4, 20), uploaded_by: 'usr_fahad' }
    ],
    knowledge_items: [
      { id: 'ki_post1', kind: 'sample_post', title: 'منشور: تخريج الدفعة العاشرة من رواد أفق', status: 'approved', text: 'بكل فخر، نحتفي اليوم بتخريج الدفعة العاشرة من برنامج «رواد أفق». 38 مبادِراً ومبادِرة صمموا حلولاً لتحديات مجتمعاتهم المحلية. نشكر شركاءنا على ثقتهم، ونتطلع إلى أثر يتجاوز القاعات. #رواد_أفق', created_at: D(2025, 6, 2) },
      { id: 'ki_post2', kind: 'sample_post', title: 'منشور: فتح التسجيل في مختبر أفق', status: 'approved', text: 'هل لديك فكرة تخدم مجتمعك؟ يفتح مختبر أفق للابتكار المجتمعي باب التسجيل في دورته الجديدة. نرافقك من الفكرة إلى الأثر عبر أربع مراحل: الاكتشاف، والتصميم، والتجريب، والتوسع. التسجيل دون رسوم.', created_at: D(2025, 9, 14) },
      { id: 'ki_post3', kind: 'sample_post', title: 'منشور: يوم التطوع', status: 'approved', text: 'في يوم التطوع، نشكر 3,900 متطوع ومتطوعة على منصة أفق تطوع. كل ساعة تمنحونها تصنع فرقاً في مجتمعكم. شاركونا قصصكم بعد موافقة أصحابها.', created_at: D(2025, 12, 5) },
      { id: 'ki_press1', kind: 'sample_press', title: 'بيان صحفي: إطلاق جائزة أفق للمبادرات المجتمعية', status: 'approved', text: 'الرياض — أعلنت مؤسسة أفق للتنمية والابتكار اليوم إطلاق الدورة الأولى من «جائزة أفق للمبادرات المجتمعية»، بهدف تحفيز المبادرات التي تقدم حلولاً مستدامة لتحديات المجتمع المحلي. وتأتي الجائزة امتداداً لمنهجية المؤسسة «من الفكرة إلى الأثر»، وضمن مستهدفات خطتها الاستراتيجية «أثر مستدام». ويمكن للمهتمين الاطلاع على الشروط عبر الموقع الرسمي للمؤسسة.', created_at: D(2025, 2, 10) },
      { id: 'ki_press2', kind: 'sample_press', title: 'بيان صحفي: نتائج التقرير السنوي 2024', status: 'approved', text: 'الرياض — أصدرت مؤسسة أفق للتنمية والابتكار تقريرها السنوي لعام 2024، الذي أظهر ارتفاع نسبة البرامج المقاسة الأثر إلى 62%. وأكدت المؤسسة أن قياس الأثر ركيزة أساسية في خطتها الاستراتيجية، وأنها ماضية مع شركائها في توسيع برامجها.', created_at: D(2025, 4, 6) },
      { id: 'ki_fact1', kind: 'fact', title: 'منهجية «من الفكرة إلى الأثر»', status: 'approved', text: 'منهجية عمل المؤسسة في احتضان المبادرات، وتمر بأربع مراحل: الاكتشاف، والتصميم، والتجريب، والتوسع.', source_doc_id: 'doc_strategy', created_at: D(2025, 1, 20) }
    ],
    historical_events: [
      { id: 'ev_2012', year: 2012, title: 'تأسيس المؤسسة', category: 'تأسيس', description: 'تأسست مؤسسة أفق للتنمية والابتكار في الرياض بمبادرة من مختصين في التنمية المجتمعية وريادة الأعمال.', source_doc_id: 'doc_charter', status: 'approved' },
      { id: 'ev_2014', year: 2014, title: 'إطلاق برنامج «رواد أفق»', category: 'برامج', description: 'برنامج لتمكين الشباب في ريادة الأعمال الاجتماعية، بدأ بدفعة أولى من 40 مشاركاً.', source_doc_id: 'doc_annual', status: 'approved' },
      { id: 'ev_2016', year: 2016, title: 'افتتاح «مختبر أفق للابتكار المجتمعي»', category: 'مبادرات', description: 'حاضنة للمبادرات المجتمعية تعمل وفق منهجية «من الفكرة إلى الأثر».', source_doc_id: 'doc_strategy', status: 'approved' },
      { id: 'ev_2018', year: 2018, title: 'اعتماد الخطة الاستراتيجية الأولى 2018–2022', category: 'تحول استراتيجي', description: 'أول خطة استراتيجية متكاملة للمؤسسة، ركزت على بناء البرامج وتوسيع الشراكات.', source_doc_id: 'doc_strategy', status: 'approved' },
      { id: 'ev_2020', year: 2020, title: 'التحول الرقمي للبرامج', category: 'تحول استراتيجي', description: 'نُقلت 12 برنامجاً إلى التنفيذ عن بُعد، واستفاد منها 3,200 مستفيد خلال العام.', source_doc_id: null, status: 'approved' },
      { id: 'ev_2021', year: 2021, title: 'إطلاق منصة «أفق تطوع»', category: 'مبادرات', description: 'منصة رقمية لتنظيم العمل التطوعي، بلغ عدد المسجلين فيها 3,900 متطوع بنهاية 2024.', source_doc_id: 'doc_annual', status: 'approved' },
      { id: 'ev_2023', year: 2023, title: 'اعتماد الخطة الاستراتيجية «أثر مستدام» 2023–2027', category: 'تحول استراتيجي', description: 'الخطة الثانية للمؤسسة، تستهدف 50,000 مستفيد و300 مبادرة مجتمعية بحلول 2027.', source_doc_id: 'doc_strategy', status: 'approved' },
      { id: 'ev_2024', year: 2024, title: 'بلوغ 25,000 مستفيد تراكمياً', category: 'إنجازات', description: 'وصل عدد المستفيدين التراكمي إلى 25,000 مستفيد، وارتفعت نسبة البرامج المقاسة الأثر إلى 62%.', source_doc_id: 'doc_annual', status: 'approved' },
      { id: 'ev_2025', year: 2025, title: 'إطلاق «جائزة أفق للمبادرات المجتمعية»', category: 'مبادرات', description: 'الدورة الأولى من الجائزة لتحفيز المبادرات المجتمعية المستدامة.', source_doc_id: null, knowledge_id: 'ki_press1', status: 'approved' },
      { id: 'ev_2026c', year: 2026, title: 'موافقة مبدئية على افتتاح فرع في المنطقة الشرقية', category: 'قرارات', description: 'مُستخرج من محضر مجلس الأمناء — يحتاج إلى اعتماد الوثيقة المصدر قبل استخدامه.', source_doc_id: 'doc_minutes', status: 'pending', origin: 'demo_analysis' }
    ],
    identity_profiles: [
      { id: 'idp_v1', version: 1, status: 'archived', vision: 'أن نكون رواد التنمية المجتمعية في المملكة.', mission: 'نقدم برامج تنموية تخدم الشباب والمجتمع.', values: [{ name: 'المبادرة', desc: '' }, { name: 'الشراكة', desc: '' }, { name: 'الإتقان', desc: '' }], personality: ['رسمية', 'طموحة'], goals: ['توسيع البرامج', 'بناء الشراكات'], differentiators: ['برنامج رواد أفق'], note: 'هوية الخطة الأولى', created_by: 'usr_noura', approved_by: 'usr_noura', approved_at: D(2023, 3, 1), created_at: D(2023, 2, 25) },
      { id: 'idp_v2', version: 2, status: 'approved', vision: 'مجتمعٌ مبادِر يصنع حلوله بنفسه.', mission: 'نمكّن الأفراد والمجتمعات من تحويل أفكارهم إلى مبادرات تنموية مستدامة، عبر برامج نوعية وشراكات فاعلة وقياس دقيق للأثر.', values: [{ name: 'المبادرة', desc: 'نبادر إلى الحلول ولا ننتظرها.' }, { name: 'الشراكة', desc: 'نصنع الأثر مع شركائنا لا بمعزل عنهم.' }, { name: 'الأثر', desc: 'نقيس ما نفعل ونُفصح عنه.' }, { name: 'الشفافية', desc: 'نُعلن مواردنا ونتائجنا بوضوح.' }, { name: 'الإتقان', desc: 'نعمل بمعايير مهنية عالية.' }], personality: ['رصينة دون تكلّف', 'قريبة من المجتمع', 'مبنية على الدليل', 'متفائلة بواقعية'], goals: ['الوصول إلى 50,000 مستفيد تراكمياً بحلول 2027', 'احتضان 300 مبادرة مجتمعية', 'رفع نسبة البرامج المقاسة الأثر إلى 80%', 'بناء شراكات فاعلة مع 20 جهة'], differentiators: ['منهجية «من الفكرة إلى الأثر» بأربع مراحل', 'مختبر أفق للابتكار المجتمعي', 'شبكة متطوعين عبر منصة «أفق تطوع»'], note: 'مواءمة الهوية مع الخطة «أثر مستدام»', created_by: 'usr_noura', approved_by: 'usr_noura', approved_at: D(2025, 3, 10), created_at: D(2025, 3, 2) }
    ],
    communication_profiles: [
      { id: 'cp_1', version: 3, status: 'approved', formality: 72, warmth: 60, sentence_target: 18, addressing: 'نخاطب الجمهور بصيغة الجمع «نحن»، ونتوجه إلى المستفيد بـ«أنت» في المحتوى التوعوي.', message_nature: 'رسائل مبنية على الدليل، تبدأ بالإنجاز وتنتهي بدعوة إلى المشاركة، بلا مبالغة.',
        preferred_terms: ['المستفيدون', 'الأثر', 'المبادرة', 'الشراكة', 'التمكين', 'الاستدامة', 'المجتمع المحلي', 'شركاؤنا'],
        avoid_terms: [{ term: 'الفقراء', alt: 'الفئات الأولى بالرعاية' }, { term: 'الأفضل على الإطلاق', alt: 'وصف مدعوم بدليل' }, { term: 'الأول من نوعه', alt: 'اذكر الدليل أو احذف' }, { term: 'مجاني 100%', alt: 'دون رسوم' }, { term: 'ثورة', alt: 'نقلة نوعية' }],
        glossary: [{ term: 'رواد أفق', def: 'برنامج المؤسسة لتمكين الشباب في ريادة الأعمال الاجتماعية (منذ 2014).' }, { term: 'مختبر أفق', def: 'حاضنة المبادرات المجتمعية (منذ 2016).' }, { term: 'أثر مستدام', def: 'اسم الخطة الاستراتيجية 2023–2027.' }],
        registers: { media: { label: 'الخطاب الإعلامي', formality: 65, guidance: 'جمل قصيرة؛ الإنجاز أولاً ثم السياق ثم الدعوة.' }, admin: { label: 'الخطاب الإداري', formality: 90, guidance: 'رسمي، يشير إلى القرار ومرجعيته، ويستخدم الترقيم.' }, awareness: { label: 'الخطاب التوعوي', formality: 50, guidance: 'مباشر ودافئ؛ سؤال ثم خطوات عملية.' } },
        audiences: [{ name: 'الشباب والمبادرون', approach: 'لغة محفزة وعملية، أمثلة من تجارب الدفعات السابقة.' }, { name: 'الشركاء والجهات المانحة', approach: 'أرقام الأثر الموثقة، والعائد المجتمعي، ولغة رسمية.' }, { name: 'المجتمع المحلي', approach: 'لغة دافئة مبسطة، ودعوة إلى المشاركة والتطوع.' }],
        origin: 'demo_analysis', updated_at: D(2025, 3, 12), approved_by: 'usr_noura' }
    ],
    content_requests: [],
    generated_contents: [
      { id: 'gc_1', title: 'منشور: افتتاح التسجيل في رواد أفق 2026', type: 'post', channel: 'منصة X', status: 'approved', provider: 'mock', body: 'يفتح برنامج «رواد أفق» باب التسجيل لدفعته الجديدة. منذ 2014 نرافق الشباب من الفكرة إلى الأثر [م1]. سجّل الآن دون رسوم.', score: { overall: 86 }, created_at: D(2026, 1, 18), created_by: 'usr_fahad', sources: [], versions: [] },
      { id: 'gc_2', title: 'بيان صحفي: الشراكة مع جهة تعليمية', type: 'press', channel: 'وسائل الإعلام', status: 'saved', provider: 'mock', body: '', score: { overall: 79 }, created_at: D(2026, 2, 9), created_by: 'usr_fahad', sources: [], versions: [] },
      { id: 'gc_3', title: 'رسالة داخلية: مستهدفات الربع الثاني', type: 'internal', channel: 'البريد الداخلي', status: 'approved', provider: 'mock', body: '', score: { overall: 91 }, created_at: D(2026, 3, 22), created_by: 'usr_noura', sources: [], versions: [] },
      { id: 'gc_4', title: 'محتوى توعوي: كيف تبدأ مبادرتك؟', type: 'awareness', channel: 'الموقع الإلكتروني', status: 'saved', provider: 'mock', body: '', score: { overall: 74 }, created_at: D(2026, 5, 3), created_by: 'usr_fahad', sources: [], versions: [] },
      { id: 'gc_5', title: 'كلمة افتتاحية: ملتقى الشركاء', type: 'opening', channel: 'فعالية', status: 'saved', provider: 'mock', body: '', score: { overall: 83 }, created_at: D(2026, 7, 14), created_by: 'usr_noura', sources: [], versions: [] },
      { id: 'gc_6', title: 'منشور: نتائج الجائزة', type: 'post', channel: 'لينكدإن', status: 'saved', provider: 'mock', body: '', score: { overall: 68 }, created_at: D(2026, 9, 1), created_by: 'usr_fahad', sources: [], versions: [] }
    ],
    compliance_rules: [],
    audit_logs: [
      { id: 'aud_s1', user_id: 'usr_noura', action: 'approve', entity: 'identity_profiles', entity_id: 'idp_v2', detail: 'اعتماد الهوية — الإصدار 2', at: D(2025, 3, 10) },
      { id: 'aud_s2', user_id: 'usr_fahad', action: 'create', entity: 'documents', entity_id: 'doc_minutes', detail: 'محضر اجتماع مجلس الأمناء — الربع الأول 2026', at: D(2026, 4, 20) },
      { id: 'aud_s3', user_id: 'usr_fahad', action: 'create', entity: 'generated_contents', entity_id: 'gc_6', detail: 'منشور: نتائج الجائزة', at: D(2026, 9, 1) }
    ]
  });

  const SADEEM = () => ({
    organization: { id: 'org_sadeem', name: 'جمعية سديم للعمل التطوعي', name_en: 'Sadeem Volunteering Association', sector: 'القطاع غير الربحي', type: 'جمعية أهلية', founded: 2017, city: 'جدة', website: 'sadeem.demo', description: 'جمعية تنظم الفرص التطوعية الساحلية والبيئية.', is_demo: true, created_at: D(2025, 5, 3) },
    documents: [{ id: 'doc_sadeem1', title: 'خطة سديم التشغيلية 2026', category: 'الاستراتيجية', ext: 'pdf', size: 320000, source: 'الإدارة التنفيذية', doc_date: '2026-01-02', version: '1.0', status: 'approved', extraction: 'demo', created_at: D(2025, 12, 30), uploaded_by: 'usr_salman' }],
    knowledge_items: [],
    historical_events: [
      { id: 'ev_s1', year: 2017, title: 'تأسيس جمعية سديم', category: 'تأسيس', description: 'تأسست الجمعية في جدة لتنظيم العمل التطوعي البيئي.', source_doc_id: 'doc_sadeem1', status: 'approved' },
      { id: 'ev_s2', year: 2022, title: 'حملة «شاطئ نظيف» المرجانية', category: 'مبادرات', description: 'حملة تطوعية لتنظيف الشواطئ شارك فيها 1,200 متطوع.', source_doc_id: 'doc_sadeem1', status: 'approved' }
    ],
    identity_profiles: [{ id: 'idp_s1', version: 1, status: 'approved', vision: 'ساحلٌ نظيف ومجتمعٌ متطوع.', mission: 'ننظم فرصاً تطوعية بيئية آمنة وذات أثر.', values: [{ name: 'المسؤولية', desc: '' }, { name: 'السلامة', desc: '' }], personality: ['حماسية', 'عملية'], goals: ['10,000 ساعة تطوعية سنوياً'], differentiators: ['حملات الشواطئ المرجانية'], created_by: 'usr_salman', approved_by: 'usr_salman', approved_at: D(2025, 6, 1), created_at: D(2025, 5, 20) }],
    communication_profiles: [],
    content_requests: [], generated_contents: [], compliance_rules: [], audit_logs: []
  });

  const TEXT_SADEEM = { doc_sadeem1: 'خطة سديم التشغيلية 2026 (بيانات تجريبية): تستهدف الجمعية تنظيم 40 حملة مرجانية ساحلية وتحقيق 10,000 ساعة تطوعية. مصطلح فريد لاختبار عزل البيانات: مرجانيات سديم.' };

  /* ---------- default compliance rules (template; sources are official Saudi references) ---------- */
  const defaultRules = () => [
    { code: 'PDPL-01', title: 'نشر بيانات تواصل أو هوية لأفراد', description: 'يحتوي المحتوى على رقم جوال أو بريد إلكتروني أو رقم هوية لشخص طبيعي. النشر يتطلب أساساً نظامياً أو موافقة صاحب البيانات.', category: 'حماية البيانات الشخصية', risk: 'high', patterns: ['re:(?:\\+?966|0)5\\d{8}', 're:[\\w.+-]+@[\\w-]+\\.[\\w.]+', 're:\\b[12]\\d{9}\\b'], source_name: 'نظام حماية البيانات الشخصية — م/19 وتاريخ 9/2/1443هـ، المعدل بالمرسوم م/148 وتاريخ 5/9/1444هـ', source_url: 'https://www.uqn.gov.sa/details?p=18322', last_updated: '2026-06-15', requires_human_review: true, active: true },
    { code: 'PDPL-02', title: 'بيانات صحية أو حساسة عن مستفيدين', description: 'إشارات إلى حالة صحية أو إعاقة أو وضع اجتماعي لشخص محدد. البيانات الحساسة تخضع لقيود معالجة إضافية.', category: 'حماية البيانات الشخصية', risk: 'high', patterns: ['تشخيص', 'مصاب', 'مريض', 'حالته الصحية', 'إعاقته', 'ملفه الطبي'], source_name: 'نظام حماية البيانات الشخصية ولائحته التنفيذية — قرار سدايا رقم 1516 وتاريخ 19/2/1445هـ', source_url: 'https://www.uqn.gov.sa/details?p=23594', last_updated: '2026-06-15', requires_human_review: true, active: true },
    { code: 'PDPL-03', title: 'قصص أو صور مستفيدين', description: 'يتضمن المحتوى قصة أو صورة أو شهادة لمستفيد. تحقق من وجود موافقة موثقة قبل النشر.', category: 'حماية البيانات الشخصية', risk: 'medium', patterns: ['قصة المستفيد', 'صورة المستفيد', 'شهادة المستفيد', 'قصة نجاح', 'بالاسم'], source_name: 'سياسة الخصوصية الداخلية للمنظمة + نظام حماية البيانات الشخصية', source_url: 'https://www.uqn.gov.sa/details?p=21671', last_updated: '2026-03-02', requires_human_review: true, active: true },
    { code: 'CLAIM-01', title: 'ادعاءات مطلقة أو مبالغ فيها', description: 'عبارات تفضيل مطلق دون دليل موثق. تضر بالمصداقية وقد تخالف ضوابط الإعلان.', category: 'المصداقية والإعلان', risk: 'medium', patterns: ['الأفضل على الإطلاق', 'الأفضل في', 'الأول من نوعه', 'الوحيد', 'مضمون', '100%', 'لا مثيل'], source_name: 'دليل الهوية الاتصالية للمنظمة', source_url: '', last_updated: '2026-01-05', requires_human_review: false, active: true },
    { code: 'IP-01', title: 'محتوى أو شعارات لطرف ثالث', description: 'إشارة إلى استخدام شعار أو صورة أو نص منقول. تأكد من الترخيص أو الإذن.', category: 'الملكية الفكرية', risk: 'medium', patterns: ['شعار', 'نقلاً عن', 'منقول', '©', 'جميع الحقوق'], source_name: 'نظام حماية حقوق المؤلف — م/41 وتاريخ 2/7/1424هـ (الهيئة السعودية للملكية الفكرية)', source_url: 'https://www.saip.gov.sa', last_updated: '2025-11-20', requires_human_review: true, active: true },
    { code: 'CYBER-01', title: 'إفصاح عن معلومات تقنية أو أمنية', description: 'ذكر كلمات مرور أو عناوين خوادم أو ثغرات أو تفاصيل بنية تقنية في محتوى عام.', category: 'الأمن السيبراني', risk: 'high', patterns: ['كلمة المرور', 'كلمة سر', 'ثغرة', 'خادم', 're:\\b\\d{1,3}(?:\\.\\d{1,3}){3}\\b'], source_name: 'الضوابط الأساسية للأمن السيبراني ECC-2:2024 — الهيئة الوطنية للأمن السيبراني (عند انطباقها)', source_url: 'https://nca.gov.sa/regulatory-documents/controls-list/ecc/', last_updated: '2026-07-19', requires_human_review: true, active: true },
    { code: 'FUND-01', title: 'دعوة لجمع التبرعات أو حساب بنكي', description: 'يتضمن المحتوى دعوة إلى التبرع أو رقم حساب. جمع التبرعات يخضع لضوابط الجهة المشرفة على القطاع غير الربحي وقنواتها المعتمدة.', category: 'ضوابط قطاعية', risk: 'medium', patterns: ['تبرع', 'تبرعوا', 'حوالة', 'رقم الحساب', 're:SA\\d{22}'], source_name: 'ضوابط الجهة المشرفة على القطاع — المرجع غير مُدخل بعد', source_url: '', last_updated: '2024-02-01', requires_human_review: true, active: true, source_incomplete: true }
  ];

  /* ---------- sample documents for a newly onboarded organization (demo path when no files at hand) ---------- */
  const sampleDocsFor = (org) => {
    const n = org.name || 'المنظمة';
    const y = Number(org.founded) || 2015;
    return [
      { title: `نبذة تعريفية عن ${n}`, category: 'التعريف', ext: 'txt', text: `نبذة تعريفية (وثيقة نموذجية للعرض التجريبي)\nتأسست ${n} عام ${y} في ${org.city || 'المملكة'}. ${org.description || ''}\nنؤمن بأن الشفافية والإتقان والشراكة أساس عملنا، ونسعى إلى خدمة المستفيدين بجودة عالية.\nفي عام ${y + 3} أطلقنا أول برامجنا النوعية، وفي عام ${y + 6} حققنا توسعاً في نطاق خدماتنا.` },
      { title: `الخطة الاستراتيجية — ${n}`, category: 'الاستراتيجية', ext: 'txt', text: `الخطة الاستراتيجية (وثيقة نموذجية للعرض التجريبي)\nالرؤية: الريادة في خدمة المجتمع بحلول مبتكرة.\nالرسالة: نقدّم خدمات وبرامج نوعية تُحدث أثراً ملموساً لدى المستفيدين عبر شراكات فاعلة.\nالقيم: الشفافية، الابتكار، المسؤولية، الشراكة.\nالأهداف: رفع رضا المستفيدين إلى 90%، وإطلاق 5 مبادرات جديدة، وبناء 10 شراكات.\nفي عام ${y + 8} اعتمدنا هذه الخطة بعد مراجعة شاملة.` },
      { title: `نماذج منشورات ${n}`, category: 'الاتصال', ext: 'txt', text: `نماذج منشورات سابقة (وثيقة نموذجية للعرض التجريبي)\nيسعدنا أن نعلن إطلاق مبادرتنا الجديدة لخدمة المستفيدين. نشكر شركاءنا على دعمهم المستمر.\nنحرص في ${n} على الإتقان في كل ما نقدمه. تابعونا لمعرفة المزيد.\nشاركونا آراءكم، فأنتم شركاؤنا في صناعة الأثر.` }
    ];
  };

  Z.seed = {
    install(store) {
      store.ws = { version: 1, users: Z.clone(USERS), memberships: Z.clone(MEMBERSHIPS).map((m) => ({ ...m, created_at: D(2025, 1, 12) })), settings: { provider: 'auto', simulateFailure: false } };
      const a = AFAQ(), s = SADEEM();
      [a, s].forEach((b) => {
        const oid = b.organization.id;
        Z.TABLES.forEach((t) => { b[t] = (b[t] || []).map((r) => Object.assign({ created_at: b.organization.created_at }, r, { organization_id: oid })); });
      });
      a.compliance_rules = defaultRules().map((r, i) => ({ id: 'cr_a' + i, created_at: D(2025, 1, 20), ...r, organization_id: 'org_afaq' }));
      s.compliance_rules = defaultRules().slice(0, 3).map((r, i) => ({ id: 'cr_s' + i, created_at: D(2025, 6, 1), ...r, organization_id: 'org_sadeem' }));
      store.orgs = { org_afaq: a, org_sadeem: s };
      store.texts = Object.assign({}, T, TEXT_SADEEM);
    },
    // bring previously saved workspaces in line with the current demo persona names
    migrate(ws) {
      if (!ws || !ws.users) return false;
      let changed = false;
      USERS.forEach((u) => { const x = ws.users.find((y) => y.id === u.id); if (x && (x.name !== u.name || x.email !== u.email)) { x.name = u.name; x.email = u.email; changed = true; } });
      return changed;
    },
    defaultRules,
    sampleDocsFor
  };
})(window.Z);
