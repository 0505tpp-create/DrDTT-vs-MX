/* iASupportDrDTT Beta Library Engine
 * Isolated storage key: iasupport_beta_v1 (NEVER touches Alpha key iasupportdrdtd_v1)
 */
(function () {
  'use strict';

  const BETA_KEY = 'iasupport_beta_v1';
  const TOOLS = [];
  window.IABeta = window.IABeta || {};
  window.IABeta.tools = TOOLS;

  window.IABeta.register = function (tool) {
    if (!tool || !tool.id) return;
    const idx = TOOLS.findIndex((t) => t.id === tool.id);
    if (idx >= 0) TOOLS[idx] = tool;
    else TOOLS.push(tool);
  };

  let MEM_STORE = null;
  window.IABeta.loadState = function () {
    if (MEM_STORE !== null) return Object.assign({}, MEM_STORE);
    try {
      const raw = localStorage.getItem(BETA_KEY);
      MEM_STORE = raw ? (JSON.parse(raw) || {}) : {};
    } catch (e) {
      MEM_STORE = {};
    }
    return Object.assign({}, MEM_STORE);
  };

  window.IABeta.saveState = function (patch) {
    const cur = window.IABeta.loadState();
    const next = Object.assign({}, cur, patch || {});
    MEM_STORE = next;
    try {
      localStorage.setItem(BETA_KEY, JSON.stringify(next));
    } catch (e) {
      // Fallback already persisted in MEM_STORE for srcdoc/file:// contexts
    }
    return Object.assign({}, next);
  };

  // Read-only helper: pull active patient values from Alpha DOM without mutating Alpha
  window.IABeta.readPatient = function () {
    const gv = (id) => {
      const el = document.getElementById(id);
      if (!el || el.value === '' || el.value == null) return null;
      const n = parseFloat(String(el.value).replace(',', '.'));
      return Number.isFinite(n) ? n : null;
    };
    const gs = (id) => {
      const el = document.getElementById(id);
      return el ? el.value : '';
    };
    const scrVal = gv('pScr');
    const scrUnit = gs('pScrUnit') || 'umol';
    return {
      age: gv('pAge'),
      sex: gs('pSex') || '',
      weight: gv('pWeight'),
      height: gv('pHeight'),
      na: gv('pNa'),
      hco: gv('pHco'),
      scr: scrVal,
      scrUnit: scrUnit,
    };
  };

  window.IABeta.fmt = function (x, d) {
    const dec = d === undefined ? 1 : d;
    if (!Number.isFinite(x)) return '—';
    const s = Number(x).toFixed(dec);
    return dec > 0 ? s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1') : s;
  };

  window.IABeta.num = function (id) {
    const el = document.getElementById(id);
    if (!el || String(el.value).trim() === '') return null;
    const v = parseFloat(String(el.value).replace(',', '.'));
    return Number.isFinite(v) ? v : null;
  };

  window.IABeta.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  window.IABeta.copyBtn = function (text) {
    const safe = window.IABeta.esc(text || '');
    return `<button type="button" class="beta-mini-btn" data-beta-copy="${safe}">📋 Copy 1 dòng</button>`;
  };

  window.IABeta.stripVN = function (s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  };

  // Register metadata for Alpha & external apps (read-only reference entries, no duplication)
  const REFERENCE_ENTRIES = [];

  // Categories
  const CATEGORIES = [
    { key: 'all', label: 'Tất cả chuyên khoa' },
    { key: 'electrolytes', label: 'Điện giải – Kiềm toan' },
    { key: 'nephrology', label: 'Thận – Tiết niệu' },
    { key: 'drugs', label: 'Thuốc – Dịch truyền' },
    { key: 'cardio', label: 'Tim mạch' },
    { key: 'resp', label: 'Hô hấp – Hồi sức' },
    { key: 'neuro', label: 'Thần kinh – Đột quỵ' },
    { key: 'endo', label: 'Nội tiết – Chuyển hóa' },
    { key: 'peds', label: 'Nhi khoa – Sơ sinh' },
    { key: 'infect', label: 'Nhiễm trùng – Gan' },
    { key: 'surgery', label: 'Ngoại khoa – Gây mê' },
    { key: 'heme', label: 'Huyết học – Đông máu' },
    { key: 'nutrition', label: 'Dinh dưỡng – Thể trạng' },
    { key: 'smart', label: 'Tổng hợp & Hỗ trợ' },
  ];

  const LEGACY_BETA_ENTRIES = [
    { id: 'corrna', stt: '8', name: 'Hiệu chỉnh Na⁺ theo đường huyết', cat: 'electrolytes', catLabel: 'Điện giải – Kiềm toan', group: 'A', status: 'beta', desc: 'Hiệu chỉnh Natri máu theo công thức Katz & Hillier khi tăng đường huyết.', legacyPanelId: 'beta-corrna' },
    { id: 'agca', stt: '5–7, 11', name: 'Anion Gap, Delta Ratio & Calci hiệu chỉnh', cat: 'electrolytes', catLabel: 'Điện giải – Kiềm toan', group: 'B', status: 'beta', desc: 'Tính AG, AG hiệu chỉnh Albumin, Delta Ratio và Calci toàn phần hiệu chỉnh.', legacyPanelId: 'beta-agca' },
    { id: 'osmo', stt: '9–10', name: 'Áp lực thẩm thấu máu & Osmolar Gap', cat: 'electrolytes', catLabel: 'Điện giải – Kiềm toan', group: 'A', status: 'beta', desc: 'Ước tính Osmolality (SI/US) và tính khoảng trống thẩm thấu.', legacyPanelId: 'beta-osmo' },
    { id: 'ckdepi', stt: '18', name: 'eGFR CKD-EPI 2021', cat: 'nephrology', catLabel: 'Thận – Tiết niệu', group: 'A', status: 'beta', desc: 'Ước tính mức lọc cầu thận không phân biệt chủng tộc.', legacyPanelId: 'beta-ckdepi' },
    { id: 'steroid', stt: 'Bổ sung', name: 'Chuyển đổi liều Corticoid tương đương', cat: 'drugs', catLabel: 'Thuốc – Dịch truyền', group: 'A', status: 'beta', desc: 'Quy đổi hoạt lực kháng viêm glucocorticoid giữa các thuốc thường dùng.', legacyPanelId: 'beta-steroid' },
  ];

  let uiState = {
    query: '',
    cat: 'all',
    group: 'all',
    status: 'all',
    activeId: null,
  };

  function getAllEntries() {
    const dyn = TOOLS.map((t) => ({
      id: t.id,
      stt: t.stt || '',
      name: t.name,
      cat: t.cat,
      catLabel: t.catLabel || (CATEGORIES.find((c) => c.key === t.cat) || {}).label || t.cat,
      group: t.group || 'A',
      status: 'beta',
      desc: t.desc || '',
      keywords: t.keywords || '',
      tool: t,
    }));
    return [...dyn, ...LEGACY_BETA_ENTRIES, ...REFERENCE_ENTRIES];
  }

  function statusBadge(st) {
    if (st === 'alpha') return '<span class="blib-badge blib-b-alpha">Alpha</span>';
    if (st === 'external') return '<span class="blib-badge blib-b-ext">App riêng</span>';
    return '<span class="blib-badge blib-b-beta">Beta</span>';
  }

  function groupBadge(g) {
    const map = { A: 'Nhóm A · Tính toán', B: 'Nhóm B · Phân tích', C: 'Nhóm C · Thực hành' };
    return `<span class="blib-grp">${map[g] || 'Nhóm ' + g}</span>`;
  }

  function renderLibrary() {
    const grid = document.getElementById('blibGrid');
    const stats = document.getElementById('blibStats');
    if (!grid) return;

    const all = getAllEntries();
    const betaCount = all.filter((x) => x.status === 'beta').length;
    const alphaCount = all.filter((x) => x.status === 'alpha').length;
    const extCount = all.filter((x) => x.status === 'external').length;

    const q = window.IABeta.stripVN(uiState.query).trim();
    const filtered = all.filter((item) => {
      if (uiState.cat !== 'all' && item.cat !== uiState.cat) return false;
      if (uiState.group !== 'all' && item.group !== uiState.group) return false;
      if (uiState.status !== 'all' && item.status !== uiState.status) return false;
      if (q) {
        const hay = window.IABeta.stripVN([item.stt, item.name, item.catLabel, item.desc, item.keywords].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (stats) {
      stats.innerHTML = `Hiển thị <strong>${filtered.length}</strong>/${all.length} mục · <span class="blib-dot beta"></span>${betaCount} công cụ Beta · <span class="blib-dot alpha"></span>${alphaCount} đã có ở Alpha · <span class="blib-dot ext"></span>${extCount} app riêng`;
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="blib-empty">Không tìm thấy công cụ phù hợp với bộ lọc hiện tại.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((it) => {
        const sttHtml = it.stt ? `<span class="blib-stt">STT ${window.IABeta.esc(it.stt)}</span>` : '';
        const isFavNow = typeof window.IABeta.isFav === 'function' ? window.IABeta.isFav(it.id) : false;
        const starHtml = `<span class="ux-card-fav${isFavNow ? ' is-fav' : ''}" role="button" tabindex="0" data-ux-card-fav="${window.IABeta.esc(it.id)}" title="${isFavNow ? 'Bỏ khỏi Yêu thích' : 'Thêm vào Yêu thích'}">${isFavNow ? '★' : '☆'}</span>`;
        return `<button type="button" class="blib-card" data-blib-open="${window.IABeta.esc(it.id)}">
          <div class="blib-card-top">${sttHtml}<div style="display:flex;align-items:center;gap:5px;">${statusBadge(it.status)}${starHtml}</div></div>
          <div class="blib-card-title">${window.IABeta.esc(it.name)}</div>
          <div class="blib-card-desc">${window.IABeta.esc(it.desc)}</div>
          <div class="blib-card-meta"><span>${window.IABeta.esc(it.catLabel)}</span>${groupBadge(it.group)}</div>
        </button>`;
      })
      .join('');
    if (typeof window.IABeta.onRender === 'function') window.IABeta.onRender();
  }

  function showView(toolId) {
    uiState.activeId = toolId || null;
    const explorer = document.getElementById('blibExplorer');
    const stage = document.getElementById('blibStage');
    const dynHost = document.getElementById('blibDynamicHost');
    const legacyWrap = document.getElementById('blibLegacyWrap');

    // Hide all legacy panels
    document.querySelectorAll('#blibLegacyWrap .beta-panel').forEach((p) => p.classList.add('hidden'));

    if (!toolId) {
      explorer?.classList.remove('hidden');
      stage?.classList.add('hidden');
      if (dynHost) dynHost.innerHTML = '';
      renderLibrary();
      return;
    }

    const item = getAllEntries().find((x) => x.id === toolId);
    if (!item) return;

    if (item.status === 'alpha' && item.targetTab) {
      const btn = document.querySelector(`.tab[data-tab="${item.targetTab}"]`);
      if (btn) btn.click();
      return;
    }
    if (item.status === 'external' && item.extUrl) {
      window.open(item.extUrl, '_blank', 'noopener');
      return;
    }
    if (item.status === 'alpha') {
      alert('Chức năng này nằm ở khu vực Alpha (không bị ghi đè bởi Beta).');
      return;
    }

    explorer?.classList.add('hidden');
    stage?.classList.remove('hidden');

    const titleEl = document.getElementById('blibStageMeta');
    if (titleEl) {
      titleEl.innerHTML = `${item.stt ? `<span class="blib-stt">STT ${window.IABeta.esc(item.stt)}</span>` : ''}<span class="blib-badge blib-b-beta">Beta</span><span class="blib-grp">${window.IABeta.esc(item.catLabel)}</span>`;
    }

    if (item.legacyPanelId) {
      if (dynHost) {
        dynHost.innerHTML = '';
        dynHost.classList.add('hidden');
      }
      legacyWrap?.classList.remove('hidden');
      const lp = document.getElementById(item.legacyPanelId);
      if (lp) lp.classList.remove('hidden');
      return;
    }

    legacyWrap?.classList.add('hidden');
    if (dynHost && item.tool) {
      dynHost.classList.remove('hidden');
      dynHost.innerHTML = item.tool.render();
      if (typeof item.tool.bind === 'function') item.tool.bind(dynHost);
    }
    if (typeof window.IABeta.onOpen === 'function') window.IABeta.onOpen(toolId);
  }

  function buildShell() {
    const betaRoot = document.getElementById('beta');
    if (!betaRoot || document.getElementById('blibExplorer')) return;
    const calc = betaRoot.querySelector('.calc');
    if (!calc) return;

    // Gather existing 5 legacy panels safely
    const legacyPanels = Array.from(calc.querySelectorAll('.beta-panel'));
    const oldSubtabs = calc.querySelector('.beta-subtabs');
    if (oldSubtabs) oldSubtabs.classList.add('hidden');
    const oldBanner = calc.querySelector('.beta-banner');
    if (oldBanner) {
      oldBanner.innerHTML = `<div><strong>🧪 Thư viện công cụ Beta</strong> — Phát triển &amp; thử nghiệm tự do, tách biệt hoàn toàn với dữ liệu Alpha (<code>iasupport_beta_v1</code>).</div><span class="beta-pill">Chuẩn hóa 3 phần · Đợt 1</span>`;
    }

    const catOptions = CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('');

    const explorer = document.createElement('div');
    explorer.id = 'blibExplorer';
    explorer.innerHTML = `
      <div class="blib-toolbar">
        <input id="blibSearch" type="search" placeholder="Tìm công cụ theo tên, STT hoặc từ khóa (vd: ABG, AKI, KDIGO, vận mạch, FENa...)" />
        <select id="blibCat">${catOptions}</select>
        <select id="blibGroup">
          <option value="all">Tất cả nhóm (A/B/C)</option>
          <option value="A">Nhóm A – Tính toán</option>
          <option value="B">Nhóm B – Phân tích</option>
          <option value="C">Nhóm C – Hỗ trợ thực hành</option>
        </select>
        <select id="blibStatus">
          <option value="all">Tất cả trạng thái</option>
          <option value="beta">Đang có ở Beta</option>
          <option value="alpha">Đã có ở Alpha</option>
          <option value="external">App riêng</option>
        </select>
      </div>
      <div id="blibStats" class="blib-stats"></div>
      <div id="blibGrid" class="blib-grid"></div>
    `;

    const stage = document.createElement('div');
    stage.id = 'blibStage';
    stage.className = 'hidden';
    stage.innerHTML = `
      <div class="blib-stage-bar">
        <button type="button" class="beta-mini-btn" id="blibBackBtn">← Quay lại thư viện</button>
        <div id="blibStageMeta" class="blib-stage-meta"></div>
      </div>
      <div id="blibDynamicHost" class="hidden"></div>
      <div id="blibLegacyWrap" class="hidden"></div>
    `;

    const legacyWrap = stage.querySelector('#blibLegacyWrap');
    legacyPanels.forEach((p) => {
      p.classList.add('hidden');
      legacyWrap.appendChild(p);
    });

    const details = calc.querySelector('details.ref-details');
    if (details) {
      calc.insertBefore(explorer, details);
      calc.insertBefore(stage, details);
    } else {
      calc.appendChild(explorer);
      calc.appendChild(stage);
    }

    // Bind explorer events
    document.getElementById('blibSearch')?.addEventListener('input', (e) => {
      uiState.query = e.target.value || '';
      window.IABeta.refresh();
    });
    document.getElementById('blibCat')?.addEventListener('change', (e) => {
      uiState.cat = e.target.value;
      window.IABeta.refresh();
    });
    document.getElementById('blibGroup')?.addEventListener('change', (e) => {
      uiState.group = e.target.value;
      window.IABeta.refresh();
    });
    document.getElementById('blibStatus')?.addEventListener('change', (e) => {
      uiState.status = e.target.value;
      window.IABeta.refresh();
    });
    document.getElementById('blibBackBtn')?.addEventListener('click', () => window.IABeta.open(null));

    betaRoot.addEventListener('click', (e) => {
      if (e.target.closest?.('[data-ux-card-fav]')) return;
      const card = e.target.closest?.('[data-blib-open]');
      if (card) {
        window.IABeta.open(card.dataset.blibOpen);
      }
    });

    renderLibrary();
  }

  window.IABeta.init = function () {
    buildShell();
    renderLibrary();
  };
  window.IABeta.getActiveToolId = () => uiState.activeId;
  window.IABeta.open = showView;
  window.IABeta.refresh = renderLibrary;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.IABeta.init());
  } else {
    window.IABeta.init();
  }
})();
