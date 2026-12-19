/* iASupportDrDTT Beta v2.4.3: Inline Unit Switcher + Native Unit Merge (106 tools incl. 5 Legacy Beta) + Straight Grid Alignment
 * - Gắn ô chọn đơn vị gọn ngay kế bên các thông số có ≥2 đơn vị thường gặp (kể cả UACR/UPCR, Hb, Lactat...).
 * - Gộp toàn bộ các ô "Đơn vị ..." tách dòng có sẵn (6 công cụ động + 4 công cụ Beta cũ) vào thẳng bên phải ô nhập.
 * - Căn thẳng hàng tuyệt đối: trong mỗi .grid có ít nhất 1 ô chọn đơn vị, các ô thông số còn lại (không có 2 đơn vị)
 *   cũng chừa khoảng trống bên phải bằng đúng bề rộng ô đơn vị (96px) để mép phải các ô nhập thẳng hàng trên–dưới.
 */
(function () {
  'use strict';
  const B = window.IABeta;
  if (!B) return;

  // Conversion definitions: convert any unit <-> canonical base unit
  const GROUPS = {
    scr: {
      units: [
        { k: 'umol', label: 'μmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mg', label: 'mg/dL', toBase: (v) => v * 88.4, fromBase: (v) => v / 88.4 },
      ],
    },
    ucr: {
      units: [
        { k: 'mmol', label: 'mmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mgdl', label: 'mg/dL', toBase: (v) => v / 11.312, fromBase: (v) => v * 11.312 },
        { k: 'umol', label: 'μmol/L', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      ],
    },
    ualb: {
      units: [
        { k: 'mgl', label: 'mg/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mgdl', label: 'mg/dL', toBase: (v) => v * 10, fromBase: (v) => v / 10 },
      ],
    },
    uprot: {
      units: [
        { k: 'mgdl', label: 'mg/dL', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mgl', label: 'mg/L', toBase: (v) => v / 10, fromBase: (v) => v * 10 },
        { k: 'gl', label: 'g/L', toBase: (v) => v * 100, fromBase: (v) => v / 100 },
      ],
    },
    glu: {
      units: [
        { k: 'mmol', label: 'mmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mg', label: 'mg/dL', toBase: (v) => v / 18.02, fromBase: (v) => v * 18.02 },
      ],
    },
    urea: {
      units: [
        { k: 'urea_mmol', label: 'Urea mmol', toBase: (v) => v, fromBase: (v) => v },
        { k: 'bun_mg', label: 'BUN mg', toBase: (v) => v / 2.801, fromBase: (v) => v * 2.801 },
        { k: 'urea_mg', label: 'Urea mg', toBase: (v) => v / 6.006, fromBase: (v) => v * 6.006 },
      ],
    },
    alb: {
      units: [
        { k: 'gl', label: 'g/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'gdl', label: 'g/dL', toBase: (v) => v * 10, fromBase: (v) => v / 10 },
      ],
    },
    bil: {
      units: [
        { k: 'umol', label: 'μmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mg', label: 'mg/dL', toBase: (v) => v * 17.1, fromBase: (v) => v / 17.1 },
      ],
    },
    ca: {
      units: [
        { k: 'mmol', label: 'mmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mg', label: 'mg/dL', toBase: (v) => v / 4.0, fromBase: (v) => v * 4.0 },
      ],
    },
    mg: {
      units: [
        { k: 'mmol', label: 'mmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mg', label: 'mg/dL', toBase: (v) => v / 2.43, fromBase: (v) => v * 2.43 },
      ],
    },
    hb: {
      units: [
        { k: 'gdl', label: 'g/dL', toBase: (v) => v, fromBase: (v) => v },
        { k: 'gl', label: 'g/L', toBase: (v) => v / 10, fromBase: (v) => v * 10 },
      ],
    },
    lac: {
      units: [
        { k: 'mmol', label: 'mmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mgdl', label: 'mg/dL', toBase: (v) => v / 9.01, fromBase: (v) => v * 9.01 },
      ],
    },
    chol: {
      units: [
        { k: 'mmol', label: 'mmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mg', label: 'mg/dL', toBase: (v) => v / 38.67, fromBase: (v) => v * 38.67 },
      ],
    },
    tg: {
      units: [
        { k: 'mmol', label: 'mmol/L', toBase: (v) => v, fromBase: (v) => v },
        { k: 'mg', label: 'mg/dL', toBase: (v) => v / 88.57, fromBase: (v) => v * 88.57 },
      ],
    },
    pressure: {
      units: [
        { k: 'mmhg', label: 'mmHg', toBase: (v) => v, fromBase: (v) => v },
        { k: 'kpa', label: 'kPa', toBase: (v) => v * 7.5006, fromBase: (v) => v / 7.5006 },
      ],
    },
    hba1c: {
      units: [
        { k: 'pct', label: '% NGSP', toBase: (v) => v, fromBase: (v) => v },
        { k: 'ifcc', label: 'mmol/mol', toBase: (v) => (v / 10.929) + 2.15, fromBase: (v) => (v - 2.15) * 10.929 },
      ],
    },
  };

  // Inputs that DO NOT already have their own native unit dropdown
  const FIELD_MAP = {
    // Creatinin máu
    ecScr: { g: 'scr', base: 'umol' },
    fnSCr: { g: 'scr', base: 'umol' },
    fnUCr: { g: 'scr', base: 'umol' },
    trScr: { g: 'scr', base: 'umol' },
    odCr: { g: 'scr', base: 'umol' },
    grCr: { g: 'scr', base: 'mg' },
    apCr: { g: 'scr', base: 'mg' },
    mlCr: { g: 'scr', base: 'mg' },
    // Nước tiểu (UACR / UPCR)
    uAlb: { g: 'ualb', base: 'mgl' },
    uProt: { g: 'uprot', base: 'mgdl' },
    uCr: { g: 'ucr', base: 'mmol' },
    // Glucose
    ecGlu: { g: 'glu', base: 'mmol' },
    hmGlu: { g: 'glu', base: 'mmol' },
    // Urea / BUN
    ecUrea: { g: 'urea', base: 'urea_mmol' },
    // Albumin
    abgAlb: { g: 'alb', base: 'gdl' },
    ecAlb: { g: 'alb', base: 'gl' },
    caaAlb: { g: 'alb', base: 'gl' },
    // Bilirubin
    mlBil: { g: 'bil', base: 'mg' },
    blVal: { g: 'bil', base: 'umol' },
    odBil: { g: 'bil', base: 'umol' },
    // Calci
    caaVal: { g: 'ca', base: 'mmol' },
    caaIon: { g: 'ca', base: 'mmol' },
    ecCa: { g: 'ca', base: 'mmol' },
    // Magie
    mgCur: { g: 'mg', base: 'mmol' },
    // Hemoglobin & Lactat
    hmHb: { g: 'hb', base: 'gdl' },
    odLac: { g: 'lac', base: 'mmol' },
    // Lipid
    lpTc: { g: 'chol', base: 'mmol' },
    lpHdl: { g: 'chol', base: 'mmol' },
    lpTg: { g: 'tg', base: 'mmol' },
    // HbA1c
    a1cVal: { g: 'hba1c', base: 'pct' },
    // ABG / Resp pressures
    abgPaco2: { g: 'pressure', base: 'mmhg' },
    oxPao2: { g: 'pressure', base: 'mmhg' },
    oxPaco2: { g: 'pressure', base: 'mmhg' },
  };

  // Native standalone unit <select> fields (6 dynamic Beta + 6 legacy Beta) to merge directly beside their paired input
  const NATIVE_PAIRS = [
    // Dynamic Beta
    { input: 'cgScr', select: 'cgU' },
    { input: 'po4Val', select: 'po4Unit' },
    { input: 'akiCur', select: 'akiUnit', title: 'Đơn vị Creatinin (áp dụng cả nền & hiện tại)' },
    { input: 'ckdUacr', select: 'ckdAU', shortLabels: { mgg: 'mg/g', mgmmol: 'mg/mmol' } },
    { input: 'bcUr', select: 'bcUrU', shortLabels: { urea: 'Urea', bun: 'BUN' } },
    { input: 'bcCr', select: 'bcCrU' },
    // Legacy Beta panels
    { input: 'bGluVal', select: 'bGluUnit' },
    { input: 'bAlbVal', select: 'bAlbUnit' },
    { input: 'bCaVal', select: 'bCaUnit' },
    { input: 'bOsGlu', select: 'bOsGluU' },
    { input: 'bOsUrea', select: 'bOsUreaU', shortLabels: { urea_mmol: 'Urea mmol', bun_mg: 'BUN mg', urea_mg: 'Urea mg', mmol: 'Urea mmol', bun: 'BUN mg' } },
    { input: 'bCkdScr', select: 'bCkdUnit' },
  ];

  function convertValue(val, groupKey, fromKey, toKey) {
    if (fromKey === toKey || !Number.isFinite(val)) return val;
    const grp = GROUPS[groupKey];
    if (!grp) return val;
    const f = grp.units.find((u) => u.k === fromKey);
    const t = grp.units.find((u) => u.k === toKey);
    if (!f || !t) return val;
    return t.fromBase(f.toBase(val));
  }

  function getActiveUnit(inputId) {
    const sel = document.getElementById('uxUnit_' + inputId);
    if (sel) return sel.value;
    const meta = FIELD_MAP[inputId];
    return meta ? meta.base : null;
  }

  // Override B.num(id) transparently so every formula always receives its expected baseUnit!
  const origNum = B.num;
  B.num = function (id) {
    const raw = origNum(id);
    if (raw == null) return null;
    const meta = FIELD_MAP[id];
    if (!meta) return raw;
    const selUnit = getActiveUnit(id);
    if (!selUnit || selUnit === meta.base) return raw;
    return convertValue(raw, meta.g, selUnit, meta.base);
  };

  function updateHint(inputId) {
    const hint = document.getElementById('uxUnitHint_' + inputId);
    const meta = FIELD_MAP[inputId];
    if (!hint || !meta) return;
    const raw = origNum(inputId);
    const selUnit = getActiveUnit(inputId);
    if (raw == null || !selUnit || selUnit === meta.base) {
      hint.textContent = '';
      hint.classList.add('hidden');
      return;
    }
    const baseVal = convertValue(raw, meta.g, selUnit, meta.base);
    const baseLabel = (GROUPS[meta.g].units.find((u) => u.k === meta.base) || {}).label || meta.base;
    hint.textContent = `≈ ${B.fmt(baseVal, 2)} ${baseLabel} (tự quy đổi vào công thức)`;
    hint.classList.remove('hidden');
  }

  function mergeNativeUnitPairs(container) {
    NATIVE_PAIRS.forEach((pair) => {
      const inp = document.getElementById(pair.input);
      const sel = document.getElementById(pair.select);
      if (!inp || !sel || !container.contains(inp) || !container.contains(sel)) return;
      if (inp.dataset.uxNativeMerged === '1') return;
      inp.dataset.uxNativeMerged = '1';

      const oldField = sel.closest('.field');

      if (pair.shortLabels) {
        Array.from(sel.options).forEach((opt) => {
          if (pair.shortLabels[opt.value]) {
            opt.title = opt.textContent;
            opt.textContent = pair.shortLabels[opt.value];
          }
        });
      }
      if (pair.title) sel.title = pair.title;

      const row = document.createElement('div');
      row.className = 'ux-unit-row';
      inp.parentNode.insertBefore(row, inp);
      row.appendChild(inp);

      sel.classList.add('ux-unit-sel');
      sel.setAttribute('aria-label', sel.getAttribute('aria-label') || 'Chọn đơn vị');
      row.appendChild(sel);

      if (oldField && oldField !== inp.closest('.field')) {
        oldField.remove();
      }
    });
  }

  function attachDynamicUnitSwitchers(container) {
    Object.keys(FIELD_MAP).forEach((inputId) => {
      const el = document.getElementById(inputId);
      if (!el || !container.contains(el) || el.dataset.uxUnitAttached === '1') return;
      el.dataset.uxUnitAttached = '1';

      const meta = FIELD_MAP[inputId];
      const grp = GROUPS[meta.g];
      if (!grp) return;

      const row = document.createElement('div');
      row.className = 'ux-unit-row';
      el.parentNode.insertBefore(row, el);
      row.appendChild(el);

      const sel = document.createElement('select');
      sel.id = 'uxUnit_' + inputId;
      sel.className = 'ux-unit-sel';
      sel.setAttribute('aria-label', 'Chọn đơn vị');
      sel.innerHTML = grp.units.map((u) => `<option value="${u.k}" ${u.k === meta.base ? 'selected' : ''}>${B.esc(u.label)}</option>`).join('');
      row.appendChild(sel);

      const hint = document.createElement('div');
      hint.id = 'uxUnitHint_' + inputId;
      hint.className = 'ux-unit-hint hidden';
      row.parentNode.insertBefore(hint, row.nextSibling);

      el.addEventListener('input', () => updateHint(inputId));
      sel.addEventListener('change', () => {
        updateHint(inputId);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
  }

  function alignGridSpacers(container) {
    const grids = container.querySelectorAll('.beta-panel .grid');
    grids.forEach((grid) => {
      if (!grid.querySelector('.ux-unit-sel')) return;
      grid.classList.add('ux-has-unit-col');

      const fields = grid.querySelectorAll(':scope > .field');
      fields.forEach((field) => {
        if (field.querySelector('.ux-unit-row')) return;
        const ctrl = field.querySelector(':scope > input, :scope > select');
        if (!ctrl) return;
        if (ctrl.type === 'checkbox' || ctrl.type === 'radio' || ctrl.type === 'hidden') return;

        const row = document.createElement('div');
        row.className = 'ux-unit-row ux-unit-row-empty';
        field.insertBefore(row, ctrl);
        row.appendChild(ctrl);

        const spacer = document.createElement('span');
        spacer.className = 'ux-unit-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        row.appendChild(spacer);
      });
    });
  }

  function attachUnitSwitchers(container) {
    if (!container) return;
    mergeNativeUnitPairs(container);
    attachDynamicUnitSwitchers(container);
    alignGridSpacers(container);
  }

  function injectCss() {
    const existing = document.getElementById('ia-unit-css');
    if (existing) existing.remove();
    const style = document.createElement('style');
    style.id = 'ia-unit-css';
    style.textContent = `
      /* 2 thông số mỗi hàng, căn thẳng hàng trên dưới trong Beta */
      #beta .beta-panel .grid{
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:12px 14px;
        align-items:start;
      }
      @media (max-width:540px){
        #beta .beta-panel .grid{grid-template-columns:1fr;}
      }
      #beta .beta-panel .field{
        display:flex;
        flex-direction:column;
        gap:5px;
        min-width:0;
      }
      #beta .beta-panel .field > label{
        font-size:12.5px;
        line-height:1.3;
        min-height:1.3em;
      }
      .ux-unit-row{
        display:flex;
        flex-direction:row;
        flex-wrap:nowrap;
        gap:6px;
        align-items:stretch;
        width:100%;
        min-width:0;
      }
      .ux-unit-row > input,
      .ux-unit-row > select:not(.ux-unit-sel){
        flex:1 1 0;
        min-width:0;
        width:100%;
      }
      .ux-unit-sel{
        flex:0 0 96px;
        width:96px !important;
        min-width:96px;
        max-width:96px;
        padding:6px 6px;
        border-radius:9px;
        border:1px solid rgba(56,189,248,.42);
        background:#0b192c;
        color:#bae6fd;
        font-size:11.5px;
        font-weight:700;
        cursor:pointer;
        white-space:nowrap;
        text-overflow:ellipsis;
      }
      .ux-unit-spacer{
        flex:0 0 96px;
        width:96px;
        display:block;
        visibility:hidden;
        pointer-events:none;
      }
      @media (max-width:540px){
        .ux-unit-spacer{display:none;}
      }
      .ux-unit-hint{font-size:11px;color:#7dd3fc;margin-top:2px;line-height:1.3;}
    `;
    document.head.appendChild(style);
  }

  function install() {
    injectCss();
    const prevOnOpen = B.onOpen;
    B.onOpen = function (toolId) {
      if (typeof prevOnOpen === 'function') prevOnOpen.call(B, toolId);
      if (toolId) {
        const stage = document.getElementById('blibStage');
        setTimeout(() => attachUnitSwitchers(stage), 10);
      }
    };
    // Apply immediately to all 5 legacy Beta panels inside #beta
    const betaRoot = document.getElementById('beta');
    if (betaRoot) attachUnitSwitchers(betaRoot);
    const stage = document.getElementById('blibStage');
    if (stage && !stage.classList.contains('hidden')) attachUnitSwitchers(stage);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(install, 40));
  } else {
    setTimeout(install, 40);
  }
})();
