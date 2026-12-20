const state = {
  mode: 'passage',
  surahs: [],
  lastApiQuery: '',
};

const els = {
  healthBadge: document.getElementById('healthBadge'),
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
};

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
    dpr: 2,
  };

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

async function runRender() {
  const payload = buildPayload();
  els.loadingOverlay.classList.remove('hidden');
  els.mcpCallPreview.textContent = JSON.stringify(payload, null, 2);

  const qs = payloadToQueryString(payload);
  state.lastApiQuery = `${location.origin}/api/render.png?${qs}`;

  const started = performance.now();
  try {
    const res = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'فشل التوليد');
    }

    const elapsed = Math.round(performance.now() - started);
    els.previewImg.src = `data:image/png;base64,${data.pngBase64}`;
    els.downloadPngBtn.href = data.pngUrl;
    els.downloadSvgBtn.href = data.svgUrl;
    els.previewTitle.textContent = data.metadata.surah
      ? `${data.metadata.surah.arabic} (${data.metadata.citation})`
      : data.metadata.citation;
    els.previewMeta.textContent = `${data.metadata.width}×${data.metadata.height}px (${data.metadata.pixelWidth}×${data.metadata.pixelHeight} @2x) · ${elapsed}ms`;
    els.uthmaniText.textContent = data.metadata.text;
    els.previewStage.classList.toggle('checkerboard', data.metadata.transparent);
    els.previewStage.style.backgroundColor = data.metadata.transparent ? '' : payload.background;
  } catch (err) {
    els.previewMeta.textContent = `خطأ: ${err.message}`;
  } finally {
    els.loadingOverlay.classList.add('hidden');
  }
}

function applyPreset(name) {
  if (name === 'kursi') {
    setMode('passage');
    els.surahSelect.value = '2';
    els.fromAyah.value = '255';
    els.toAyah.value = '255';
    els.widthInput.value = '1080';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'dar-al-maarifa';
    els.includeBasmalah.checked = false;
    els.includeSurahHeader.checked = false;
    els.includePageFrame.checked = false;
    els.transparentBg.checked = true;
  } else if (name === 'fatihah') {
    setMode('passage');
    els.surahSelect.value = '1';
    els.fromAyah.value = '1';
    els.toAyah.value = '7';
    els.widthInput.value = '1000';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'dar-al-maarifa';
    els.includeBasmalah.checked = false;
    els.includeSurahHeader.checked = true;
    els.decoratedSurahHeader.checked = true;
    els.includePageFrame.checked = true;
    els.transparentBg.checked = false;
    els.bgColor.value = '#faf7f0';
    els.bgColorHex.value = '#faf7f0';
  } else if (name === 'ikhlas') {
    setMode('passage');
    els.surahSelect.value = '112';
    els.fromAyah.value = '1';
    els.toAyah.value = '4';
    els.widthInput.value = '900';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'none';
    els.includeBasmalah.checked = true;
    els.includeSurahHeader.checked = true;
    els.decoratedSurahHeader.checked = true;
    els.includePageFrame.checked = true;
    els.transparentBg.checked = true;
  } else if (name === 'page1') {
    setMode('page');
    els.pageNumber.value = '1';
    els.widthInput.value = '1000';
    els.heightInput.value = '';
    els.tajweedSelect.value = 'dar-al-maarifa';
    els.includeSurahHeader.checked = true;
    els.decoratedSurahHeader.checked = true;
    els.includePageFrame.checked = true;
    els.transparentBg.checked = false;
    els.bgColor.value = '#faf7f0';
    els.bgColorHex.value = '#faf7f0';
  }
  syncColorInputs();
  void runRender();
}

function syncColorInputs() {
  const transparent = els.transparentBg.checked;
  els.bgColor.disabled = transparent;
  els.bgColorHex.disabled = transparent;
}

function populateSnippets() {
  const origin = location.origin;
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
          args: ['-y', 'quran-png-mcp'],
        },
      },
    },
    null,
    2,
  );
  els.restSnippet.textContent = `${origin}/api/render.png?reference=2:255&width=1080&tajweed=dar-al-maarifa&background=transparent`;
}

async function init() {
  populateSnippets();

  try {
    const [healthRes, metaRes] = await Promise.all([fetch('/health'), fetch('/api/metadata')]);
    const health = await healthRes.json();
    const meta = await metaRes.json();

    els.healthBadge.textContent = `المحرك جاهز · QVP ${health.versions.qvp}`;
    els.healthBadge.classList.add('ready');

    state.surahs = meta.surahs;
    els.surahSelect.innerHTML = meta.surahs
      .map(
        (s) =>
          `<option value="${s.number}" ${s.number === 2 ? 'selected' : ''}>${s.number}. سورة ${s.arabic} (${s.ayahCount} آية)</option>`,
      )
      .join('');
  } catch {
    els.healthBadge.textContent = 'تعذر الاتصال بالخادم';
  }

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });

  els.transparentBg.addEventListener('change', syncColorInputs);
  els.inkColor.addEventListener('input', () => {
    els.inkColorHex.value = els.inkColor.value;
  });
  els.inkColorHex.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(els.inkColorHex.value)) {
      els.inkColor.value = els.inkColorHex.value;
    }
  });
  els.bgColor.addEventListener('input', () => {
    els.bgColorHex.value = els.bgColor.value;
  });
  els.bgColorHex.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(els.bgColorHex.value)) {
      els.bgColor.value = els.bgColorHex.value;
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
  });

  els.renderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    void runRender();
  });

  els.copyUrlBtn.addEventListener('click', async () => {
    if (!state.lastApiQuery) return;
    await navigator.clipboard.writeText(state.lastApiQuery);
    const prev = els.copyUrlBtn.textContent;
    els.copyUrlBtn.textContent = 'تم النسخ ✓';
    setTimeout(() => {
      els.copyUrlBtn.textContent = prev;
    }, 1500);
  });

  syncColorInputs();
  await runRender();
}

void init();
