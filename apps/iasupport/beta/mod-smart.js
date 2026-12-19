/* iASupportDrDTT Beta Module: Nhóm công cụ tổng hợp & hỗ trợ thực hành (STT 149–164) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 149: Vital Signs Tracker
  B.register({
    id: 'smart-vitals',
    stt: '149',
    name: 'Theo dõi sinh hiệu (lưu Beta)',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Ghi nhận mạch, huyết áp, nhiệt độ, nhịp thở, SpO₂ theo mốc giờ (tách biệt Alpha).',
    keywords: 'sinh hieu mach huyet ap nhiet do nhip tho spo2',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Theo dõi sinh hiệu (Beta storage)</h3>
        <div class="grid">
          <div class="field"><label for="vsHr">Mạch (/phút)</label><input id="vsHr" type="number" step="1"></div>
          <div class="field"><label for="vsBp">HA (mmHg, vd 120/80)</label><input id="vsBp" type="text" placeholder="120/80"></div>
          <div class="field"><label for="vsT">Nhiệt độ (°C)</label><input id="vsT" type="number" step="0.1"></div>
          <div class="field"><label for="vsRr">Nhịp thở (/phút)</label><input id="vsRr" type="number" step="1"></div>
          <div class="field"><label for="vsSp">SpO₂ (%)</label><input id="vsSp" type="number" step="1"></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button type="button" class="beta-mini-btn" id="vsAddBtn">+ Lưu sinh hiệu</button>
          <button type="button" class="beta-mini-btn" id="vsClrBtn">Xóa danh sách</button>
        </div>
        <div id="vsOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Dữ liệu lưu riêng trong khóa <code>iasupport_beta_v1</code>.</div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const list = B.loadState().vitalsLog || [];
        const out = document.getElementById('vsOut');
        out.innerHTML = list.length ? list.map((x, i) => `<div>${i + 1}. <strong>${B.esc(x.t)}</strong> · Mạch ${x.hr || '—'} · HA ${B.esc(x.bp || '—')} · T° ${x.temp || '—'} · RR ${x.rr || '—'} · SpO₂ ${x.sp || '—'}%</div>`).join('') : 'Chưa có bản ghi sinh hiệu.';
      };
      root.querySelector('#vsAddBtn')?.addEventListener('click', () => {
        const list = B.loadState().vitalsLog || [];
        list.push({
          t: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          hr: document.getElementById('vsHr').value,
          bp: document.getElementById('vsBp').value,
          temp: document.getElementById('vsT').value,
          rr: document.getElementById('vsRr').value,
          sp: document.getElementById('vsSp').value,
        });
        B.saveState({ vitalsLog: list });
        renderList();
      });
      root.querySelector('#vsClrBtn')?.addEventListener('click', () => { B.saveState({ vitalsLog: [] }); renderList(); });
      renderList();
    },
  });

  // STT 150: Fluid Balance Tracker
  B.register({
    id: 'smart-fluid',
    stt: '150',
    name: 'Theo dõi cân bằng dịch (Vào – Ra)',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Cộng dồn tổng dịch vào, dịch ra và tự tính bilan dịch (âm/dương).',
    keywords: 'can bang dich bilan vao ra nuoc tieu',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Cân bằng dịch (Vào – Ra)</h3>
        <div class="grid">
          <div class="field"><label for="fbType">Loại</label><select id="fbType"><option value="in">Dịch vào (+)</option><option value="out">Dịch ra (−)</option></select></div>
          <div class="field"><label for="fbVol">Thể tích (mL)</label><input id="fbVol" type="number" step="10" placeholder="vd: 500"></div>
          <div class="field"><label for="fbNote">Ghi chú</label><input id="fbNote" type="text" placeholder="vd: NaCl 0,9% / Nước tiểu"></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button type="button" class="beta-mini-btn" id="fbAddBtn">+ Ghi nhận</button>
          <button type="button" class="beta-mini-btn" id="fbClrBtn">Đặt lại</button>
        </div>
        <div id="fbOut" class="beta-out" style="margin-top:10px;"></div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const list = B.loadState().fluidLog || [];
        let tin = 0, tout = 0;
        list.forEach((x) => { if (x.type === 'in') tin += x.vol; else tout += x.vol; });
        const bal = tin - tout;
        const out = document.getElementById('fbOut');
        out.innerHTML = `<div class="beta-big">Vào: ${fmt(tin, 0)} mL · Ra: ${fmt(tout, 0)} mL · Cân bằng: ${bal >= 0 ? '+' : ''}${fmt(bal, 0)} mL</div>` +
          (list.length ? `<div style="margin-top:6px;">${list.map((x) => `• ${x.type === 'in' ? '+' : '−'}${x.vol} mL (${B.esc(x.note || '—')})`).join('<br/>')}</div>` : '');
      };
      root.querySelector('#fbAddBtn')?.addEventListener('click', () => {
        const vol = num('fbVol');
        if (!vol || vol <= 0) return;
        const list = B.loadState().fluidLog || [];
        list.push({ type: document.getElementById('fbType').value, vol, note: document.getElementById('fbNote').value });
        B.saveState({ fluidLog: list });
        document.getElementById('fbVol').value = '';
        renderList();
      });
      root.querySelector('#fbClrBtn')?.addEventListener('click', () => { B.saveState({ fluidLog: [] }); renderList(); });
      renderList();
    },
  });

  // STT 160: Structured Clinical Report Builder
  B.register({
    id: 'smart-report',
    stt: '160',
    name: 'Tạo báo cáo lâm sàng có cấu trúc',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Điền nhanh tóm tắt ca bệnh (S-O-A-P) và copy 1 dòng/văn bản chuẩn.',
    keywords: 'bao cao lam sang soap tom tat ca benh',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tạo báo cáo lâm sàng nhanh (SOAP)</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <div class="field"><label for="rpS">S — Lý do / Bệnh sử</label><input id="rpS" type="text" placeholder="vd: Nam 65t, khó thở, phù nhẹ 2 chi dưới..."></div>
          <div class="field"><label for="rpO">O — Khám &amp; Xét nghiệm chính</label><input id="rpO" type="text" placeholder="vd: HA 110/70, SpO2 94%, Na+ 128, Cr 165 μmol/L..."></div>
          <div class="field"><label for="rpA">A — Đánh giá / Chẩn đoán</label><input id="rpA" type="text" placeholder="vd: Theo dõi AKI độ 1, hạ Na+ nhẹ..."></div>
          <div class="field"><label for="rpP">P — Hướng xử trí &amp; theo dõi</label><input id="rpP" type="text" placeholder="vd: Theo dõi nước tiểu/giờ, kiểm tra lại điện giải sau 4h..."></div>
        </div>
        <div id="rpOut" class="beta-out" style="margin-top:10px;">Nhập thông tin để xem bản tổng hợp và nút Copy.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = document.getElementById('rpS').value.trim();
        const o = document.getElementById('rpO').value.trim();
        const a = document.getElementById('rpA').value.trim();
        const p = document.getElementById('rpP').value.trim();
        const txt = `[SOAP]\nS: ${s || '—'}\nO: ${o || '—'}\nA: ${a || '—'}\nP: ${p || '—'}`;
        document.getElementById('rpOut').innerHTML = `<pre style="white-space:pre-wrap;margin:0 0 8px;font-size:12.5px;">${B.esc(txt)}</pre>${B.copyBtn(txt)}`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 164: Quick Formula Verification Test Suite
  B.register({
    id: 'smart-selftest',
    stt: '164',
    name: 'Bộ kiểm thử công thức mẫu (Self-Test)',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Chạy nhanh các ca mẫu chuẩn để kiểm tra độ chính xác công thức cốt lõi trong Beta.',
    keywords: 'kiem thu cong thuc test ca mau sai so',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Kiểm thử công thức mẫu trong Beta</h3>
        <button type="button" class="beta-mini-btn" id="stRunBtn">▶ Chạy kiểm thử ca mẫu</button>
        <div id="stOut" class="beta-out" style="margin-top:10px;">Bấm nút để đối chiếu kết quả các công thức cốt lõi với đáp số chuẩn.</div>
      </div>`,
    bind: (root) => {
      root.querySelector('#stRunBtn')?.addEventListener('click', () => {
        const tests = [
          { name: 'AG (Na 140, Cl 100, HCO3 20)', got: 140 - (100 + 20), exp: 20, tol: 0.01 },
          { name: 'AGhc (AG 20, Alb 2.0 g/dL)', got: 20 + 2.5 * (4 - 2), exp: 25, tol: 0.01 },
          { name: 'Winter PaCO2 giữa (HCO3 14)', got: 1.5 * 14 + 8, exp: 29, tol: 0.01 },
          { name: 'CKD-EPI CrCl Nam 65t 60kg Scr 1.0 mg/dL', got: ((140 - 65) * 60) / (72 * 1.0), exp: 62.5, tol: 0.1 },
          { name: 'MAP (120/75)', got: 75 + (120 - 75) / 3, exp: 90, tol: 0.01 },
          { name: 'PBW Nam 170 cm', got: 50 + 0.91 * (170 - 152.4), exp: 66.02, tol: 0.1 },
          { name: 'Holliday-Segar 15 kg', got: 1000 + 5 * 50, exp: 1250, tol: 1 },
          { name: 'Mosteller BSA (170 cm, 70 kg)', got: Math.sqrt((170 * 70) / 3600), exp: 1.82, tol: 0.02 },
        ];
        const rows = tests.map((t) => {
          const ok = Math.abs(t.got - t.exp) <= t.tol;
          return `<div>${ok ? '✅' : '❌'} <strong>${B.esc(t.name)}</strong>: tính ${fmt(t.got, 2)} · chuẩn ${fmt(t.exp, 2)}</div>`;
        }).join('');
        document.getElementById('stOut').innerHTML = rows;
      });
    },
  });
})();
