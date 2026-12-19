/* iASupportDrDTT Beta Module: Bổ sung toàn bộ các công cụ tính & hỗ trợ còn lại (loại trừ todieutri & mukbang) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 101: Pediatric Medication Dose + Syrup Volume (mL)
  B.register({
    id: 'peds-med-dose',
    stt: '101',
    name: 'Tính liều thuốc trẻ em (mg/kg → mL siro/ống)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'A',
    desc: 'Tính liều trẻ em theo cân nặng (mg/kg/lần hoặc /ngày) và quy đổi sang mL siro/dung dịch.',
    keywords: 'nhi khoa lieu thuoc tre em siro mg/kg ml',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Liều thuốc trẻ em (mg/kg → mL)</h3>
        <div class="grid">
          <div class="field"><label for="pmW">Cân nặng trẻ (kg)</label><input id="pmW" type="number" step="0.1" placeholder="vd: 12"></div>
          <div class="field"><label for="pmMgKg">Liều chỉ định (mg/kg/ngày)</label><input id="pmMgKg" type="number" step="0.5" placeholder="vd: 50"></div>
          <div class="field"><label for="pmDiv">Số lần chia / ngày</label><input id="pmDiv" type="number" step="1" value="2"></div>
          <div class="field"><label for="pmConcMg">Hàm lượng siro (mg)</label><input id="pmConcMg" type="number" step="1" placeholder="vd: 250"></div>
          <div class="field"><label for="pmConcMl">Trong thể tích (mL)</label><input id="pmConcMl" type="number" step="1" value="5"></div>
        </div>
        <div id="pmOut" class="beta-out">Nhập cân nặng và liều mg/kg/ngày.</div>
        <div class="beta-formula"><code>Liều/lần (mg) = (kg × mg/kg/ngày) / số lần</code> · <code>mL/lần = Liều/lần × (mL pha / mg pha)</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('pmW'), mk = num('pmMgKg'), div = Math.max(1, num('pmDiv') ?? 1);
        const cmg = num('pmConcMg'), cml = num('pmConcMl') ?? 5;
        const out = document.getElementById('pmOut');
        if (!w || mk == null) { out.innerHTML = 'Nhập cân nặng (>0) và liều mg/kg/ngày.'; return; }
        const day = w * mk, per = day / div;
        const ml = cmg && cmg > 0 ? per * (cml / cmg) : null;
        out.innerHTML = `<div class="beta-big">${fmt(per, 1)} mg/lần (${fmt(day, 1)} mg/ngày)${ml != null ? ` · ${fmt(ml, 2)} mL/lần` : ''}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 110: Pediatric Growth Quick Assessment (BMI & weight/height reference)
  B.register({
    id: 'peds-growth',
    stt: '110',
    name: 'Đánh giá tăng trưởng trẻ em (theo tuổi)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'B',
    desc: 'Ước tính cân nặng/chiều cao kỳ vọng theo tuổi và BMI trẻ em (tham khảo WHO).',
    keywords: 'bieu do tang truong tre em chieu cao can nang who',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Đánh giá tăng trưởng trẻ em (ước tính nhanh)</h3>
        <div class="grid">
          <div class="field"><label for="pgAge">Tuổi trẻ (năm)</label><input id="pgAge" type="number" step="0.5" placeholder="vd: 4"></div>
          <div class="field"><label for="pgW">Cân nặng thực (kg)</label><input id="pgW" type="number" step="0.1" placeholder="vd: 15"></div>
          <div class="field"><label for="pgH">Chiều cao thực (cm)</label><input id="pgH" type="number" step="0.5" placeholder="vd: 102"></div>
        </div>
        <div id="pgOut" class="beta-out">Nhập tuổi, cân nặng và chiều cao.</div>
        <div class="beta-formula">Công thức ước tính nhanh (1–10 tuổi): <code>CN kỳ vọng ≈ 2×Tuổi + 8</code> (kg) · <code>CC kỳ vọng ≈ 6×Tuổi + 77</code> (cm). Luôn đối chiếu biểu đồ Z-score WHO theo giới để chẩn đoán chính thức.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const a = num('pgAge'), w = num('pgW'), h = num('pgH');
        const out = document.getElementById('pgOut');
        if (a == null || a < 0) { out.innerHTML = 'Nhập tuổi trẻ.'; return; }
        const expW = a >= 1 && a <= 10 ? 2 * a + 8 : null;
        const expH = a >= 2 && a <= 12 ? 6 * a + 77 : null;
        const bmi = w && h ? w / ((h / 100) ** 2) : null;
        const rows = [];
        if (expW != null) rows.push(`Cân nặng kỳ vọng tham khảo (~${fmt(a,1)}t): <strong>${fmt(expW, 1)} kg</strong>${w ? ` (thực: ${fmt(w,1)} kg, ${fmt((w/expW)*100,0)}%)` : ''}`);
        if (expH != null) rows.push(`Chiều cao kỳ vọng tham khảo (~${fmt(a,1)}t): <strong>${fmt(expH, 0)} cm</strong>${h ? ` (thực: ${fmt(h,0)} cm)` : ''}`);
        if (bmi != null) rows.push(`BMI hiện tại: <strong>${fmt(bmi, 1)} kg/m²</strong> (đối chiếu bách phân vị WHO theo tuổi/giới)`);
        out.innerHTML = rows.length ? rows.join('<br/>') : 'Đã ghi nhận thông tin — nhập thêm cân nặng/chiều cao để đối chiếu.';
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 111: Pediatric BSA (Haycock)
  B.register({
    id: 'peds-bsa-haycock',
    stt: '111',
    name: 'Diện tích da trẻ em (BSA Haycock)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'A',
    desc: 'Công thức Haycock chuyên biệt cho trẻ sơ sinh và trẻ em.',
    keywords: 'bsa tre em haycock dien tich da nhi khoa',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Diện tích da trẻ em (Haycock)</h3>
        <div class="grid">
          <div class="field"><label for="phH">Chiều cao (cm)</label><input id="phH" type="number" step="0.5" placeholder="vd: 85"></div>
          <div class="field"><label for="phW">Cân nặng (kg)</label><input id="phW" type="number" step="0.1" placeholder="vd: 11"></div>
        </div>
        <div id="phOut" class="beta-out">Nhập chiều cao và cân nặng trẻ.</div>
        <div class="beta-formula"><code>BSA Haycock = 0,024265 × (Chiều cao cm)^0,3964 × (Cân nặng kg)^0,5378</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const h = num('phH'), w = num('phW');
        const out = document.getElementById('phOut');
        if (!h || !w) { out.innerHTML = 'Nhập chiều cao và cân nặng (>0).'; return; }
        const bsa = 0.024265 * Math.pow(h, 0.3964) * Math.pow(w, 0.5378);
        const mos = Math.sqrt((h * w) / 3600);
        out.innerHTML = `<div class="beta-big">BSA Haycock = ${fmt(bsa, 3)} m²</div><div style="margin-top:6px;">So sánh Mosteller: ${fmt(mos, 3)} m².</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 112: Pediatric Energy Needs
  B.register({
    id: 'peds-kcal',
    stt: '112',
    name: 'Nhu cầu năng lượng trẻ em (kcal/ngày)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'A',
    desc: 'Ước tính nhu cầu năng lượng theo lứa tuổi và cân nặng trẻ.',
    keywords: 'nhu cau nang luong tre em kcal nhi khoa',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Nhu cầu năng lượng trẻ em</h3>
        <div class="grid">
          <div class="field"><label for="pkAge">Nhóm tuổi</label><select id="pkAge">
            <option value="110">0–6 tháng (~108–110 kcal/kg)</option>
            <option value="98">6–12 tháng (~98 kcal/kg)</option>
            <option value="90">1–3 tuổi (~90 kcal/kg)</option>
            <option value="75">4–6 tuổi (~75 kcal/kg)</option>
            <option value="60">7–10 tuổi (~60 kcal/kg)</option>
            <option value="45">11–14 tuổi (~45 kcal/kg)</option>
          </select></div>
          <div class="field"><label for="pkW">Cân nặng trẻ (kg)</label><input id="pkW" type="number" step="0.1" placeholder="vd: 12"></div>
        </div>
        <div id="pkOut" class="beta-out">Nhập cân nặng trẻ.</div>
        <div class="beta-formula">Ước tính cơ bản theo lứa tuổi — điều chỉnh tăng khi sốt/stress hoặc giảm khi thở máy an thần sâu.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const k = Number(document.getElementById('pkAge').value), w = num('pkW');
        const out = document.getElementById('pkOut');
        if (!w) { out.innerHTML = 'Nhập cân nặng (>0).'; return; }
        out.innerHTML = `<div class="beta-big">Nhu cầu ước tính ≈ ${fmt(w * k, 0)} kcal/ngày (${k} kcal/kg/ngày)</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 130: Anesthesia Drug Doses
  B.register({
    id: 'surg-anes-drugs',
    stt: '130',
    name: 'Tính liều thuốc gây mê cơ bản (theo cân nặng)',
    cat: 'surgery',
    catLabel: 'Ngoại khoa – Gây mê',
    group: 'A',
    desc: 'Ước tính liều khởi mê & liều tối đa tham khảo: Propofol, Fentanyl, Rocuronium, Ketamine, Lidocaine.',
    keywords: 'gay me propofol fentanyl rocuronium ketamine lidocaine lieu thuoc',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Liều thuốc gây mê cơ bản (tham khảo)</h3>
        <div class="grid">
          <div class="field"><label for="anW">Cân nặng (kg)</label><input id="anW" type="number" step="0.5" value="60"></div>
        </div>
        <div id="anOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Liều tham khảo người lớn khỏe mạnh — luôn giảm liều ở người cao tuổi, sốc, suy gan/thận và chuẩn độ theo đáp ứng.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('anW') ?? 60;
        document.getElementById('anOut').innerHTML = `
          • <strong>Propofol khởi mê (1,5–2,5 mg/kg):</strong> ${fmt(w*1.5,0)}–${fmt(w*2.5,0)} mg<br/>
          • <strong>Fentanyl khởi mê (1–2 mcg/kg):</strong> ${fmt(w*1,0)}–${fmt(w*2,0)} mcg<br/>
          • <strong>Rocuronium thường (0,6 mg/kg):</strong> ${fmt(w*0.6,1)} mg · <strong>RSI (1,2 mg/kg):</strong> ${fmt(w*1.2,1)} mg<br/>
          • <strong>Ketamine TM (1–2 mg/kg):</strong> ${fmt(w*1,0)}–${fmt(w*2,0)} mg<br/>
          • <strong>Lidocaine tối đa không Adrenaline (4,5 mg/kg, max 300 mg):</strong> ${fmt(Math.min(300, w*4.5),0)} mg<br/>
          • <strong>Lidocaine tối đa có Adrenaline (7 mg/kg, max 500 mg):</strong> ${fmt(Math.min(500, w*7),0)} mg`;
      };
      root.querySelector('#anW')?.addEventListener('input', calc);
      calc();
    },
  });

  // STT 132: RDW
  B.register({
    id: 'heme-rdw',
    stt: '132',
    name: 'Tính RDW (độ phân bố kích thước hồng cầu)',
    cat: 'heme',
    catLabel: 'Huyết học – Đông máu',
    group: 'A',
    desc: 'Tính RDW-CV từ độ lệch chuẩn (SD) thể tích hồng cầu và MCV.',
    keywords: 'rdw mcv thieu mau hong cau huyet hoc',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính RDW-CV</h3>
        <div class="grid">
          <div class="field"><label for="rdSd">SD của thể tích hồng cầu (fL)</label><input id="rdSd" type="number" step="0.1" placeholder="vd: 12"></div>
          <div class="field"><label for="rdMcv">MCV (fL)</label><input id="rdMcv" type="number" step="0.1" placeholder="vd: 88"></div>
        </div>
        <div id="rdOut" class="beta-out">Nhập SD và MCV để tính RDW-CV.</div>
        <div class="beta-formula"><code>RDW-CV (%) = (SD / MCV) × 100</code>. Bình thường: 11,5–14,5%.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const sd = num('rdSd'), mcv = num('rdMcv');
        const out = document.getElementById('rdOut');
        if (!sd || !mcv) { out.innerHTML = 'Nhập SD và MCV (>0).'; return; }
        const rdw = (sd / mcv) * 100;
        out.innerHTML = `<div class="beta-big">RDW-CV = ${fmt(rdw, 1)}% (${rdw > 14.5 ? 'tăng — hồng cầu không đều / anisocytosis' : 'bình thường'})</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 136-138: Coagulation Evaluation, Platelet Ratio & IMPROVE Bleeding Risk
  B.register({
    id: 'heme-coag-bleed',
    stt: '136–138',
    name: 'Đánh giá đông máu, tỷ số tiểu cầu & nguy cơ chảy máu',
    cat: 'heme',
    catLabel: 'Huyết học – Đông máu',
    group: 'B',
    desc: 'Phân tích nhanh PT/INR/aPTT, tính % thay đổi tiểu cầu và sàng lọc nguy cơ chảy máu.',
    keywords: 'dong mau pt inr aptt tieu cau chay mau improve',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Đông máu &amp; Tỷ số tiểu cầu</h3>
        <div class="grid">
          <div class="field"><label for="cgInr">INR</label><input id="cgInr" type="number" step="0.05" placeholder="vd: 1.1"></div>
          <div class="field"><label for="cgAptt">aPTT bệnh nhân (giây)</label><input id="cgAptt" type="number" step="0.1" placeholder="vd: 32"></div>
          <div class="field"><label for="cgApttC">aPTT chứng (giây, mặc định 30)</label><input id="cgApttC" type="number" step="0.1" value="30"></div>
          <div class="field"><label for="cgPlt0">Tiểu cầu ban đầu (G/L)</label><input id="cgPlt0" type="number" step="1" placeholder="vd: 220"></div>
          <div class="field"><label for="cgPlt1">Tiểu cầu hiện tại (G/L)</label><input id="cgPlt1" type="number" step="1" placeholder="vd: 95"></div>
        </div>
        <div id="cgOut" class="beta-out">Nhập INR, aPTT hoặc cặp tiểu cầu để phân tích.</div>
        <div class="beta-formula">Cảnh báo: <strong>giảm ≥ 50% tiểu cầu</strong> sau dùng Heparin 5–10 ngày cần nghĩ tới HIT (tính thêm thang điểm 4Ts).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const inr = num('cgInr'), aptt = num('cgAptt'), apttC = num('cgApttC') ?? 30, p0 = num('cgPlt0'), p1 = num('cgPlt1');
        const rows = [];
        if (inr != null) rows.push(`<strong>INR ${fmt(inr,2)}:</strong> ${inr > 1.5 ? 'kéo dài' : 'bình thường (không dùng kháng đông)'}`);
        if (aptt != null && apttC > 0) {
          const r = aptt / apttC;
          rows.push(`<strong>aPTT ratio:</strong> ${fmt(r, 2)} (${r > 1.25 ? 'kéo dài' : 'bình thường'})`);
        }
        if (p0 && p1 != null && p0 > 0) {
          const pct = ((p1 - p0) / p0) * 100;
          rows.push(`<strong>Biến động tiểu cầu:</strong> ${pct >= 0 ? '+' : ''}${fmt(pct, 1)}% (${pct <= -50 ? '⚠️ giảm ≥ 50% — theo dõi HIT/tiêu thụ' : 'theo dõi diễn biến'})`);
        }
        document.getElementById('cgOut').innerHTML = rows.length ? rows.join('<br/>') : 'Nhập thông số cần đánh giá.';
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 100: Blood Glucose Series Analysis (TIR, Mean, CV%)
  B.register({
    id: 'endo-glu-series',
    stt: '100',
    name: 'Phân tích chuỗi đường huyết (TB, TIR, CV%)',
    cat: 'endo',
    catLabel: 'Nội tiết – Chuyển hóa',
    group: 'B',
    desc: 'Nhập nhiều giá trị đường huyết (mmol/L, cách nhau dấu phẩy) để tính TB, % trong đích (3,9–10,0), CV%.',
    keywords: 'phan tich duong huyet tir cv dai thao duong',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân tích chuỗi đường huyết (mmol/L)</h3>
        <div class="field"><label for="gsList">Danh sách giá trị (cách nhau dấu phẩy)</label><input id="gsList" type="text" placeholder="vd: 5.4, 7.8, 11.2, 6.9, 4.2, 8.5"></div>
        <div id="gsOut" class="beta-out" style="margin-top:10px;">Nhập ít nhất 2 mốc đường huyết (mmol/L).</div>
        <div class="beta-formula">Mục tiêu tham khảo CGM: <strong>TIR (3,9–10,0 mmol/L) &gt; 70%</strong> · <strong>CV ≤ 36%</strong> (độ dao động ổn định).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const raw = document.getElementById('gsList').value;
        const vals = raw.split(/[,\s;]+/).map((s) => parseFloat(s)).filter((n) => Number.isFinite(n) && n > 0);
        const out = document.getElementById('gsOut');
        if (vals.length < 2) { out.innerHTML = 'Nhập ít nhất 2 số hợp lệ.'; return; }
        const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
        const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
        const cv = (sd / mean) * 100;
        const tir = (vals.filter((v) => v >= 3.9 && v <= 10.0).length / vals.length) * 100;
        const low = vals.filter((v) => v < 3.9).length;
        const high = vals.filter((v) => v > 10.0).length;
        out.innerHTML = `<div class="beta-big">TB: ${fmt(mean, 1)} mmol/L · TIR: ${fmt(tir, 0)}% · CV: ${fmt(cv, 1)}%</div>
          <div style="margin-top:6px;">• Tổng ${vals.length} mốc · Hạ ĐH (&lt;3,9): <strong>${low}</strong> · Tăng ĐH (&gt;10): <strong>${high}</strong> · SD: ${fmt(sd, 2)}.</div>`;
      };
      root.querySelector('#gsList')?.addEventListener('input', calc);
    },
  });

  // STT 147, 151: Comprehensive Lab & Organ Function Dashboard
  B.register({
    id: 'smart-organ-dash',
    stt: '147, 151',
    name: 'Tổng hợp xét nghiệm & chức năng cơ quan',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'B',
    desc: 'Nhập các chỉ số Thận, Gan, Hô hấp, Tuần hoàn, Huyết học để tự tóm tắt trạng thái cơ quan.',
    keywords: 'phan tich xet nghiem tong hop chuc nang co quan',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tổng hợp chức năng cơ quan (1 màn hình)</h3>
        <div class="grid">
          <div class="field"><label for="odCr">Creatinin (μmol/L)</label><input id="odCr" type="number"></div>
          <div class="field"><label for="odBil">Bilirubin (μmol/L)</label><input id="odBil" type="number"></div>
          <div class="field"><label for="odPf">PaO₂/FiO₂ (mmHg)</label><input id="odPf" type="number"></div>
          <div class="field"><label for="odMap">MAP (mmHg)</label><input id="odMap" type="number"></div>
          <div class="field"><label for="odPlt">Tiểu cầu (G/L)</label><input id="odPlt" type="number"></div>
          <div class="field"><label for="odLac">Lactat (mmol/L)</label><input id="odLac" type="number" step="0.1"></div>
        </div>
        <div id="odOut" class="beta-out">Nhập các thông số hiện có để tóm tắt nhanh.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const cr = num('odCr'), bil = num('odBil'), pf = num('odPf'), map = num('odMap'), plt = num('odPlt'), lac = num('odLac');
        const rows = [];
        if (cr != null) rows.push(`• <strong>Thận:</strong> Scr ${fmt(cr,0)} μmol/L (${cr > 110 ? 'tăng — kiểm tra AKI/CKD' : 'bình thường tham khảo'})`);
        if (bil != null) rows.push(`• <strong>Gan:</strong> Bil ${fmt(bil,0)} μmol/L (${bil > 21 ? 'tăng' : 'bình thường'})`);
        if (pf != null) rows.push(`• <strong>Hô hấp:</strong> P/F ${fmt(pf,0)} (${pf <= 200 ? 'suy oxy hóa vừa–nặng' : pf <= 300 ? 'suy nhẹ' : 'ổn'})`);
        if (map != null) rows.push(`• <strong>Tuần hoàn:</strong> MAP ${fmt(map,0)} mmHg (${map < 65 ? 'thấp < 65' : 'đạt ngưỡng ≥ 65'})`);
        if (plt != null) rows.push(`• <strong>Đông máu:</strong> TC ${fmt(plt,0)} G/L (${plt < 100 ? 'giảm < 100' : plt < 150 ? 'giảm nhẹ' : 'ổn'})`);
        if (lac != null) rows.push(`• <strong>Tưới máu mô:</strong> Lactat ${fmt(lac,1)} mmol/L (${lac >= 4 ? 'tăng nặng ≥ 4' : lac >= 2 ? 'tăng ≥ 2' : 'bình thường'})`);
        document.getElementById('odOut').innerHTML = rows.length ? rows.join('<br/>') : 'Chưa có dữ liệu nhập.';
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 152: Beta Patient Profiles Manager (isolated in iasupport_beta_v1)
  B.register({
    id: 'smart-patients-beta',
    stt: '152',
    name: 'Quản lý hồ sơ bệnh nhân (riêng Beta)',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Lưu danh sách bệnh nhân thử nghiệm riêng trong Beta, tuyệt đối không ảnh hưởng Alpha.',
    keywords: 'ho so benh nhan quan ly luu beta',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Quản lý hồ sơ bệnh nhân (Beta storage)</h3>
        <div class="grid">
          <div class="field"><label for="bpName">Mã / Tên viết tắt</label><input id="bpName" type="text" placeholder="vd: BN01 - Nam 65t"></div>
          <div class="field"><label for="bpDx">Chẩn đoán chính</label><input id="bpDx" type="text" placeholder="vd: Viêm phổi cộng đồng"></div>
          <div class="field"><label for="bpNote">Ghi chú nhanh</label><input id="bpNote" type="text" placeholder="vd: CrCl 42, hạ Na+ 128"></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button type="button" class="beta-mini-btn" id="bpAddBtn">+ Lưu hồ sơ Beta</button>
          <button type="button" class="beta-mini-btn" id="bpClrBtn">Xóa tất cả</button>
        </div>
        <div id="bpOut" class="beta-out" style="margin-top:10px;"></div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const list = B.loadState().betaPatients || [];
        document.getElementById('bpOut').innerHTML = list.length ? list.map((x, i) => `<div>${i + 1}. <strong>${B.esc(x.n)}</strong> — ${B.esc(x.dx)} (${B.esc(x.note || '—')})</div>`).join('') : 'Chưa có hồ sơ thử nghiệm nào.';
      };
      root.querySelector('#bpAddBtn')?.addEventListener('click', () => {
        const n = document.getElementById('bpName').value.trim();
        if (!n) return;
        const list = B.loadState().betaPatients || [];
        list.push({ n, dx: document.getElementById('bpDx').value.trim(), note: document.getElementById('bpNote').value.trim() });
        B.saveState({ betaPatients: list });
        document.getElementById('bpName').value = '';
        renderList();
      });
      root.querySelector('#bpClrBtn')?.addEventListener('click', () => { B.saveState({ betaPatients: [] }); renderList(); });
      renderList();
    },
  });

  // STT 153: Treatment Log (Beta)
  B.register({
    id: 'smart-tx-log',
    stt: '153',
    name: 'Nhật ký điều trị (Beta)',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Ghi nhanh thuốc, dịch truyền, diễn biến và xét nghiệm theo thời gian.',
    keywords: 'nhat ky dieu tri thuoc dich truyen dien bien',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Nhật ký điều trị (Beta)</h3>
        <div class="grid">
          <div class="field"><label for="txType">Loại</label><select id="txType"><option>Thuốc</option><option>Dịch truyền</option><option>Xét nghiệm</option><option>Diễn biến</option></select></div>
          <div class="field"><label for="txText">Nội dung</label><input id="txText" type="text" placeholder="vd: Meropenem 1g TM q8h"></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button type="button" class="beta-mini-btn" id="txAddBtn">+ Thêm dòng</button>
          <button type="button" class="beta-mini-btn" id="txClrBtn">Xóa nhật ký</button>
        </div>
        <div id="txOut" class="beta-out" style="margin-top:10px;"></div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const list = B.loadState().txLog || [];
        document.getElementById('txOut').innerHTML = list.length ? list.map((x) => `<div><strong>[${B.esc(x.time)}] ${B.esc(x.type)}:</strong> ${B.esc(x.txt)}</div>`).join('') : 'Chưa có ghi nhận điều trị.';
      };
      root.querySelector('#txAddBtn')?.addEventListener('click', () => {
        const txt = document.getElementById('txText').value.trim();
        if (!txt) return;
        const list = B.loadState().txLog || [];
        list.push({ time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), type: document.getElementById('txType').value, txt });
        B.saveState({ txLog: list });
        document.getElementById('txText').value = '';
        renderList();
      });
      root.querySelector('#txClrBtn')?.addEventListener('click', () => { B.saveState({ txLog: [] }); renderList(); });
      renderList();
    },
  });

  // STT 154-156: Quick Drug Lookup + Duplicate Active Ingredient & Interaction Checker
  B.register({
    id: 'smart-drug-check',
    stt: '154–156',
    name: 'Tra cứu thuốc, trùng hoạt chất & tương tác nhanh',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Kiểm tra cục bộ các cặp tương tác quan trọng và trùng lặp hoạt chất thường gặp.',
    keywords: 'tra cuu thuoc tuong tac trung hoat chat canh bao',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Kiểm tra tương tác &amp; trùng hoạt chất (bộ quy tắc cục bộ)</h3>
        <div class="field"><label for="dcInput">Nhập danh sách thuốc / hoạt chất (cách nhau dấu phẩy)</label><input id="dcInput" type="text" placeholder="vd: Paracetamol, Efferalgan, Warfarin, Ibuprofen"></div>
        <div id="dcOut" class="beta-out" style="margin-top:10px;">Nhập từ 2 thuốc trở lên để quét quy tắc cảnh báo cục bộ.</div>
        <div class="beta-formula">Lưu ý: bộ kiểm tra nhanh offline chỉ chứa các nhóm nguy cơ phổ biến — không thay thế dược thư quốc gia hay phần mềm tương tác chuyên sâu.</div>
      </div>`,
    bind: (root) => {
      const ALIASES = {
        paracetamol: ['paracetamol','acetaminophen','efferalgan','panadol','hapacol'],
        nsaid: ['ibuprofen','diclofenac','meloxicam','naproxen','ketorolac','celecoxib','aspirin'],
        anticoag: ['warfarin','enoxaparin','heparin','rivaroxaban','apixaban','dabigatran'],
        k_sparing: ['spironolactone','amiloride','losartan','enalapril','ramipril','valsartan','telmisartan'],
        qt: ['amiodarone','azithromycin','levofloxacin','ciprofloxacin','haloperidol','ondansetron'],
      };
      const PAIRS = [
        { a: 'anticoag', b: 'nsaid', msg: '⚠️ Tăng mạnh nguy cơ xuất huyết (kháng đông + NSAID).' },
        { a: 'k_sparing', b: 'k_sparing', msg: '⚠️ Nguy cơ tăng Kali máu khi phối hợp 2 thuốc giữ K⁺ / ức chế RAAS.' },
        { a: 'qt', b: 'qt', msg: '⚠️ Phối hợp ≥ 2 thuốc kéo dài khoảng QT — theo dõi QTc.' },
      ];
      const calc = () => {
        const items = document.getElementById('dcInput').value.toLowerCase().split(/[,\n;]+/).map((s) => s.trim()).filter(Boolean);
        const out = document.getElementById('dcOut');
        if (items.length < 2) { out.innerHTML = 'Nhập ít nhất 2 thuốc.'; return; }
        const warns = [];
        // Check duplicate paracetamol
        const paraHits = items.filter((it) => ALIASES.paracetamol.some((a) => it.includes(a)));
        if (paraHits.length >= 2) warns.push(`⚠️ <strong>Nghi trùng hoạt chất Paracetamol:</strong> ${paraHits.map(B.esc).join(', ')} (kiểm tra trần 3–4 g/ngày).`);
        // Check pairs
        PAIRS.forEach((p) => {
          const hitA = items.filter((it) => ALIASES[p.a].some((k) => it.includes(k)));
          const hitB = items.filter((it) => ALIASES[p.b].some((k) => it.includes(k)));
          if (p.a === p.b && hitA.length >= 2) warns.push(`${p.msg} (${hitA.map(B.esc).join(' + ')})`);
          else if (p.a !== p.b && hitA.length && hitB.length) warns.push(`${p.msg} (${hitA[0]} + ${hitB[0]})`);
        });
        out.innerHTML = warns.length ? warns.join('<br/>') : 'Chưa phát hiện cảnh báo trong bộ quy tắc cục bộ.';
      };
      root.querySelector('#dcInput')?.addEventListener('input', calc);
    },
  });

  // STT 162-163: Formula & Score Index Reference
  B.register({
    id: 'smart-index',
    stt: '162–163',
    name: 'Thư viện tra cứu nhanh công thức & thang điểm',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Danh mục tổng hợp các công thức và thang điểm đã tích hợp trong Beta (nhấn để mở thẳng).',
    keywords: 'thu vien cong thuc thang diem tra cuu',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thư viện công thức &amp; thang điểm Beta</h3>
        <div id="idxOut" class="beta-out"></div>
      </div>`,
    bind: () => {
      const list = window.IABeta.tools.filter((t) => t.id !== 'smart-index');
      document.getElementById('idxOut').innerHTML = `Hiện có <strong>${list.length}</strong> module động + 5 công cụ Beta nền = <strong>${list.length + 5} công cụ</strong>:<br/><br/>` +
        list.map((t) => `• <strong>STT ${B.esc(t.stt || '—')}</strong> — ${B.esc(t.name)} <span style="color:#94a3b8;">(${B.esc(t.catLabel)})</span>`).join('<br/>');
    },
  });
})();
