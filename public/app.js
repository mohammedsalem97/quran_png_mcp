const I18N = {
  ar: {
    pageTitle: 'QVP Quran PNG MCP — خدمة رسم المصحف بالرسم العثماني للذكاء الاصطناعي',
    brandTitle: 'خدمة المصحف للذكاء الاصطناعي',
    brandDesc: 'توليد آيات وصفحات المصحف بالرسم العثماني الدقيق (PNG / SVG) عبر بروتوكول MCP',
    statusChecking: 'جاري التحقق من المحرك…',
    statusReady: (v) => `المحرك جاهز · QVP ${v}`,
    statusError: 'تعذر الاتصال بالخادم',
    navConnect: 'ربط الوكلاء (MCP)',
    themeDarkLabel: 'داكن',
    themeLightLabel: 'فاتح',
    langSwitchText: 'EN',
    settingsTitle: 'إعدادات الآية والتصميم',
    settingsAutoHint: 'يتم التحديث تلقائياً وبشكل فوري عند تغيير أي خيار',
    secSourceTitle: '١. اختيار السورة والآيات أو الصفحة',
    secLayoutTitle: '٢. الأبعاد وتنسيق الخط',
    secScriptTitle: '٣. التجويد وعلامات المصحف',
    secOrnamentsTitle: '٤. اسم السورة والزخارف والإطار',
    secColorsTitle: '٥. الألوان والخلفية',
    secExportTitle: '٦. الصيغة والجودة وحجم الملف',
    labelFormat: 'الصيغة',
    fmtPng: 'PNG (جودة عالية بلا فقد)',
    fmtWebp: 'WebP (حجم خفيف مع شفافية)',
    fmtJpeg: 'JPEG (أصغر حجم بدون شفافية)',
    labelDpr: 'الدقة',
    dpr2: '2x (فائقة الوضوح)',
    dpr1: '1x (حجم أخف)',
    dpr3: '3x (أقصى وضوح)',
    labelQuality: 'الجودة (WebP/JPG)',
    presetKursi: 'آية الكرسي',
    presetFatihah: 'سورة الفاتحة',
    presetIkhlas: 'الإخلاص مزخرفة',
    presetPage1: 'صفحة ١ كاملة',
    modePassage: 'نطاق آيات',
    modePage: 'صفحة مصحف كاملة (١–٦٠٤)',
    labelSurah: 'السورة',
    labelFromAyah: 'من الآية',
    labelToAyah: 'إلى الآية',
    labelPageNumber: 'رقم صفحة المصحف (1 – 604)',
    labelWidth: 'العرض (px)',
    labelHeight: 'الطول (px — اختياري)',
    heightPlaceholder: 'تلقائي',
    labelScale: 'تكبير الخط',
    labelLineSpacing: 'تباعد الأسطر',
    labelAlign: 'المحاذاة',
    alignCenter: 'توسيط',
    alignRight: 'يمين',
    alignJustified: 'ضبط',
    labelTajweed: 'أحكام التجويد',
    tajweedNone: 'بدون تجويد',
    tajweedDar: 'دار المعرفة (دمشق)',
    tajweedTahfeez: 'دار المعرفة (التحفيظ)',
    tajweedLafz: 'لفظ نور (١٣ سطراً)',
    tajweed16: 'مصحف التجويد ١٦ سطراً',
    tajweedQuranCom: 'ألوان Quran.com',
    labelOrnamentStyle: 'نمط زخرفة المصحف',
    labelAyahMarkStyle: 'زخرفة علامة الآية (٤٨ شكلاً)',
    ayahMarkInherit: 'حسب نمط المصحف المختار',
    ayahMarkNative: 'علامة مصحف المدينة الأصلية',
    ayahMarkGroupMushaf: 'زخارف المصاحف (٨)',
    ayahMarkGroupFont: 'زخارف الخطوط الإسلامية (٤٠)',
    ornHafsAdi: 'مصحف حفص العادي',
    ornMadinahKabir: 'مصحف المدينة الكبير',
    ornMadinahMumtaza: 'مصحف المدينة الممتازة',
    ornQalon: 'مصحف قالون',
    ornWarsh: 'مصحف ورش',
    ornDouri: 'مصحف الدوري',
    ornShubah: 'مصحف شعبة',
    ornSousi: 'مصحف السوسي',
    ornNative: 'بدون زخارف خارجية (Native)',
    toggleTashkeel: 'التشكيل والحركات',
    toggleAyahMarks: 'أرقام وعلامات الآيات',
    toggleBasmalah: 'إضافة البسملة',
    toggleSurahHeader: 'اسم السورة',
    toggleDecoratedHeader: 'زخرفة اسم السورة',
    togglePageFrame: 'إطار الصفحة المزخرف',
    toggleLineArt: 'زخارف خطية أحادية اللون',
    toggleTransparent: 'خلفية PNG شفافة',
    labelInkColor: 'لون الخط الأساسي',
    labelBgColor: 'لون الخلفية (عند إلغاء الشفافية)',
    btnRender: 'تحديث وتوليد الصورة',
    previewTitleDefault: 'المعاينة الحية',
    btnDownloadPng: 'تحميل PNG',
    btnDownloadSvg: 'تحميل SVG',
    btnCopyApi: 'نسخ رابط API',
    btnCopied: 'تم النسخ ✓',
    loadingText: 'جاري رسم الآيات…',
    uthmaniHeading: 'النص العثماني المستخرج',
    mcpPayloadHeading: 'طلب MCP Tool الجاهز',
    setupTitle: 'ربط الخادم مع وكلاء الذكاء الاصطناعي (MCP)',
    setupDesc:
      'يمكن لأي Agent طلب الآيات بالرسم العثماني والتجويد والزخارف بأبعاد مخصصة بدلاً من تخمين النص',
    setupHttpTitle: '١. الربط المباشر عبر HTTP',
    setupHttpDesc: 'مناسب لأي عميل يدعم Streamable HTTP MCP.',
    setupStdioTitle: '٢. عملاء Stdio فقط',
    setupStdioDesc: 'اربط Claude Desktop أو أي عميل لا يدعم HTTP مباشرة عبر mcp-remote.',
    setupRestTitle: '٣. رابط PNG مباشر',
    setupRestDesc: 'للاستخدام السريع في المواقع أو تطبيقات التصميم.',
    setupSkillTitle: '٤. تسطيب السكيل والبلجن بأمر واحد',
    setupSkillDesc: 'لتعليم الوكلاء طلب الآيات بالرسم العثماني من الخدمة تلقائياً.',
    surahOption: (s) => `${s.number}. سورة ${s.arabic} (${s.ayahCount} آية)`,
    renderError: (msg) => `خطأ: ${msg}`,
    footerHtml:
      'يعتمد على محرك <strong>@quran.ws/engine</strong> (QVP Rust/WASM) — البيانات والزخارف من مجمع الملك فهد لطباعة المصحف الشريف (<span dir="ltr">LicenseRef-KFGQPC</span>، للاستخدام الرقمي غير الطباعي).',
  },
  en: {
    pageTitle: 'QVP Quran PNG MCP — Authentic Uthmani Mushaf Rendering Service & MCP Server',
    brandTitle: 'Quran Mushaf Service for AI',
    brandDesc: 'Render exact Uthmani Mushaf ayahs and pages (PNG / SVG) over Model Context Protocol (MCP)',
    statusChecking: 'Checking engine…',
    statusReady: (v) => `Engine Ready · QVP ${v}`,
    statusError: 'Server unreachable',
    navConnect: 'Connect Agents (MCP)',
    themeDarkLabel: 'Dark',
    themeLightLabel: 'Light',
    langSwitchText: 'العربية',
    settingsTitle: 'Verse & Composition Settings',
    settingsAutoHint: 'Updates live as you adjust any option',
    secSourceTitle: '1. Source & Verses',
    secLayoutTitle: '2. Dimensions & Typography',
    secScriptTitle: '3. Tajweed & Script Marks',
    secOrnamentsTitle: '4. Surah Name & Ornaments',
    secColorsTitle: '5. Colors & Background',
    secExportTitle: '6. Output Format & Size',
    labelFormat: 'Format',
    fmtPng: 'PNG (Lossless)',
    fmtWebp: 'WebP (Light + Transparent)',
    fmtJpeg: 'JPEG (Smallest Opaque)',
    labelDpr: 'Resolution',
    dpr2: '2x (Ultra Sharp)',
    dpr1: '1x (Light Size)',
    dpr3: '3x (Max Detail)',
    labelQuality: 'Quality (WebP/JPG)',
    presetKursi: 'Ayat al-Kursi',
    presetFatihah: 'Al-Fatihah',
    presetIkhlas: 'Ornate Al-Ikhlas',
    presetPage1: 'Full Page 1',
    modePassage: 'Ayah Range',
    modePage: 'Full Mushaf Page (1–604)',
    labelSurah: 'Surah',
    labelFromAyah: 'From Ayah',
    labelToAyah: 'To Ayah',
    labelPageNumber: 'Mushaf Page Number (1 – 604)',
    labelWidth: 'Width (px)',
    labelHeight: 'Height (px — optional)',
    heightPlaceholder: 'Auto',
    labelScale: 'Script Scale',
    labelLineSpacing: 'Line Spacing',
    labelAlign: 'Alignment',
    alignCenter: 'Center',
    alignRight: 'Right',
    alignJustified: 'Justified',
    labelTajweed: 'Tajweed Colors',
    tajweedNone: 'No Tajweed',
    tajweedDar: 'Dar al-Maʿrifa (Damascus)',
    tajweedTahfeez: 'Dar al-Maʿrifa (Tahfeez)',
    tajweedLafz: 'Lafz-e-Noor (13-line)',
    tajweed16: '16 Line Tajweed Quran',
    tajweedQuranCom: 'Quran.com Colors',
    labelOrnamentStyle: 'Mushaf Ornament Style',
    labelAyahMarkStyle: 'Ayah Medallion Ornament (48)',
    ayahMarkInherit: 'Follow Mushaf Style',
    ayahMarkNative: 'Printed KFGQPC Ring',
    ayahMarkGroupMushaf: 'Mushaf Medallions (8)',
    ayahMarkGroupFont: 'Calligraphic Font Medallions (40)',
    ornHafsAdi: 'Hafs Ordinary Mushaf',
    ornMadinahKabir: 'Madinah Large',
    ornMadinahMumtaza: 'Madinah Mumtaza',
    ornQalon: 'Qalun Mushaf',
    ornWarsh: 'Warsh Mushaf',
    ornDouri: 'Duri Mushaf',
    ornShubah: "Shu'bah Mushaf",
    ornSousi: 'Susi Mushaf',
    ornNative: 'Native (No External Ornaments)',
    toggleTashkeel: 'Tashkeel (Diacritics)',
    toggleAyahMarks: 'Ayah Number Medallions',
    toggleBasmalah: 'Include Basmalah',
    toggleSurahHeader: 'Surah Name',
    toggleDecoratedHeader: 'Decorated Surah Name',
    togglePageFrame: 'Ornate Page Frame',
    toggleLineArt: 'Monochrome Line Art Ornaments',
    toggleTransparent: 'Transparent PNG Background',
    labelInkColor: 'Primary Ink Color',
    labelBgColor: 'Background Color (when opaque)',
    btnRender: 'Generate Image',
    previewTitleDefault: 'Live Preview',
    btnDownloadPng: 'Download PNG',
    btnDownloadSvg: 'Download SVG',
    btnCopyApi: 'Copy API URL',
    btnCopied: 'Copied ✓',
    loadingText: 'Rendering verses…',
    uthmaniHeading: 'Extracted Uthmani Text',
    mcpPayloadHeading: 'MCP Tool Payload',
    setupTitle: 'Connect AI Agents via Model Context Protocol (MCP)',
    setupDesc:
      'Any AI Agent can request exact Uthmani verses, Tajweed rules, and ornaments at exact dimensions instead of hallucinating Arabic script.',
    setupHttpTitle: '1. Remote Streamable HTTP',
    setupHttpDesc: 'Works with any client supporting Streamable HTTP MCP.',
    setupStdioTitle: '2. Stdio-Only Clients',
    setupStdioDesc: 'Connect Claude Desktop or stdio-only MCP clients via mcp-remote.',
    setupRestTitle: '3. Direct PNG Endpoint',
    setupRestDesc: 'For direct embeds in web apps or design pipelines.',
    setupSkillTitle: '4. One-Command Skill & Plugin Install',
    setupSkillDesc: 'Teaches AI agents to always fetch verified Uthmani renders from this service.',
    surahOption: (s) => `${s.number}. ${s.english} — ${s.arabic} (${s.ayahCount} ayahs)`,
    renderError: (msg) => `Error: ${msg}`,
    footerHtml:
      'Powered by <strong>@quran.ws/engine</strong> (QVP Rust/WASM) — Mushaf vectors & ornaments by King Fahd Glorious Qur’an Printing Complex (<span>LicenseRef-KFGQPC</span>, digital non-print reuse).',
  },
};

const state = {
  lang: localStorage.getItem('quran-png-mcp:lang') || 'en',
  theme: localStorage.getItem('quran-png-mcp:theme') || 'dark',
  mode: 'passage',
  surahs: [],
  ayahMarkOrnaments: [],
  qvpVersion: null,
  lastRenderMeta: null,
  lastElapsedMs: null,
  lastApiQuery: '',
  debounceTimer: null,
  abortCtrl: null,
};

const els = {
  healthBadge: document.getElementById('healthBadge'),
  langToggleBtn: document.getElementById('langToggleBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  themeIcon: document.getElementById('themeIcon'),
  themeLabel: document.getElementById('themeLabel'),
  surahSelect: document.getElementById('surahSelect'),
  fromAyah: document.getElementById('fromAyah'),
  toAyah: document.getElementById('toAyah'),
  pageNumber: document.getElementById('pageNumber'),
  passageControls: document.getElementById('passageControls'),
  pageControls: document.getElementById('pageControls'),
  widthInput: document.getElementById('widthInput'),
  heightInput: document.getElementById('heightInput'),
  scaleInput: document.getElementById('scaleInput'),
  lineSpacingInput: document.getElementById('lineSpacingInput'),
  alignSelect: document.getElementById('alignSelect'),
  tajweedSelect: document.getElementById('tajweedSelect'),
  ornamentSelect: document.getElementById('ornamentSelect'),
  ayahMarkSelect: document.getElementById('ayahMarkSelect'),
  includeTashkeel: document.getElementById('includeTashkeel'),
  includeAyahMarks: document.getElementById('includeAyahMarks'),
  includeBasmalah: document.getElementById('includeBasmalah'),
  includeSurahHeader: document.getElementById('includeSurahHeader'),
  decoratedSurahHeader: document.getElementById('decoratedSurahHeader'),
  includePageFrame: document.getElementById('includePageFrame'),
  ornamentLineArt: document.getElementById('ornamentLineArt'),
  transparentBg: document.getElementById('transparentBg'),
  inkColor: document.getElementById('inkColor'),
  inkColorHex: document.getElementById('inkColorHex'),
  bgColor: document.getElementById('bgColor'),
  bgColorHex: document.getElementById('bgColorHex'),
  formatSelect: document.getElementById('formatSelect'),
  dprSelect: document.getElementById('dprSelect'),
  qualityInput: document.getElementById('qualityInput'),
  renderForm: document.getElementById('renderForm'),
  previewStage: document.getElementById('previewStage'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  previewImg: document.getElementById('previewImg'),
  previewTitle: document.getElementById('previewTitle'),
  previewMeta: document.getElementById('previewMeta'),
  downloadPngBtn: document.getElementById('downloadPngBtn'),
  downloadSvgBtn: document.getElementById('downloadSvgBtn'),
  copyUrlBtn: document.getElementById('copyUrlBtn'),
  uthmaniText: document.getElementById('uthmaniText'),
  mcpCallPreview: document.getElementById('mcpCallPreview'),
  httpMcpSnippet: document.getElementById('httpMcpSnippet'),
  stdioMcpSnippet: document.getElementById('stdioMcpSnippet'),
  restSnippet: document.getElementById('restSnippet'),
  skillSnippet: document.getElementById('skillSnippet'),
  footerText: document.getElementById('footerText'),
};

function t(key) {
  return I18N[state.lang][key];
}

function populateSurahSelect() {
  if (!state.surahs.length) return;
  const current = els.surahSelect.value || '2';
  els.surahSelect.innerHTML = state.surahs
    .map((s) => `<option value="${s.number}">${t('surahOption')(s)}</option>`)
    .join('');
  els.surahSelect.value = current;
}

function populateAyahMarkSelect() {
  const current = els.ayahMarkSelect.value || 'inherit';
  const mushaf = state.ayahMarkOrnaments.filter((o) => o.lineage === 'scan');
  const fonts = state.ayahMarkOrnaments.filter((o) => o.lineage === 'font');

  const baseOptions = `
    <option value="inherit">${t('ayahMarkInherit')}</option>
    <option value="native">${t('ayahMarkNative')}</option>
  `;
  const mushafGroup = mushaf.length
    ? `<optgroup label="${t('ayahMarkGroupMushaf')}">${mushaf
        .map((o) => `<option value="${o.style}">${o.style}</option>`)
        .join('')}</optgroup>`
    : '';
  const fontGroup = fonts.length
    ? `<optgroup label="${t('ayahMarkGroupFont')}">${fonts
        .map((o) => `<option value="${o.style}">${o.style}</option>`)
        .join('')}</optgroup>`
    : '';

  els.ayahMarkSelect.innerHTML = baseOptions + mushafGroup + fontGroup;
  els.ayahMarkSelect.value = current;
}

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function updatePreviewLabels() {
  if (!state.lastRenderMeta) return;
  const m = state.lastRenderMeta;
  if (m.surah) {
    els.previewTitle.textContent =
      state.lang === 'en'
        ? `${m.surah.english} — ${m.surah.arabic} (${m.citation})`
        : `${m.surah.arabic} (${m.citation})`;
  } else {
    els.previewTitle.textContent = m.citation;
  }
  const sizeStr = m.fileSizeBytes ? ` · ${formatBytes(m.fileSizeBytes)}` : '';
  const fmtStr = (m.format || 'png').toUpperCase();
  els.previewMeta.textContent = `${m.width}×${m.height}px (${m.pixelWidth}×${m.pixelHeight} @${m.dpr}x) · ${fmtStr}${sizeStr} · ${state.lastElapsedMs}ms`;
  els.downloadPngBtn.textContent =
    state.lang === 'ar' ? `تحميل ${fmtStr}` : `Download ${fmtStr}`;
}

function applyTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  localStorage.setItem('quran-png-mcp:theme', state.theme);
  document.documentElement.setAttribute('data-theme', state.theme);
  els.themeIcon.textContent = state.theme === 'dark' ? '☀' : '☾';
  els.themeLabel.textContent =
    state.theme === 'dark' ? t('themeLightLabel') : t('themeDarkLabel');
}

function applyLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'ar';
  localStorage.setItem('quran-png-mcp:lang', state.lang);
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'en' ? 'ltr' : 'rtl';
  document.title = t('pageTitle');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (typeof val === 'string') {
      el.textContent = val;
    }
  });

  els.heightInput.placeholder = t('heightPlaceholder');
  els.langToggleBtn.textContent = t('langSwitchText');
  els.footerText.innerHTML = t('footerHtml');

  if (state.qvpVersion) {
    els.healthBadge.textContent = t('statusReady')(state.qvpVersion);
  }
  applyTheme(state.theme);
  populateSurahSelect();
  populateAyahMarkSelect();
  updatePreviewLabels();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  els.passageControls.classList.toggle('hidden', mode !== 'passage');
  els.pageControls.classList.toggle('hidden', mode !== 'page');
}

function buildPayload() {
  const payload = {
    mode: state.mode,
    width: Number(els.widthInput.value) || 1080,
    scale: Number(els.scaleInput.value) || 1,
    lineSpacing: Number(els.lineSpacingInput.value) || 1.15,
    align: els.alignSelect.value,
    tajweed: els.tajweedSelect.value,
    includeTashkeel: els.includeTashkeel.checked,
    includeAyahMarks: els.includeAyahMarks.checked,
    includeBasmalah: els.includeBasmalah.checked,
    includeSurahHeader: els.includeSurahHeader.checked,
    decoratedSurahHeader: els.decoratedSurahHeader.checked,
    includePageFrame: els.includePageFrame.checked,
    ornamentStyle: els.ornamentSelect.value,
    ornamentLineArt: els.ornamentLineArt.checked,
    background: els.transparentBg.checked ? 'transparent' : els.bgColorHex.value,
    inkColor: els.inkColorHex.value,
    dpr: Number(els.dprSelect.value) || 2,
    format: els.formatSelect.value || 'png',
    quality: Number(els.qualityInput.value) || 85,
  };

  if (els.ayahMarkSelect.value && els.ayahMarkSelect.value !== 'inherit') {
    payload.ayahMarkStyle = els.ayahMarkSelect.value;
  }
  if (els.heightInput.value.trim()) {
    payload.height = Number(els.heightInput.value);
  }
  if (state.mode === 'page') {
    payload.pageNumber = Number(els.pageNumber.value) || 1;
  } else {
    payload.surah = Number(els.surahSelect.value) || 2;
    payload.fromAyah = Number(els.fromAyah.value) || 1;
    payload.toAyah = Number(els.toAyah.value) || payload.fromAyah;
  }
  return payload;
}

function payloadToQueryString(payload) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(payload)) {
    if (v !== undefined && v !== null && v !== '') {
      params.set(k, String(v));
    }
  }
  return params.toString();
}

function scheduleRender(delayMs = 80) {
  if (state.debounceTimer) clearTimeout(state.debounceTimer);
  state.debounceTimer = setTimeout(() => {
    if (els.renderForm.checkValidity()) {
      void runRender();
    }
  }, delayMs);
}

async function runRender() {
  if (state.abortCtrl) {
    state.abortCtrl.abort();
  }
  const ctrl = new AbortController();
  state.abortCtrl = ctrl;

  const payload = buildPayload();
  els.loadingOverlay.classList.remove('hidden');
  els.mcpCallPreview.textContent = JSON.stringify(payload, null, 2);

  const ext = payload.format === 'jpeg' ? 'jpg' : payload.format;
  const qs = payloadToQueryString(payload);
  state.lastApiQuery = `${location.origin}/api/render.${ext}?${qs}`;

  const started = performance.now();
  try {
    const res = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Render failed');
    }

    state.lastElapsedMs = Math.round(performance.now() - started);
    state.lastRenderMeta = data.metadata;

    const mime = data.mimeType || 'image/png';
    const b64 = data.imageBase64 || data.pngBase64;
    els.previewImg.src = `data:${mime};base64,${b64}`;
    const dlUrl = data.imageUrl || data.pngUrl;
    els.downloadPngBtn.href = dlUrl ? `${dlUrl}?download=1` : '#';
    els.downloadPngBtn.download = data.metadata.filename || `quran.${data.extension || 'png'}`;
    els.downloadSvgBtn.href = data.svgUrl ? `${data.svgUrl}?download=1` : '#';
    els.downloadSvgBtn.download = data.metadata.svgFilename || 'quran.svg';
    updatePreviewLabels();

    els.uthmaniText.textContent = data.metadata.text;
    els.previewStage.classList.toggle('checkerboard', data.metadata.transparent);
    els.previewStage.style.backgroundColor = data.metadata.transparent ? '' : payload.background;
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    els.previewMeta.textContent = t('renderError')(err.message);
  } finally {
    if (state.abortCtrl === ctrl) {
      els.loadingOverlay.classList.add('hidden');
    }
  }
}

function applyPreset(name) {
  const themeInk = state.theme === 'dark' ? '#f3ede0' : '#171412';
  if (name === 'kursi') {
    setMode('passage');
    els.surahSelect.value = '2';
    els.fromAyah.value = '255';
    els.toAyah.value = '255';
    els.widthInput.value = '1080';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'none';
    els.ayahMarkSelect.value = 'inherit';
    els.includeBasmalah.checked = false;
    els.includeSurahHeader.checked = false;
    els.includePageFrame.checked = false;
    els.transparentBg.checked = true;
    els.inkColor.value = themeInk;
    els.inkColorHex.value = themeInk;
  } else if (name === 'fatihah') {
    setMode('passage');
    els.surahSelect.value = '1';
    els.fromAyah.value = '1';
    els.toAyah.value = '7';
    els.widthInput.value = '1000';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'dar-al-maarifa';
    els.ayahMarkSelect.value = 'inherit';
    els.includeBasmalah.checked = false;
    els.includeSurahHeader.checked = true;
    els.decoratedSurahHeader.checked = true;
    els.includePageFrame.checked = true;
    els.transparentBg.checked = false;
    els.bgColor.value = '#faf7f0';
    els.bgColorHex.value = '#faf7f0';
    els.inkColor.value = '#171412';
    els.inkColorHex.value = '#171412';
  } else if (name === 'ikhlas') {
    setMode('passage');
    els.surahSelect.value = '112';
    els.fromAyah.value = '1';
    els.toAyah.value = '4';
    els.widthInput.value = '900';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'none';
    els.ayahMarkSelect.value = 'font-003-regular';
    els.includeBasmalah.checked = true;
    els.includeSurahHeader.checked = true;
    els.decoratedSurahHeader.checked = true;
    els.includePageFrame.checked = true;
    els.transparentBg.checked = true;
    els.inkColor.value = themeInk;
    els.inkColorHex.value = themeInk;
  } else if (name === 'page1') {
    setMode('page');
    els.pageNumber.value = '1';
    els.widthInput.value = '1000';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'dar-al-maarifa';
    els.ayahMarkSelect.value = 'inherit';
    els.includeSurahHeader.checked = true;
    els.decoratedSurahHeader.checked = true;
    els.includePageFrame.checked = true;
    els.transparentBg.checked = false;
    els.bgColor.value = '#faf7f0';
    els.bgColorHex.value = '#faf7f0';
    els.inkColor.value = '#171412';
    els.inkColorHex.value = '#171412';
  }
  syncColorInputs();
  void runRender();
}

function syncColorInputs() {
  const transparent = els.transparentBg.checked;
  els.bgColor.disabled = transparent;
  els.bgColorHex.disabled = transparent;
  const isLossy = els.formatSelect.value !== 'png';
  els.qualityInput.disabled = !isLossy;
}

function populateSnippets() {
  const isLocal =
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1' ||
    location.hostname.startsWith('192.168.');
  const origin = isLocal ? 'https://quran-mcp.quranmentor.ai' : location.origin;
  const activeOrigin = location.origin;

  els.httpMcpSnippet.textContent = JSON.stringify(
    {
      mcpServers: {
        'quran-png-mcp': {
          url: `${origin}/mcp`,
        },
      },
    },
    null,
    2,
  );
  els.stdioMcpSnippet.textContent = JSON.stringify(
    {
      mcpServers: {
        'quran-png-mcp': {
          command: 'npx',
          args: ['-y', 'mcp-remote', `${origin}/mcp`],
        },
      },
    },
    null,
    2,
  );
  els.restSnippet.textContent = `${activeOrigin}/api/render.png?reference=2:255&width=1080&tajweed=dar-al-maarifa&background=transparent`;
  if (els.skillSnippet) {
    els.skillSnippet.textContent =
      `npx skills add mohammedsalem97/quran_png_mcp\n\n# Or install full skill + Antigravity plugin bundle:\ncurl -fsSL https://raw.githubusercontent.com/mohammedsalem97/quran_png_mcp/main/scripts/install.sh | bash`;
  }
}

async function init() {
  applyLanguage(state.lang);
  if (els.transparentBg.checked) {
    const defaultInk = state.theme === 'dark' ? '#f3ede0' : '#171412';
    els.inkColor.value = defaultInk;
    els.inkColorHex.value = defaultInk;
  }
  populateSnippets();

  els.langToggleBtn.addEventListener('click', () => {
    applyLanguage(state.lang === 'ar' ? 'en' : 'ar');
  });

  els.themeToggleBtn.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    if (els.transparentBg.checked) {
      const nextInk = nextTheme === 'dark' ? '#f3ede0' : '#171412';
      if (els.inkColorHex.value === '#171412' || els.inkColorHex.value === '#f3ede0') {
        els.inkColor.value = nextInk;
        els.inkColorHex.value = nextInk;
        scheduleRender(50);
      }
    }
  });

  try {
    const [healthRes, metaRes] = await Promise.all([fetch('/health'), fetch('/api/metadata')]);
    const health = await healthRes.json();
    const meta = await metaRes.json();

    state.qvpVersion = health.versions.qvp;
    els.healthBadge.textContent = t('statusReady')(state.qvpVersion);
    els.healthBadge.classList.add('ready');

    state.surahs = meta.surahs;
    state.ayahMarkOrnaments = meta.ayahMarkOrnaments || [];
    populateSurahSelect();
    populateAyahMarkSelect();
  } catch {
    els.healthBadge.textContent = t('statusError');
  }

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMode(btn.dataset.mode);
      scheduleRender(40);
    });
  });
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });

  els.transparentBg.addEventListener('change', () => {
    syncColorInputs();
    scheduleRender(40);
  });
  els.formatSelect.addEventListener('change', () => {
    syncColorInputs();
    scheduleRender(40);
  });
  els.inkColor.addEventListener('input', () => {
    els.inkColorHex.value = els.inkColor.value;
    scheduleRender(120);
  });
  els.inkColorHex.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(els.inkColorHex.value)) {
      els.inkColor.value = els.inkColorHex.value.slice(0, 7);
      scheduleRender(220);
    }
  });
  els.bgColor.addEventListener('input', () => {
    els.bgColorHex.value = els.bgColor.value;
    scheduleRender(120);
  });
  els.bgColorHex.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(els.bgColorHex.value)) {
      els.bgColor.value = els.bgColorHex.value.slice(0, 7);
      scheduleRender(220);
    }
  });

  els.surahSelect.addEventListener('change', () => {
    const info = state.surahs.find((s) => s.number === Number(els.surahSelect.value));
    if (info) {
      els.fromAyah.max = String(info.ayahCount);
      els.toAyah.max = String(info.ayahCount);
      els.fromAyah.value = '1';
      els.toAyah.value = String(Math.min(info.ayahCount, 5));
    }
    scheduleRender(40);
  });

  // Real-time auto-render for all selects, checkboxes, and numeric inputs
  els.renderForm.addEventListener('change', (e) => {
    const target = e.target;
    if (
      target === els.surahSelect ||
      target === els.transparentBg ||
      target === els.inkColor ||
      target === els.bgColor
    ) {
      return;
    }
    scheduleRender(40);
  });

  els.renderForm.addEventListener('input', (e) => {
    const target = e.target;
    if (target instanceof HTMLInputElement && target.type === 'number') {
      scheduleRender(300);
    }
  });

  els.renderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    void runRender();
  });

  els.copyUrlBtn.addEventListener('click', async () => {
    if (!state.lastApiQuery) return;
    await navigator.clipboard.writeText(state.lastApiQuery);
    els.copyUrlBtn.textContent = t('btnCopied');
    setTimeout(() => {
      els.copyUrlBtn.textContent = t('btnCopyApi');
    }, 1500);
  });

  syncColorInputs();
  await runRender();
}

void init();
