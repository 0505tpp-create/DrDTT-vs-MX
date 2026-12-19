/* iASupportDrDTT Beta v2.3.1 UX Upgrade:
 * 1. Hồ sơ bệnh nhân "Nhập 1 lần – dùng cho mọi công cụ" (auto-fill + lưu lịch sử tính theo bệnh nhân)
 * 2. Ghim "★ Yêu thích" KHÔNG GIỚI HẠN + nút lọc ★ Yêu thích ngay trên thanh bộ lọc + chỉ mở danh sách khi bấm
 * 3. "🕘 Vừa dùng gần đây" mở 1 chạm
 * Toàn bộ dữ liệu lưu riêng trong iasupport_beta_v1 — KHÔNG chạm vào Alpha.
 */
(function () {
  'use strict';
  const B = window.IABeta;
  if (!B) return;

  const DEFAULT_FAVS = [
    'elec-abg',
    'neph-aki',
    'beta-full-crcl',
    'drug-vaso',
    'beta-full-hypona',
    'drug-insulin',
  ];

  let favFilterOn = false;
  let favExpanded = false;

  // Field auto-fill mapping (matches input IDs across Beta modules)
  const FIELD_RULES = [
    { key: 'age', ids: ['bCkdAge','cgAge','oxAge','abAge','psAge','apAge','grAge','pgAge'] },
    { key: 'sex', ids: ['bCkdSex','cgSex','ecgSex','vtSex','ntSex'] },
    { key: 'weight', ids: ['kdW','mgW','uoW','dwW','bdW','insW','hepW','vpW','hnW','hpW','nbW','cgW','ifW','bmW','pfW','ebW','ntW','pmW','phW','pkW','anW','pgW'] },
    { key: 'height', ids: ['bdH','vtH','bmH','ntH','phH','pgH'] },
    { key: 'na', ids: ['bNaMeas','bAgNa','bOsNa','abgNa','ecNa','fnSNa','fwSNa','hnNa','hpNa','apNa','mlNa'] },
    { key: 'k', ids: ['kdCur','kaVal','ecK','apK'] },
    { key: 'cl', ids: ['bAgCl','abgCl','ecCl'] },
    { key: 'hco', ids: ['bAgHco','abgHco3','ecHco','nbCur'] },
    { key: 'ph', ids: ['abgPh','apPh'] },
    { key: 'paco2', ids: ['abgPaco2','oxPaco2'] },
    { key: 'pao2', ids: ['oxPao2'] },
    { key: 'fio2', ids: ['oxFio2','rxFio2'] },
    { key: 'glu', ids: ['bGluVal','bOsGlu','ecGlu','hmGlu'] },
    { key: 'hba1c', ids: ['a1cVal'] },
    { key: 'urea', ids: ['bOsUrea','ecUrea'] },
    { key: 'scr', ids: ['bCkdScr','cgScr','ecScr','fnSCr','akiCur','trScr','bcCr','odCr'] },
    { key: 'alb', ids: ['bAlbVal','abgAlb','ecAlb','caaAlb'] },
    { key: 'ca', ids: ['bCaVal','ecCa','caaVal'] },
    { key: 'mg', ids: ['mgCur'] },
    { key: 'po4', ids: ['po4Val'] },
    { key: 'bil', ids: ['blVal','odBil'] },
    { key: 'lac', ids: ['odLac'] },
    { key: 'hb', ids: ['hmHb'] },
    { key: 'hct', ids: ['apHct'] },
    { key: 'plt', ids: ['odPlt','cgPlt1'] },
    { key: 'hr', ids: ['chHr','ecgHr','nwHr','apHr','grHr'] },
    { key: 'sbp', ids: ['chSbp','nwSbp','grSbp'] },
    { key: 'dbp', ids: ['chDbp'] },
    { key: 'temp', ids: ['apT'] },
    { key: 'rr', ids: ['apRr'] },
    { key: 'spo2', ids: ['rxSpo2','nwSpo2'] },
    { key: 'gcs', ids: ['apGcs'] },
  ];

  const ALL_PATIENT_KEYS = [
    'name','age','sex','weight','height',
    'na','k','cl','hco','ph','paco2','pao2','fio2','ca','mg','po4',
    'glu','hba1c','urea','scr','alb','bil','lac',
    'hb','hct','plt','hr','sbp','dbp','temp','rr','spo2','gcs',
  ];

  const FIELD_LABELS = {
    age: 'Tuổi', sex: 'Giới', weight: 'Cân nặng', height: 'Chiều cao',
    na: 'Na⁺', k: 'K⁺', cl: 'Cl⁻', hco: 'HCO₃⁻', ph: 'pH',
    paco2: 'PaCO₂', pao2: 'PaO₂', fio2: 'FiO₂', ca: 'Ca²⁺', mg: 'Mg²⁺', po4: 'Phosphat',
    glu: 'Glucose', hba1c: 'HbA1c', urea: 'Urea', scr: 'Creatinin', alb: 'Albumin',
    bil: 'Bilirubin', lac: 'Lactat', hb: 'Hb', hct: 'Hct', plt: 'Tiểu cầu',
    hr: 'HR', sbp: 'SBP', dbp: 'DBP', temp: 'Nhiệt độ', rr: 'Nhịp thở', spo2: 'SpO₂', gcs: 'GCS',
  };

  // Build reverse map: inputId -> fieldKey
  const INPUT_TO_KEY = {};
  FIELD_RULES.forEach((r) => r.ids.forEach((id) => { INPUT_TO_KEY[id] = r.key; }));

  let isAutoFilling = false;
  let syncTimer = null;

  function getStore() {
    const s = B.loadState();
    if (!Array.isArray(s.uxPatients)) s.uxPatients = [];
    if (!s.uxFavsInited && !Array.isArray(s.uxFavs)) {
      s.uxFavs = DEFAULT_FAVS.slice();
      s.uxFavsInited = true;
      B.saveState({ uxFavs: s.uxFavs, uxFavsInited: true });
    } else if (!Array.isArray(s.uxFavs)) {
      s.uxFavs = [];
    }
    if (!Array.isArray(s.uxRecent)) s.uxRecent = [];
    return s;
  }

  function saveStore(patch) {
    return B.saveState(patch);
  }

  function readAlphaPatients() {
    try {
      const raw = localStorage.getItem('iasupportdrdtd_v1');
      if (!raw) return [];
      const data = JSON.parse(raw) || {};
      const yr = Number(data.year) || new Date().getFullYear();
      const arr = Array.isArray(data.patients) ? data.patients : [];
      const s = getStore();
      const aHist = (s.alphaHistories && typeof s.alphaHistories === 'object') ? s.alphaHistories : {};
      return arr.map((p, idx) => {
        let ageVal = '';
        if (p.age !== '' && p.age != null && Number.isFinite(Number(p.age))) {
          const n = Number(p.age);
          ageVal = n > 1000 ? Math.max(0, yr - n) : n;
        } else if (p.birth && Number.isFinite(Number(p.birth))) {
          const n = Number(p.birth);
          ageVal = n > 1000 ? Math.max(0, yr - n) : n;
        }
        let scrUmol = '';
        if (p.scr !== '' && p.scr != null && Number.isFinite(Number(p.scr))) {
          const sc = Number(p.scr);
          scrUmol = (p.scrUnit === 'mg' || p.scrUnit === 'mg_dl') ? Math.round(sc * 88.4 * 10) / 10 : sc;
        }
        const rawSex = String(p.sex || '').toLowerCase();
        const sex = (rawSex === 'female' || rawSex === 'nu' || rawSex === 'nữ' || rawSex === 'f') ? 'female' : (rawSex === 'male' || rawSex === 'nam' || rawSex === 'm') ? 'male' : '';
        return {
          id: 'alpha:' + (p.id || idx),
          rawAlphaId: String(p.id || idx),
          isAlpha: true,
          name: (p.name && String(p.name).trim()) ? String(p.name).trim() : ('BN Alpha #' + (idx + 1)),
          age: ageVal !== '' ? String(ageVal) : '',
          sex,
          weight: p.weight != null ? String(p.weight) : '',
          height: p.height != null ? String(p.height) : '',
          na: p.na != null ? String(p.na) : '',
          hco: p.hco != null ? String(p.hco) : '',
          scr: scrUmol !== '' ? String(scrUmol) : '',
          k: p.k != null && p.k !== '' ? String(p.k) : '',
          cl: p.cl != null && p.cl !== '' ? String(p.cl) : '',
          ph: p.ph != null && p.ph !== '' ? String(p.ph) : '',
          paco2: p.paco2 != null && p.paco2 !== '' ? String(p.paco2) : '',
          pao2: p.pao2 != null && p.pao2 !== '' ? String(p.pao2) : '',
          fio2: p.fio2 != null && p.fio2 !== '' ? String(p.fio2) : '',
          ca: p.ca != null && p.ca !== '' ? String(p.ca) : '',
          mg: p.mg != null && p.mg !== '' ? String(p.mg) : '',
          po4: p.po4 != null && p.po4 !== '' ? String(p.po4) : '',
          glu: p.glu != null && p.glu !== '' ? String(p.glu) : '',
          hba1c: p.hba1c != null && p.hba1c !== '' ? String(p.hba1c) : '',
          urea: p.urea != null && p.urea !== '' ? String(p.urea) : '',
          alb: p.alb != null && p.alb !== '' ? String(p.alb) : '',
          bil: p.bil != null && p.bil !== '' ? String(p.bil) : '',
          lac: p.lac != null && p.lac !== '' ? String(p.lac) : '',
          hb: p.hb != null && p.hb !== '' ? String(p.hb) : '',
          hct: p.hct != null && p.hct !== '' ? String(p.hct) : '',
          plt: p.plt != null && p.plt !== '' ? String(p.plt) : '',
          hr: p.hr != null && p.hr !== '' ? String(p.hr) : '',
          sbp: p.sbp != null && p.sbp !== '' ? String(p.sbp) : '',
          dbp: p.dbp != null && p.dbp !== '' ? String(p.dbp) : '',
          temp: p.temp != null && p.temp !== '' ? String(p.temp) : '',
          rr: p.rr != null && p.rr !== '' ? String(p.rr) : '',
          spo2: p.spo2 != null && p.spo2 !== '' ? String(p.spo2) : '',
          gcs: p.gcs != null && p.gcs !== '' ? String(p.gcs) : '',
          history: Array.isArray(aHist[String(p.id || idx)]) ? aHist[String(p.id || idx)] : [],
        };
      });
    } catch (e) {
      return [];
    }
  }

  function getActivePatient() {
    const s = getStore();
    if (!s.uxActivePid) return null;
    if (String(s.uxActivePid).startsWith('alpha:')) {
      return readAlphaPatients().find((p) => p.id === s.uxActivePid) || null;
    }
    return s.uxPatients.find((p) => p.id === s.uxActivePid) || null;
  }

  function getToolMeta(id) {
    const t = (B.tools || []).find((x) => x.id === id);
    if (t) return { id: t.id, name: t.name, stt: t.stt || '' };
    const legacy = {
      corrna: { id: 'corrna', name: 'Hiệu chỉnh Na⁺ theo đường huyết', stt: '8' },
      agca: { id: 'agca', name: 'Anion Gap & Ca²⁺ hiệu chỉnh', stt: '5–7, 11' },
      osmo: { id: 'osmo', name: 'Osmolality & Osmolar Gap', stt: '9–10' },
      ckdepi: { id: 'ckdepi', name: 'eGFR CKD-EPI 2021', stt: '18' },
      steroid: { id: 'steroid', name: 'Chuyển đổi liều Corticoid', stt: 'Bổ sung' },
    };
    return legacy[id] || null;
  }

  function isFav(toolId) {
    if (!toolId) return false;
    return getStore().uxFavs.includes(toolId);
  }

  function toggleFav(toolId) {
    if (!toolId) return;
    const s = getStore();
    const list = Array.isArray(s.uxFavs) ? s.uxFavs.slice() : [];
    const idx = list.indexOf(toolId);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      // No limit — append/prepend freely
      list.unshift(toolId);
    }
    saveStore({ uxFavs: list, uxFavsInited: true });
    renderQuickStrips();
    applyFavFilterToGrid();
    decorateGridFavButtons();
    syncToolbarFavBtn();
    syncStageButtons(window.__uxLastToolId || toolId);
  }

  function pushRecent(toolId) {
    if (!toolId) return;
    const s = getStore();
    const next = [toolId, ...s.uxRecent.filter((id) => id !== toolId)].slice(0, 6);
    saveStore({ uxRecent: next });
    renderQuickStrips();
  }

  function autofillActiveTool(container) {
    const p = getActivePatient();
    if (!p || !container) return;
    isAutoFilling = true;
    let filled = 0;
    try {
    FIELD_RULES.forEach((rule) => {
      const val = p[rule.key];
      if (val === '' || val == null) return;
      rule.ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el || !container.contains(el)) return;
        if (el.tagName === 'SELECT') {
          if (rule.key === 'sex') {
            const target = String(val).toLowerCase();
            if (target === 'male' || target === 'female') {
              el.value = target;
              el.dispatchEvent(new Event('change', { bubbles: true }));
              el.dispatchEvent(new Event('input', { bubbles: true }));
              filled++;
            }
          }
          return;
        }
        el.value = String(val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
      });
    });
    if (filled > 0) {
      const toast = document.getElementById('uxFillNotice');
      if (toast) {
        toast.textContent = `✓ Đã tự điền ${filled} thông số từ hồ sơ "${p.name}"`;
        toast.classList.remove('hidden');
      }
    }
    } finally {
      setTimeout(() => { isAutoFilling = false; }, 60);
    }
  }

  function buildSummaryBadgesHtml(p) {
    if (!p) return '';
    return [
      p.sex === 'male' ? 'Nam' : p.sex === 'female' ? 'Nữ' : '',
      p.age ? `${p.age}t` : '',
      p.weight ? `${p.weight} kg` : '',
      p.height ? `${p.height} cm` : '',
      p.na ? `Na⁺ ${p.na}` : '',
      p.k ? `K⁺ ${p.k}` : '',
      p.cl ? `Cl⁻ ${p.cl}` : '',
      p.hco ? `HCO₃⁻ ${p.hco}` : '',
      p.ph ? `pH ${p.ph}` : '',
      p.paco2 ? `PaCO₂ ${p.paco2}` : '',
      p.pao2 ? `PaO₂ ${p.pao2}` : '',
      p.fio2 ? `FiO₂ ${p.fio2}%` : '',
      p.scr ? `Cr ${p.scr}` : '',
      p.urea ? `Urea ${p.urea}` : '',
      p.glu ? `Glu ${p.glu}` : '',
      p.hba1c ? `A1c ${p.hba1c}%` : '',
      p.alb ? `Alb ${p.alb}` : '',
      p.ca ? `Ca²⁺ ${p.ca}` : '',
      p.mg ? `Mg²⁺ ${p.mg}` : '',
      p.po4 ? `PO₄ ${p.po4}` : '',
      p.bil ? `Bil ${p.bil}` : '',
      p.lac ? `Lac ${p.lac}` : '',
      p.hb ? `Hb ${p.hb}` : '',
      p.hct ? `Hct ${p.hct}%` : '',
      p.plt ? `TC ${p.plt}` : '',
      p.hr ? `HR ${p.hr}` : '',
      p.sbp || p.dbp ? `HA ${p.sbp || '?'}/${p.dbp || '?'}` : '',
      p.temp ? `${p.temp}°C` : '',
      p.rr ? `NT ${p.rr}` : '',
      p.spo2 ? `SpO₂ ${p.spo2}%` : '',
      p.gcs ? `GCS ${p.gcs}` : '',
    ].filter(Boolean).map((t) => `<span class="ux-pbadge">${B.esc(t)}</span>`).join('');
  }

  function convertToCanonicalPatientValue(id, key, rawVal) {
    if (key === 'sex') return String(rawVal || '').toLowerCase();
    const n = parseFloat(String(rawVal).replace(',', '.'));
    if (!Number.isFinite(n)) return '';
    // Check inline unit switcher from mod-unit-switcher.js
    const uxSel = document.getElementById('uxUnit_' + id);
    if (uxSel && typeof B.num === 'function') {
      const baseV = B.num(id);
      if (baseV != null && Number.isFinite(baseV)) {
        // B.num returns base unit for the tool formula; convert if tool base differs from patient canonical unit
        if (id === 'abgAlb' || id === 'bAlbVal') return B.fmt(baseV * 10, 1).replace(',', '.');
        if (id === 'mlBil') return B.fmt(baseV * 17.1, 1).replace(',', '.');
        return String(Math.round(baseV * 100) / 100);
      }
    }
    // Native standalone unit selects
    if (key === 'scr') {
      const pair = { cgScr: 'cgU', akiCur: 'akiUnit', bcCr: 'bcCrU', bCkdScr: 'bCkdUnit' }[id];
      const sel = pair ? document.getElementById(pair) : null;
      if (sel && sel.value === 'mg') return String(Math.round(n * 88.4 * 10) / 10);
    }
    if (key === 'glu') {
      const pair = { bGluVal: 'bGluUnit', bOsGlu: 'bOsGluU' }[id];
      const sel = pair ? document.getElementById(pair) : null;
      if (sel && sel.value === 'mg') return String(Math.round((n / 18.02) * 100) / 100);
    }
    if (key === 'alb' && (id === 'bAlbVal' || id === 'abgAlb')) {
      const sel = id === 'bAlbVal' ? document.getElementById('bAlbUnit') : null;
      if (!sel || sel.value === 'gdl') return String(Math.round(n * 10 * 10) / 10);
    }
    if (key === 'ca' && id === 'bCaVal') {
      const sel = document.getElementById('bCaUnit');
      if (sel && sel.value === 'mg') return String(Math.round((n / 4.0) * 100) / 100);
    }
    if (key === 'po4' && id === 'po4Val') {
      const sel = document.getElementById('po4Unit');
      if (sel && sel.value === 'mg') return String(Math.round((n / 3.1) * 100) / 100);
    }
    return String(n);
  }

  function installTwoWaySync() {
    const beta = document.getElementById('beta');
    if (!beta || beta.dataset.uxTwoWayBound === '1') return;
    beta.dataset.uxTwoWayBound = '1';

    const handler = (e) => {
      if (isAutoFilling) return;
      const el = e.target;
      if (!el || !el.id) return;
      // Ignore patient bar/editor itself
      if (el.closest('#uxPatientBar')) return;
      const key = INPUT_TO_KEY[el.id];
      if (!key) return;

      const cur = getActivePatient();
      // Only auto-update Beta patients! Alpha is strictly read-only.
      if (!cur || cur.isAlpha) return;

      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        const val = el.value === '' ? '' : convertToCanonicalPatientValue(el.id, key, el.value);
        const st = getStore();
        const target = st.uxPatients.find((x) => x.id === cur.id);
        if (!target) return;
        target[key] = val;
        saveStore({ uxPatients: st.uxPatients });

        // Update summary badges live without re-rendering input/focus
        const badgesBox = document.querySelector('#uxPatientBar .ux-pbar-badges');
        if (badgesBox) {
          badgesBox.innerHTML = buildSummaryBadgesHtml(target) || '<span class="ux-muted">Bấm "✎ Sửa chỉ số" để nhập tuổi, cân nặng, Na⁺, Cr...</span>';
        }
        const notice = document.getElementById('uxFillNotice');
        if (notice) {
          notice.textContent = `✓ Đã tự cập nhật ${FIELD_LABELS[key] || key} vào "${target.name}"`;
          notice.classList.remove('hidden');
        }
      }, 280);
    };

    beta.addEventListener('input', handler);
    beta.addEventListener('change', handler);
  }

  function saveCurrentResultToPatient(toolId) {
    const p = getActivePatient();
    if (!p) {
      alert('Hãy chọn hoặc tạo 1 hồ sơ bệnh nhân Beta ở thanh trên cùng trước khi lưu kết quả.');
      return;
    }
    const meta = getToolMeta(toolId);
    const stage = document.getElementById('blibStage');
    const out = stage?.querySelector('.beta-panel:not(.hidden) .beta-big') || stage?.querySelector('.beta-panel:not(.hidden) .beta-out');
    const summary = out ? out.textContent.replace(/\s+/g, ' ').trim().slice(0, 260) : '';
    if (!summary) {
      alert('Chưa có kết quả tính toán để lưu.');
      return;
    }
    const s = getStore();
    const entry = {
      time: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }),
      toolId,
      toolName: meta ? meta.name : toolId,
      result: summary,
    };
    if (p.isAlpha) {
      const aHist = (s.alphaHistories && typeof s.alphaHistories === 'object') ? Object.assign({}, s.alphaHistories) : {};
      const key = p.rawAlphaId;
      aHist[key] = [entry, ...(Array.isArray(aHist[key]) ? aHist[key] : [])].slice(0, 50);
      saveStore({ alphaHistories: aHist });
    } else {
      const target = s.uxPatients.find((x) => x.id === p.id);
      if (!target) return;
      target.history = [entry, ...(Array.isArray(target.history) ? target.history : [])].slice(0, 50);
      saveStore({ uxPatients: s.uxPatients });
    }
    renderPatientBar();
    const btn = document.getElementById('uxSaveResBtn');
    if (btn) {
      const old = btn.textContent;
      btn.textContent = '✓ Đã lưu vào hồ sơ';
      setTimeout(() => { if (btn.isConnected) btn.textContent = old; }, 1400);
    }
  }

  function syncToolbarFavBtn() {
    const btn = document.getElementById('uxToolbarFavBtn');
    if (!btn) return;
    const cnt = getStore().uxFavs.length;
    btn.textContent = favFilterOn ? `★ Yêu thích (${cnt}) · Đang lọc` : `☆ Yêu thích (${cnt})`;
    btn.classList.toggle('is-active', favFilterOn);
  }

  function applyFavFilterToGrid() {
    const favs = getStore().uxFavs;
    const cards = Array.from(document.querySelectorAll('#blibGrid .blib-card[data-blib-open]'));
    let visibleCount = 0;
    cards.forEach((card) => {
      const id = card.dataset.blibOpen;
      const show = !favFilterOn || favs.includes(id);
      card.classList.toggle('hidden', !show);
      if (show) visibleCount++;
    });

    const grid = document.getElementById('blibGrid');
    let emptyEl = document.getElementById('uxFavEmptyNote');
    if (favFilterOn && visibleCount === 0 && grid) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.id = 'uxFavEmptyNote';
        emptyEl.className = 'blib-empty';
        grid.appendChild(emptyEl);
      }
      emptyEl.textContent = 'Chưa có công cụ Yêu thích nào khớp bộ lọc. Hãy bấm ☆ trên thẻ công cụ để ghim.';
      emptyEl.classList.remove('hidden');
    } else if (emptyEl) {
      emptyEl.classList.add('hidden');
    }
  }

  function renderQuickStrips() {
    const host = document.getElementById('uxQuickStrips');
    if (!host) return;
    const s = getStore();
    const favList = s.uxFavs.map(getToolMeta).filter(Boolean);
    const favChips = favList
      .map((m) => `<span class="ux-chip-wrap"><button type="button" class="ux-chip" data-ux-open="${B.esc(m.id)}">★ ${B.esc(m.name)}</button><button type="button" class="ux-chip-x" data-ux-unfav="${B.esc(m.id)}" title="Bỏ ghim">×</button></span>`)
      .join('');
    const recChips = s.uxRecent
      .map(getToolMeta)
      .filter(Boolean)
      .map((m) => `<button type="button" class="ux-chip ux-chip-rec" data-ux-open="${B.esc(m.id)}">${B.esc(m.name)}</button>`)
      .join('');

    host.innerHTML = `
      <div class="ux-strip-row" style="justify-content:space-between;align-items:center;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="beta-mini-btn ux-toggle-fav-btn ${favExpanded ? 'is-open' : ''}" id="uxToggleFavDrawer">
            ${favExpanded ? '▾' : '▸'} ★ Yêu thích (${favList.length})
          </button>
          <span class="ux-muted">${favExpanded ? 'Hiển thị toàn bộ công cụ đã ghim (không giới hạn số lượng)' : 'Bấm để xem toàn bộ danh sách Yêu thích'}</span>
        </div>
      </div>
      ${favExpanded ? `<div class="ux-strip-list" style="margin-top:8px;">${favChips || '<span class="ux-muted">Chưa ghim công cụ nào. Bấm ☆ trên thẻ công cụ hoặc nút Ghim bên trong công cụ để thêm.</span>'}</div>` : ''}
      ${recChips ? `<div class="ux-strip-row" style="margin-top:8px;">
        <span class="ux-strip-lbl ux-rec-lbl">🕘 Vừa dùng:</span>
        <div class="ux-strip-list">${recChips}</div>
      </div>` : ''}
    `;

    document.getElementById('uxToggleFavDrawer')?.addEventListener('click', () => {
      favExpanded = !favExpanded;
      renderQuickStrips();
    });
    host.querySelectorAll('[data-ux-unfav]').forEach((xb) => {
      xb.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFav(xb.dataset.uxUnfav);
      });
    });
  }

  function decorateGridFavButtons() {
    const favs = getStore().uxFavs;
    document.querySelectorAll('#blibGrid .blib-card[data-blib-open]').forEach((card) => {
      const id = card.dataset.blibOpen;
      let btn = card.querySelector('.ux-card-fav');
      const f = favs.includes(id);
      if (!btn) {
        btn = document.createElement('span');
        btn.className = 'ux-card-fav';
        btn.setAttribute('role', 'button');
        btn.setAttribute('title', f ? 'Bỏ khỏi Yêu thích' : 'Thêm vào Yêu thích');
        btn.dataset.uxCardFav = id;
        const top = card.querySelector('.blib-card-top');
        if (top) top.appendChild(btn);
      }
      btn.textContent = f ? '★' : '☆';
      btn.setAttribute('title', f ? 'Bỏ khỏi Yêu thích' : 'Thêm vào Yêu thích');
      btn.classList.toggle('is-fav', f);
    });
  }

  function syncStageButtons(toolId) {
    const favBtn = document.getElementById('uxStageFavBtn');
    const id = toolId || currentToolId();
    if (favBtn && id) {
      const f = isFav(id);
      favBtn.textContent = f ? '★ Đã ghim (bỏ ghim)' : '☆ Ghim Yêu thích';
      favBtn.classList.toggle('is-pinned', f);
    }
    const saveBtn = document.getElementById('uxSaveResBtn');
    if (saveBtn) {
      const p = getActivePatient();
      saveBtn.textContent = p ? `💾 Lưu cho "${p.name}"` : '💾 Lưu vào hồ sơ';
    }
  }

  function renderPatientBar() {
    const bar = document.getElementById('uxPatientBar');
    if (!bar) return;
    const s = getStore();
    const p = getActivePatient();
    const alphaList = readAlphaPatients();
    const alphaOpts = alphaList.length
      ? `<optgroup label="Bệnh nhân Alpha (chỉ đọc)">${alphaList.map((x) => `<option value="${B.esc(x.id)}" ${p && p.id === x.id ? 'selected' : ''}>[Alpha] ${B.esc(x.name)}${x.age ? ` (${x.age}t)` : ''}</option>`).join('')}</optgroup>`
      : '';
    const betaOpts = s.uxPatients.length
      ? `<optgroup label="Bệnh nhân Beta">${s.uxPatients.map((x) => `<option value="${B.esc(x.id)}" ${p && p.id === x.id ? 'selected' : ''}>[Beta] ${B.esc(x.name)}${x.age ? ` (${x.age}t)` : ''}</option>`).join('')}</optgroup>`
      : '';
    const opts = `<option value="">— Chọn bệnh nhân (Alpha hoặc Beta) —</option>${alphaOpts}${betaOpts}`;

    const summaryBadges = buildSummaryBadgesHtml(p);

    const histCount = p && Array.isArray(p.history) ? p.history.length : 0;

    bar.innerHTML = `
      <div class="ux-pbar-top">
        <div class="ux-pbar-left">
          <span class="ux-pbar-title">👤 Hồ sơ dùng chung (Beta):</span>
          <select id="uxPatSelect" class="ux-pselect">${opts}</select>
        </div>
        <div class="ux-pbar-actions">
          <button type="button" class="beta-mini-btn" id="uxPatRefreshBtn" title="Làm mới danh sách bệnh nhân Alpha">↻</button>
          <button type="button" class="beta-mini-btn" id="uxPatNewBtn">+ BN Beta</button>
          ${p && !p.isAlpha ? `<button type="button" class="beta-mini-btn" id="uxPatEditBtn">✎ Sửa chỉ số</button>` : ''}
          ${p && p.isAlpha ? `<span class="blib-badge blib-b-alpha">Alpha · Chỉ đọc</span>` : ''}
          ${p ? `<button type="button" class="beta-mini-btn" id="uxPatHistBtn">📋 Lịch sử (${histCount})</button>` : ''}
          ${p && !p.isAlpha ? `<button type="button" class="beta-mini-btn" id="uxPatDelBtn">🗑</button>` : ''}
        </div>
      </div>
      ${p ? `<div class="ux-pbar-badges">${summaryBadges || '<span class="ux-muted">Bấm "✎ Sửa chỉ số" để nhập tuổi, cân nặng, Na⁺, Cr... dùng chung cho mọi công cụ</span>'}</div>` : ''}
      <div id="uxPatEditor" class="ux-peditor hidden"></div>
      <div id="uxPatHistory" class="ux-phist hidden"></div>
    `;

    document.getElementById('uxPatSelect')?.addEventListener('change', (e) => {
      saveStore({ uxActivePid: e.target.value || null });
      renderPatientBar();
      const activeTool = document.getElementById('blibStage');
      if (activeTool && !activeTool.classList.contains('hidden')) {
        autofillActiveTool(activeTool);
        syncStageButtons(window.__uxLastToolId);
      }
    });

    document.getElementById('uxPatRefreshBtn')?.addEventListener('click', () => renderPatientBar());
    document.getElementById('uxPatNewBtn')?.addEventListener('click', () => {
      const id = 'bp_' + Date.now();
      const st = getStore();
      const np = { id, name: 'BN Beta #' + (st.uxPatients.length + 1), sex: 'male', history: [] };
      st.uxPatients.unshift(np);
      saveStore({ uxPatients: st.uxPatients, uxActivePid: id });
      renderPatientBar();
      openPatientEditor(np);
    });

    document.getElementById('uxPatEditBtn')?.addEventListener('click', () => {
      const ed = document.getElementById('uxPatEditor');
      if (!ed) return;
      if (!ed.classList.contains('hidden')) { ed.classList.add('hidden'); return; }
      openPatientEditor(getActivePatient());
    });

    document.getElementById('uxPatHistBtn')?.addEventListener('click', () => {
      const box = document.getElementById('uxPatHistory');
      if (!box) return;
      if (!box.classList.contains('hidden')) { box.classList.add('hidden'); return; }
      document.getElementById('uxPatEditor')?.classList.add('hidden');
      const cur = getActivePatient();
      const list = (cur && Array.isArray(cur.history)) ? cur.history : [];
      box.classList.remove('hidden');
      if (!list.length) {
        box.innerHTML = `<div class="ux-muted">Chưa có kết quả nào được lưu cho bệnh nhân này. Mở bất kỳ công cụ nào và bấm <strong>💾 Lưu vào hồ sơ</strong>.</div>`;
        return;
      }
      const copyTxt = list.map((h) => `[${h.time}] ${h.toolName}: ${h.result}`).join('\n');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;flex-wrap:wrap;">
          <strong>Lịch sử tính toán (${list.length}) — ${B.esc(cur.name)}</strong>
          <div style="display:flex;gap:6px;">
            ${B.copyBtn(copyTxt)}
            <button type="button" class="beta-mini-btn" id="uxHistClearBtn">Xóa lịch sử</button>
          </div>
        </div>
        ${list.map((h) => `<div class="ux-hist-item"><strong>${B.esc(h.time)}</strong> · <em>${B.esc(h.toolName)}</em>: ${B.esc(h.result)}</div>`).join('')}
      `;
      document.getElementById('uxHistClearBtn')?.addEventListener('click', () => {
        const st = getStore();
        if (cur.isAlpha) {
          const aHist = (st.alphaHistories && typeof st.alphaHistories === 'object') ? Object.assign({}, st.alphaHistories) : {};
          aHist[cur.rawAlphaId] = [];
          saveStore({ alphaHistories: aHist });
        } else {
          const t = st.uxPatients.find((x) => x.id === cur.id);
          if (t) t.history = [];
          saveStore({ uxPatients: st.uxPatients });
        }
        renderPatientBar();
      });
    });

    document.getElementById('uxPatDelBtn')?.addEventListener('click', () => {
      const cur = getActivePatient();
      if (!cur) return;
      if (!confirm(`Xóa hồ sơ Beta "${cur.name}"?`)) return;
      const st = getStore();
      const next = st.uxPatients.filter((x) => x.id !== cur.id);
      saveStore({ uxPatients: next, uxActivePid: next[0]?.id || null });
      renderPatientBar();
    });
  }

  function openPatientEditor(p) {
    if (!p) return;
    document.getElementById('uxPatHistory')?.classList.add('hidden');
    const ed = document.getElementById('uxPatEditor');
    if (!ed) return;
    ed.classList.remove('hidden');
    ed.innerHTML = `
      <div class="ux-ed-sec">Hành chính &amp; Nhân trắc</div>
      <div class="ux-ed-grid">
        <div class="field"><label>Tên / Mã bệnh nhân</label><input id="uxF_name" type="text" value="${B.esc(p.name || '')}"></div>
        <div class="field"><label>Tuổi (năm)</label><input id="uxF_age" type="number" value="${B.esc(p.age ?? '')}"></div>
        <div class="field"><label>Giới tính</label><select id="uxF_sex"><option value="male" ${p.sex==='male'?'selected':''}>Nam</option><option value="female" ${p.sex==='female'?'selected':''}>Nữ</option></select></div>
        <div class="field"><label>Cân nặng (kg)</label><input id="uxF_weight" type="number" step="0.1" value="${B.esc(p.weight ?? '')}"></div>
        <div class="field"><label>Chiều cao (cm)</label><input id="uxF_height" type="number" step="0.5" value="${B.esc(p.height ?? '')}"></div>
      </div>
      <div class="ux-ed-sec">Điện giải &amp; Khí máu</div>
      <div class="ux-ed-grid">
        <div class="field"><label>Na⁺ (mmol/L)</label><input id="uxF_na" type="number" step="0.1" value="${B.esc(p.na ?? '')}"></div>
        <div class="field"><label>K⁺ (mmol/L)</label><input id="uxF_k" type="number" step="0.05" value="${B.esc(p.k ?? '')}"></div>
        <div class="field"><label>Cl⁻ (mmol/L)</label><input id="uxF_cl" type="number" step="0.1" value="${B.esc(p.cl ?? '')}"></div>
        <div class="field"><label>HCO₃⁻ (mmol/L)</label><input id="uxF_hco" type="number" step="0.1" value="${B.esc(p.hco ?? '')}"></div>
        <div class="field"><label>pH máu</label><input id="uxF_ph" type="number" step="0.01" value="${B.esc(p.ph ?? '')}"></div>
        <div class="field"><label>PaCO₂ (mmHg)</label><input id="uxF_paco2" type="number" step="0.1" value="${B.esc(p.paco2 ?? '')}"></div>
        <div class="field"><label>PaO₂ (mmHg)</label><input id="uxF_pao2" type="number" step="0.1" value="${B.esc(p.pao2 ?? '')}"></div>
        <div class="field"><label>FiO₂ (%)</label><input id="uxF_fio2" type="number" step="1" value="${B.esc(p.fio2 ?? '')}"></div>
        <div class="field"><label>Ca²⁺ (mmol/L)</label><input id="uxF_ca" type="number" step="0.01" value="${B.esc(p.ca ?? '')}"></div>
        <div class="field"><label>Mg²⁺ (mmol/L)</label><input id="uxF_mg" type="number" step="0.01" value="${B.esc(p.mg ?? '')}"></div>
        <div class="field"><label>Phosphat (mmol/L)</label><input id="uxF_po4" type="number" step="0.01" value="${B.esc(p.po4 ?? '')}"></div>
      </div>
      <div class="ux-ed-sec">Sinh hóa – Thận – Gan</div>
      <div class="ux-ed-grid">
        <div class="field"><label>Glucose (mmol/L)</label><input id="uxF_glu" type="number" step="0.1" value="${B.esc(p.glu ?? '')}"></div>
        <div class="field"><label>HbA1c (%)</label><input id="uxF_hba1c" type="number" step="0.1" value="${B.esc(p.hba1c ?? '')}"></div>
        <div class="field"><label>Urea (mmol/L)</label><input id="uxF_urea" type="number" step="0.1" value="${B.esc(p.urea ?? '')}"></div>
        <div class="field"><label>Creatinin (μmol/L)</label><input id="uxF_scr" type="number" step="1" value="${B.esc(p.scr ?? '')}"></div>
        <div class="field"><label>Albumin (g/L)</label><input id="uxF_alb" type="number" step="0.1" value="${B.esc(p.alb ?? '')}"></div>
        <div class="field"><label>Bilirubin (μmol/L)</label><input id="uxF_bil" type="number" step="0.1" value="${B.esc(p.bil ?? '')}"></div>
        <div class="field"><label>Lactat (mmol/L)</label><input id="uxF_lac" type="number" step="0.1" value="${B.esc(p.lac ?? '')}"></div>
      </div>
      <div class="ux-ed-sec">Huyết học &amp; Sinh hiệu</div>
      <div class="ux-ed-grid">
        <div class="field"><label>Hb (g/dL)</label><input id="uxF_hb" type="number" step="0.1" value="${B.esc(p.hb ?? '')}"></div>
        <div class="field"><label>Hct (%)</label><input id="uxF_hct" type="number" step="0.1" value="${B.esc(p.hct ?? '')}"></div>
        <div class="field"><label>Tiểu cầu (G/L)</label><input id="uxF_plt" type="number" step="1" value="${B.esc(p.plt ?? '')}"></div>
        <div class="field"><label>Mạch HR (/phút)</label><input id="uxF_hr" type="number" step="1" value="${B.esc(p.hr ?? '')}"></div>
        <div class="field"><label>SBP (mmHg)</label><input id="uxF_sbp" type="number" step="1" value="${B.esc(p.sbp ?? '')}"></div>
        <div class="field"><label>DBP (mmHg)</label><input id="uxF_dbp" type="number" step="1" value="${B.esc(p.dbp ?? '')}"></div>
        <div class="field"><label>Nhiệt độ (°C)</label><input id="uxF_temp" type="number" step="0.1" value="${B.esc(p.temp ?? '')}"></div>
        <div class="field"><label>Nhịp thở (/phút)</label><input id="uxF_rr" type="number" step="1" value="${B.esc(p.rr ?? '')}"></div>
        <div class="field"><label>SpO₂ (%)</label><input id="uxF_spo2" type="number" step="1" value="${B.esc(p.spo2 ?? '')}"></div>
        <div class="field"><label>GCS (3–15)</label><input id="uxF_gcs" type="number" min="3" max="15" step="1" value="${B.esc(p.gcs ?? '')}"></div>
      </div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button type="button" class="beta-mini-btn" id="uxSavePatBtn">✓ Lưu &amp; áp dụng cho mọi công cụ</button>
        <button type="button" class="beta-mini-btn" id="uxCancelPatBtn">Đóng</button>
      </div>
    `;
    document.getElementById('uxCancelPatBtn')?.addEventListener('click', () => ed.classList.add('hidden'));
    document.getElementById('uxSavePatBtn')?.addEventListener('click', () => {
      const st = getStore();
      const target = st.uxPatients.find((x) => x.id === p.id);
      if (!target) return;
      ALL_PATIENT_KEYS.forEach((k) => {
        const el = document.getElementById('uxF_' + k);
        if (el) target[k] = el.value.trim();
      });
      if (!target.name) target.name = 'BN Beta';
      saveStore({ uxPatients: st.uxPatients, uxActivePid: target.id });
      renderPatientBar();
      const stage = document.getElementById('blibStage');
      if (stage && !stage.classList.contains('hidden')) autofillActiveTool(stage);
    });
  }

  function injectUxCss() {
    if (document.getElementById('ia-ux-css')) return;
    const style = document.createElement('style');
    style.id = 'ia-ux-css';
    style.textContent = `
      .ux-pbar{margin-bottom:12px;padding:11px 13px;border-radius:12px;border:1px solid rgba(56,189,248,.35);background:rgba(15,23,42,.82);}
      .ux-pbar-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;}
      .ux-pbar-left{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:220px;}
      .ux-pbar-title{font-size:12.5px;font-weight:700;color:#bae6fd;white-space:nowrap;}
      .ux-pselect{padding:6px 10px;border-radius:8px;border:1px solid rgba(148,163,184,.35);background:#0b1220;color:#f8fafc;font-size:12.5px;min-width:190px;}
      .ux-pbar-actions{display:flex;gap:6px;flex-wrap:wrap;}
      .ux-ed-sec{font-size:11.5px;font-weight:700;color:#7dd3fc;margin:10px 0 6px;padding-bottom:3px;border-bottom:1px solid rgba(56,189,248,.22);}
      .ux-ed-sec:first-child{margin-top:2px;}
      .ux-pbar-badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;}
      .ux-pbadge{font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(56,189,248,.14);border:1px solid rgba(56,189,248,.28);color:#e0f2fe;font-weight:600;}
      .ux-peditor,.ux-phist{margin-top:10px;padding-top:10px;border-top:1px dashed rgba(148,163,184,.25);}
      .ux-ed-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;}
      .ux-hist-item{font-size:12px;line-height:1.45;padding:5px 0;border-bottom:1px solid rgba(148,163,184,.12);color:#e2e8f0;}
      .ux-quick{margin-bottom:12px;padding:10px 12px;border-radius:12px;border:1px solid rgba(148,163,184,.22);background:rgba(15,23,42,.62);}
      .ux-strip-row{display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap;}
      .ux-strip-lbl{font-size:12px;font-weight:700;color:#fde68a;white-space:nowrap;padding-top:4px;}
      .ux-rec-lbl{color:#94a3b8;}
      .ux-strip-list{display:flex;flex-wrap:wrap;gap:6px;flex:1;}
      .ux-chip-wrap{display:inline-flex;align-items:center;border-radius:999px;border:1px solid rgba(250,204,21,.35);background:rgba(250,204,21,.10);overflow:hidden;}
      .ux-chip{border:0;background:transparent;color:#fef3c7;padding:4px 9px;font-size:11.5px;font-weight:600;cursor:pointer;}
      .ux-chip:hover{background:rgba(250,204,21,.18);}
      .ux-chip-x{border:0;background:transparent;color:#fde68a;padding:4px 7px 4px 2px;font-size:13px;line-height:1;cursor:pointer;}
      .ux-chip-x:hover{color:#fda4af;}
      .ux-chip-rec{border:1px solid rgba(148,163,184,.35);background:rgba(148,163,184,.12);color:#e2e8f0;border-radius:999px;}
      .ux-chip-rec:hover{background:rgba(148,163,184,.22);}
      .ux-card-fav{font-size:16px;line-height:1;padding:2px 6px;border-radius:6px;color:#64748b;cursor:pointer;}
      .ux-card-fav.is-fav{color:#facc15;}
      .ux-card-fav:hover{background:rgba(250,204,21,.18);}
      .ux-toolbar-fav{padding:9px 12px;border-radius:10px;border:1px solid rgba(250,204,21,.38);background:#0f172a;color:#fde68a;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap;}
      .ux-toolbar-fav.is-active{background:rgba(250,204,21,.22);border-color:#facc15;color:#fef9c3;}
      .ux-toggle-fav-btn.is-open{border-color:#facc15 !important;color:#fde68a !important;}
      #uxStageFavBtn.is-pinned{border-color:#facc15 !important;color:#fde68a !important;background:rgba(250,204,21,.16) !important;}
      .ux-fill-notice{font-size:11.5px;color:#86efac;margin-bottom:8px;}
      .ux-muted{font-size:12px;color:#94a3b8;}
    `;
    document.head.appendChild(style);
  }

  function currentToolId() {
    return (typeof B.getActiveToolId === 'function' ? B.getActiveToolId() : null) || window.__uxLastToolId || null;
  }

  B.isFav = isFav;
  B.onRender = function () {
    applyFavFilterToGrid();
    syncToolbarFavBtn();
  };
  B.onOpen = function (toolId) {
    window.__uxLastToolId = toolId || null;
    const notice = document.getElementById('uxFillNotice');
    if (notice) notice.classList.add('hidden');
    if (toolId) {
      pushRecent(toolId);
      syncStageButtons(toolId);
      const stage = document.getElementById('blibStage');
      if (stage) setTimeout(() => autofillActiveTool(stage), 30);
    }
  };

  function mountUx() {
    const betaRoot = document.getElementById('beta');
    const calc = betaRoot?.querySelector('.calc');
    const explorer = document.getElementById('blibExplorer');
    const stage = document.getElementById('blibStage');
    if (!calc || !explorer || !stage || document.getElementById('uxPatientBar')) return;

    injectUxCss();

    // 1. Insert Active Patient Bar right above explorer & stage
    const pBar = document.createElement('div');
    pBar.id = 'uxPatientBar';
    pBar.className = 'ux-pbar';
    calc.insertBefore(pBar, explorer);

    // 2. Insert Favorites & Recent strip at top of explorer (Favorites collapsed by default)
    const quick = document.createElement('div');
    quick.id = 'uxQuickStrips';
    quick.className = 'ux-quick';
    explorer.insertBefore(quick, explorer.firstChild);

    // 3. Add Favorite filter star button right in the filter toolbar (.blib-toolbar)
    const toolbar = explorer.querySelector('.blib-toolbar');
    if (toolbar && !document.getElementById('uxToolbarFavBtn')) {
      const fBtn = document.createElement('button');
      fBtn.type = 'button';
      fBtn.id = 'uxToolbarFavBtn';
      fBtn.className = 'ux-toolbar-fav';
      fBtn.addEventListener('click', () => {
        favFilterOn = !favFilterOn;
        syncToolbarFavBtn();
        applyFavFilterToGrid();
      });
      toolbar.appendChild(fBtn);
    }

    // 4. Add Favorite + Save-to-Patient buttons inside stage bar with DIRECT click listeners
    const stageBar = stage.querySelector('.blib-stage-bar');
    if (stageBar && !document.getElementById('uxStageFavBtn')) {
      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
      actions.innerHTML = `
        <button type="button" class="beta-mini-btn" id="uxStageFavBtn">☆ Ghim Yêu thích</button>
        <button type="button" class="beta-mini-btn" id="uxSaveResBtn">💾 Lưu vào hồ sơ</button>
      `;
      stageBar.appendChild(actions);

      document.getElementById('uxStageFavBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = currentToolId(); if (id) toggleFav(id);
      });

      document.getElementById('uxSaveResBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        saveCurrentResultToPatient(currentToolId());
      });

      const notice = document.createElement('div');
      notice.id = 'uxFillNotice';
      notice.className = 'ux-fill-notice hidden';
      stage.insertBefore(notice, stageBar.nextSibling);
    }

    // Wrap B.open to track recent, sync buttons & auto-fill from active Beta patient
    const origOpen = B.open;
    B.open = function (toolId) {
      window.__uxLastToolId = toolId || null;
      const res = origOpen.call(B, toolId);
      const notice = document.getElementById('uxFillNotice');
      if (notice) notice.classList.add('hidden');
      if (toolId) {
        pushRecent(toolId);
        syncStageButtons(toolId);
        setTimeout(() => autofillActiveTool(stage), 30);
      } else {
        renderPatientBar();
        decorateGridFavButtons();
        applyFavFilterToGrid();
        syncToolbarFavBtn();
        renderQuickStrips();
      }
      return res;
    };

    // Wrap B.refresh to keep star icons & favorite filter in sync when filtering/searching
    const origRefresh = B.refresh;
    B.refresh = function () {
      const res = origRefresh.call(B);
      decorateGridFavButtons();
      applyFavFilterToGrid();
      syncToolbarFavBtn();
      return res;
    };

    // Delegate clicks ONLY for card star toggle, quick unpin '×', and quick open chips
    betaRoot.addEventListener('click', (e) => {
      const cardFav = e.target.closest?.('[data-ux-card-fav]');
      if (cardFav) {
        e.preventDefault();
        e.stopPropagation();
        toggleFav(cardFav.dataset.uxCardFav);
        return;
      }

      const qOpen = e.target.closest?.('[data-ux-open]');
      if (qOpen) {
        B.open(qOpen.dataset.uxOpen);
      }
    }, true);

    installTwoWaySync();
    renderPatientBar();
    renderQuickStrips();
    if (typeof B.refresh === 'function') B.refresh();
    decorateGridFavButtons();
    applyFavFilterToGrid();
    syncToolbarFavBtn();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mountUx, 20));
  } else {
    setTimeout(mountUx, 20);
  }
})();
