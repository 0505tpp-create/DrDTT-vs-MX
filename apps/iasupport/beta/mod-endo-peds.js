/* iASupportDrDTT Beta Module: Nội tiết – Chuyển hóa (STT 90–100) & Nhi khoa – Sơ sinh (STT 101–112) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 90-91, 129, 139-140: BMI & BSA
  B.register({
    id: 'endo-bmi-bsa',
    stt: '90–91, 139–140',
    name: 'Tính BMI & BSA (diện tích da)',
    cat: 'endo',
    catLabel: 'Nội tiết – Chuyển hóa',
    group: 'A',
    desc: 'Tính chỉ số khối cơ thể (ngưỡng Châu Á & WHO) và diện tích da Mosteller.',
    keywords: 'bmi bsa dien tich da can nang chieu cao',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">BMI &amp; BSA</h3>
        <div class="grid">
          <div class="field"><label for="bmH">Chiều cao (cm)</label><input id="bmH" type="number" step="0.5" placeholder="vd: 165"></div>
          <div class="field"><label for="bmW">Cân nặng (kg)</label><input id="bmW" type="number" step="0.1" placeholder="vd: 62"></div>
        </div>
        <div id="bmOut" class="beta-out">Nhập chiều cao và cân nặng.</div>
        <div class="beta-formula"><code>BMI = kg / m²</code> (Châu Á: &lt;18,5 gầy · 18,5–22,9 bình thường · 23–24,9 thừa cân · ≥25 béo phì). <code>BSA Mosteller = √[(cm × kg)/3600]</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const h = num('bmH'), w = num('bmW');
        const out = document.getElementById('bmOut');
        if (!h || !w || h <= 0) { out.innerHTML = 'Nhập chiều cao và cân nặng (>0).'; return; }
        const hm = h / 100, bmi = w / (hm * hm), bsa = Math.sqrt((h * w) / 3600);
        const cls = bmi < 18.5 ? 'Thiếu cân' : bmi < 23 ? 'Bình thường (Châu Á)' : bmi < 25 ? 'Thừa cân (Châu Á)' : bmi < 30 ? 'Béo phì độ I (Châu Á)' : 'Béo phì độ II (Châu Á)';
        out.innerHTML = `<div class="beta-big">BMI = ${fmt(bmi, 1)} kg/m² (${cls}) · BSA = ${fmt(bsa, 2)} m²</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 92-93: HOMA-IR & HOMA-B
  B.register({
    id: 'endo-homa',
    stt: '92–93',
    name: 'HOMA-IR & HOMA-B',
    cat: 'endo',
    catLabel: 'Nội tiết – Chuyển hóa',
    group: 'A',
    desc: 'Ước tính đề kháng insulin (HOMA-IR) và chức năng tế bào beta (HOMA-B).',
    keywords: 'homa ir homa b de khang insulin duong huyet',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">HOMA-IR &amp; HOMA-B</h3>
        <div class="grid">
          <div class="field"><label for="hmGlu">Glucose đói (mmol/L)</label><input id="hmGlu" type="number" step="0.1" placeholder="vd: 5.5"></div>
          <div class="field"><label for="hmIns">Insulin đói (μU/mL)</label><input id="hmIns" type="number" step="0.1" placeholder="vd: 12"></div>
        </div>
        <div id="hmOut" class="beta-out">Nhập Glucose đói (mmol/L) và Insulin đói (μU/mL).</div>
        <div class="beta-formula"><code>HOMA-IR = (Glucose × Insulin) / 22,5</code> · <code>HOMA-B (%) = (20 × Insulin) / (Glucose − 3,5)</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const g = num('hmGlu'), i = num('hmIns');
        const out = document.getElementById('hmOut');
        if (g == null || i == null) { out.innerHTML = 'Nhập đủ Glucose và Insulin đói.'; return; }
        const ir = (g * i) / 22.5;
        const b = g > 3.5 ? (20 * i) / (g - 3.5) : null;
        out.innerHTML = `<div class="beta-big">HOMA-IR = ${fmt(ir, 2)} (${ir >= 2.5 ? 'gợi ý đề kháng insulin' : 'bình thường tham khảo'})${b != null ? ` · HOMA-B = ${fmt(b, 0)}%` : ''}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 94-95: LDL-C & Non-HDL-C
  B.register({
    id: 'endo-lipid',
    stt: '94–95',
    name: 'Tính LDL-C (Friedewald) & Non-HDL-C',
    cat: 'endo',
    catLabel: 'Nội tiết – Chuyển hóa',
    group: 'A',
    desc: 'Tính LDL-C và Non-HDL-C từ bộ mỡ máu (mmol/L).',
    keywords: 'ldl hdl cholesterol lipid triglyceride non-hdl',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">LDL-C &amp; Non-HDL-C (mmol/L)</h3>
        <div class="grid">
          <div class="field"><label for="lpTc">Cholesterol toàn phần (mmol/L)</label><input id="lpTc" type="number" step="0.01"></div>
          <div class="field"><label for="lpHdl">HDL-C (mmol/L)</label><input id="lpHdl" type="number" step="0.01"></div>
          <div class="field"><label for="lpTg">Triglycerid (mmol/L)</label><input id="lpTg" type="number" step="0.01"></div>
        </div>
        <div id="lpOut" class="beta-out">Nhập TC, HDL và Triglycerid (mmol/L).</div>
        <div class="beta-formula"><code>LDL-C = TC − HDL − TG/2,2</code> (áp dụng khi TG &lt; 4,5 mmol/L). <code>Non-HDL-C = TC − HDL</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const tc = num('lpTc'), hdl = num('lpHdl'), tg = num('lpTg');
        const out = document.getElementById('lpOut');
        if (tc == null || hdl == null) { out.innerHTML = 'Nhập ít nhất TC và HDL.'; return; }
        const nonHdl = tc - hdl;
        let html = `<strong>Non-HDL-C:</strong> ${fmt(nonHdl, 2)} mmol/L`;
        if (tg != null) {
          if (tg >= 4.5) html += `<br/><strong>LDL-C:</strong> ⚠️ TG ≥ 4,5 mmol/L — Friedewald không chính xác, nên đo LDL trực tiếp.`;
          else html += `<br/><strong>LDL-C (Friedewald):</strong> ${fmt(tc - hdl - tg / 2.2, 2)} mmol/L`;
        }
        out.innerHTML = html;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 96: HbA1c <-> eAG
  B.register({
    id: 'endo-hba1c',
    stt: '96',
    name: 'Quy đổi HbA1c ↔ Glucose trung bình (eAG)',
    cat: 'endo',
    catLabel: 'Nội tiết – Chuyển hóa',
    group: 'A',
    desc: 'Ước tính đường huyết trung bình (mg/dL và mmol/L) từ HbA1c (%).',
    keywords: 'hba1c eag duong huyet trung binh dai thao duong',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Quy đổi HbA1c → eAG</h3>
        <div class="grid">
          <div class="field"><label for="a1cVal">HbA1c (%)</label><input id="a1cVal" type="number" step="0.1" placeholder="vd: 7.2"></div>
        </div>
        <div id="a1cOut" class="beta-out">Nhập HbA1c (%).</div>
        <div class="beta-formula"><code>eAG (mg/dL) = 28,7 × HbA1c − 46,7</code> · <code>mmol/L = mg/dL / 18,02</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const a = num('a1cVal');
        const out = document.getElementById('a1cOut');
        if (a == null) { out.innerHTML = 'Nhập HbA1c (%).'; return; }
        const mg = 28.7 * a - 46.7;
        out.innerHTML = `<div class="beta-big">eAG ≈ ${fmt(mg, 0)} mg/dL (${fmt(mg / 18.02, 1)} mmol/L)</div>`;
      };
      root.querySelector('#a1cVal')?.addEventListener('input', calc);
    },
  });

  // STT 97-99: TDD, ICR, ISF
  B.register({
    id: 'endo-insulin-calc',
    stt: '97–99',
    name: 'Insulin TDD, ICR & ISF (Quy tắc 500 / 1800)',
    cat: 'endo',
    catLabel: 'Nội tiết – Chuyển hóa',
    group: 'A',
    desc: 'Ước tính tổng liều insulin ngày (TDD), tỷ lệ insulin/carb (ICR) và hệ số nhạy cảm (ISF).',
    keywords: 'tdd icr isf insulin carb 500 1800',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">TDD, ICR &amp; ISF</h3>
        <div class="grid">
          <div class="field"><label for="icTdd">Tổng liều Insulin/ngày TDD (UI)</label><input id="icTdd" type="number" step="1" placeholder="vd: 40"></div>
          <div class="field"><label for="icW">Hoặc ước tính từ cân nặng (kg × 0,5)</label><input id="icW" type="number" step="0.5" placeholder="tùy chọn"></div>
        </div>
        <div id="icOut" class="beta-out">Nhập TDD (hoặc cân nặng để ước tính TDD = 0,5 UI/kg).</div>
        <div class="beta-formula"><code>ICR (quy tắc 500) = 500 / TDD</code> (g carb cho 1 UI) · <code>ISF (quy tắc 1800) = 1800 / TDD</code> (mg/dL giảm bởi 1 UI).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('icW');
        const tdd = num('icTdd') ?? (w ? w * 0.5 : null);
        const out = document.getElementById('icOut');
        if (!tdd || tdd <= 0) { out.innerHTML = 'Nhập TDD hoặc cân nặng (>0).'; return; }
        const icr = 500 / tdd, isfMg = 1800 / tdd;
        out.innerHTML = `<div class="beta-big">TDD = ${fmt(tdd, 0)} UI/ngày · Basal ~${fmt(tdd * 0.5, 0)} UI</div>
          <div style="margin-top:6px;">• <strong>ICR:</strong> 1 UI cho ~<strong>${fmt(icr, 1)} g carb</strong>.<br/>• <strong>ISF:</strong> 1 UI hạ đường huyết ~<strong>${fmt(isfMg, 0)} mg/dL (${fmt(isfMg / 18.02, 1)} mmol/L)</strong>.</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 102-103: Holliday-Segar Maintenance Fluid & Deficit
  B.register({
    id: 'peds-fluid',
    stt: '102–103',
    name: 'Dịch duy trì Holliday–Segar & bù mất nước (Nhi)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'A',
    desc: 'Tính dịch duy trì 24h (quy tắc 4-2-1) và lượng dịch thiếu hụt theo % mất nước.',
    keywords: 'nhi khoa holliday segar 4-2-1 dich duy tri mat nuoc',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Dịch duy trì Holliday–Segar &amp; bù mất nước</h3>
        <div class="grid">
          <div class="field"><label for="pfW">Cân nặng trẻ (kg)</label><input id="pfW" type="number" step="0.1" placeholder="vd: 14"></div>
          <div class="field"><label for="pfDeh">% mất nước ước tính</label><select id="pfDeh"><option value="0">Không mất nước (0%)</option><option value="5">Nhẹ (5%)</option><option value="7.5">Trung bình (7,5%)</option><option value="10">Nặng (10%)</option></select></div>
        </div>
        <div id="pfOut" class="beta-out">Nhập cân nặng trẻ (kg).</div>
        <div class="beta-formula">10 kg đầu: 100 mL/kg/ngày (4 mL/kg/h) · 10 kg tiếp: 50 mL/kg/ngày (2 mL/kg/h) · mỗi kg trên 20 kg: 20 mL/kg/ngày (1 mL/kg/h).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('pfW'), deh = Number(document.getElementById('pfDeh').value);
        const out = document.getElementById('pfOut');
        if (!w || w <= 0) { out.innerHTML = 'Nhập cân nặng trẻ (>0).'; return; }
        let maint = 0;
        if (w <= 10) maint = w * 100;
        else if (w <= 20) maint = 1000 + (w - 10) * 50;
        else maint = 1500 + (w - 20) * 20;
        const def = w * deh * 10;
        out.innerHTML = `<div class="beta-big">Duy trì: ${fmt(maint, 0)} mL/ngày (${fmt(maint / 24, 1)} mL/giờ)</div>${deh > 0 ? `<div style="margin-top:6px;">Thiếu hụt (${deh}%): <strong>${fmt(def, 0)} mL</strong> · Tổng 24h (duy trì + thiếu hụt): <strong>${fmt(maint + def, 0)} mL</strong>.</div>` : ''}`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 106: Apgar
  B.register({
    id: 'peds-apgar',
    stt: '106',
    name: 'Thang điểm Apgar (sơ sinh)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'B',
    desc: 'Chấm điểm đánh giá trẻ sơ sinh lúc 1 phút và 5 phút.',
    keywords: 'apgar so sinh nhi khoa',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm Apgar (0–10)</h3>
        <div class="grid">
          <div class="field"><label for="apA">Màu da (Appearance)</label><select id="apA"><option value="2">2 — Hồng toàn thân</option><option value="1">1 — Thân hồng, đầu chi tím</option><option value="0">0 — Tím/tái toàn thân</option></select></div>
          <div class="field"><label for="apP">Nhịp tim (Pulse)</label><select id="apP"><option value="2">2 — ≥ 100 lần/phút</option><option value="1">1 — &lt; 100 lần/phút</option><option value="0">0 — Không có</option></select></div>
          <div class="field"><label for="apG">Phản xạ (Grimace)</label><select id="apG"><option value="2">2 — Khóc to / ho / hắt hơi</option><option value="1">1 — Nhăn mặt nhẹ</option><option value="0">0 — Không phản xạ</option></select></div>
          <div class="field"><label for="apAc">Trương lực cơ (Activity)</label><select id="apAc"><option value="2">2 — Cử động tích cực</option><option value="1">1 — Gấp nhẹ chi</option><option value="0">0 — Mềm nhũn</option></select></div>
          <div class="field"><label for="apR">Hô hấp (Respiration)</label><select id="apR"><option value="2">2 — Khóc tốt, thở đều</option><option value="1">1 — Chậm, không đều</option><option value="0">0 — Không thở</option></select></div>
        </div>
        <div id="apOut" class="beta-out"></div>
        <div class="beta-formula">7–10: tốt · 4–6: ngạt nhẹ–trung bình · 0–3: ngạt nặng (hồi sức tích cực).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['apA','apP','apG','apAc','apR'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        const cls = s >= 7 ? 'Bình thường / tốt' : s >= 4 ? 'Ngạt nhẹ–trung bình' : 'Ngạt nặng';
        document.getElementById('apOut').innerHTML = `<div class="beta-big">Apgar = ${s} / 10 · ${cls}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 107-108: Gestational Age & EDD (Naegele)
  B.register({
    id: 'peds-edd',
    stt: '107–108',
    name: 'Tính tuổi thai & ngày dự sinh (EDD)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'A',
    desc: 'Tính tuổi thai (tuần/ngày) và ngày dự sinh theo ngày đầu kỳ kinh cuối (LMP).',
    keywords: 'tuoi thai ngay du sinh edd lmp san khoa',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tuổi thai &amp; ngày dự sinh (Naegele)</h3>
        <div class="grid">
          <div class="field"><label for="edLmp">Ngày đầu kỳ kinh cuối (LMP)</label><input id="edLmp" type="date"></div>
        </div>
        <div id="edOut" class="beta-out">Chọn ngày đầu kỳ kinh cuối.</div>
        <div class="beta-formula"><code>EDD = LMP + 280 ngày (40 tuần)</code>. Khuyến nghị đối chiếu thêm siêu âm quý 1.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const v = document.getElementById('edLmp').value;
        const out = document.getElementById('edOut');
        if (!v) return;
        const lmp = new Date(v + 'T00:00:00');
        const edd = new Date(lmp.getTime() + 280 * 86400000);
        const now = new Date();
        const days = Math.floor((now - lmp) / 86400000);
        const w = Math.floor(days / 7), d = days % 7;
        out.innerHTML = `<div class="beta-big">Ngày dự sinh: ${edd.toLocaleDateString('vi-VN')}</div><div style="margin-top:6px;">Tuổi thai ước tính hôm nay: <strong>${w >= 0 ? `${w} tuần ${d} ngày` : 'Ngày LMP ở tương lai'}</strong>.</div>`;
      };
      root.querySelector('#edLmp')?.addEventListener('change', calc);
    },
  });

  // STT 105: Kramer Jaundice
  B.register({
    id: 'peds-kramer',
    stt: '105',
    name: 'Kramer (phân vùng vàng da sơ sinh)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'B',
    desc: 'Ước lượng tương quan Bilirubin toàn phần theo vùng vàng da lâm sàng (1–5).',
    keywords: 'kramer vang da so sinh bilirubin',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân vùng vàng da Kramer</h3>
        <div class="field"><label for="krSel">Vùng vàng da lan rộng nhất</label><select id="krSel">
          <option value="Vùng 1 (đầu, cổ) · ~100 μmol/L (5–6 mg/dL)">Vùng 1 — Đầu &amp; cổ (~5–6 mg/dL)</option>
          <option value="Vùng 2 (đến rốn) · ~150 μmol/L (9 mg/dL)">Vùng 2 — Ngực đến rốn (~9 mg/dL)</option>
          <option value="Vùng 3 (đến gối) · ~200 μmol/L (12 mg/dL)">Vùng 3 — Bụng dưới đến gối (~12 mg/dL)</option>
          <option value="Vùng 4 (cẳng tay, cẳng chân) · ~250 μmol/L (15 mg/dL)">Vùng 4 — Cẳng tay &amp; cẳng chân (~15 mg/dL)</option>
          <option value="Vùng 5 (lòng bàn tay, bàn chân) · &gt; 250 μmol/L (&gt; 15 mg/dL)">Vùng 5 — Lòng bàn tay &amp; bàn chân (&gt; 15 mg/dL)</option>
        </select></div>
        <div id="krOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Lưu ý: Kramer chỉ là ước lượng lâm sàng — luôn định lượng Bilirubin máu khi cần quyết định chiếu đèn/thay máu.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        document.getElementById('krOut').innerHTML = `<div class="beta-big">${document.getElementById('krSel').value}</div>`;
      };
      root.querySelector('#krSel')?.addEventListener('change', calc);
      calc();
    },
  });
})();
