/* iASupportDrDTT Beta Module: Các thang điểm chuyên sâu còn lại (GRACE, APACHE II, PSI/PORT, HACOR, NIHSS, Bilirubin sơ sinh, Bishop, Caprini, ARISCAT, Aldrete) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 41: GRACE (simplified rapid clinical stratification)
  B.register({
    id: 'cardio-grace',
    stt: '41',
    name: 'GRACE Score (hội chứng vành cấp)',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'B',
    desc: 'Ước tính nhanh điểm GRACE phân tầng nguy cơ tử vong nội viện (ACS).',
    keywords: 'grace score hoi chung vanh cap acs nstemi stemi',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">GRACE Score (phân tầng nhanh)</h3>
        <div class="grid">
          <div class="field"><label for="grAge">Tuổi (năm)</label><input id="grAge" type="number" value="65"></div>
          <div class="field"><label for="grHr">Nhịp tim (/phút)</label><input id="grHr" type="number" value="85"></div>
          <div class="field"><label for="grSbp">HA tâm thu (mmHg)</label><input id="grSbp" type="number" value="125"></div>
          <div class="field"><label for="grCr">Creatinin (mg/dL)</label><input id="grCr" type="number" step="0.1" value="1.0"></div>
          <div class="field"><label for="grKillip">Phân độ Killip</label><select id="grKillip"><option value="0">Killip I (0)</option><option value="20">Killip II (+20)</option><option value="39">Killip III (+39)</option><option value="59">Killip IV (+59)</option></select></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;">
          <label><input type="checkbox" id="grArr"> Ngừng tim lúc nhập viện (+39)</label>
          <label><input type="checkbox" id="grSt"> Biến đổi đoạn ST (+28)</label>
          <label><input type="checkbox" id="grEnz"> Tăng men tim (+14)</label>
        </div>
        <div id="grOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Bản ước tính tham khảo theo bảng quy đổi điểm GRACE 1.0: ≤ 108 thấp · 109–140 trung bình · &gt; 140 cao.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const age = num('grAge') ?? 65, hr = num('grHr') ?? 85, sbp = num('grSbp') ?? 125, cr = num('grCr') ?? 1;
        const pAge = age < 30 ? 0 : age < 40 ? 8 : age < 50 ? 25 : age < 60 ? 41 : age < 70 ? 58 : age < 80 ? 75 : age < 90 ? 91 : 100;
        const pHr = hr < 50 ? 0 : hr < 70 ? 3 : hr < 90 ? 9 : hr < 110 ? 15 : hr < 150 ? 24 : hr < 200 ? 38 : 46;
        const pSbp = sbp < 80 ? 58 : sbp < 100 ? 53 : sbp < 120 ? 43 : sbp < 140 ? 34 : sbp < 160 ? 24 : sbp < 200 ? 10 : 0;
        const pCr = cr < 0.4 ? 1 : cr < 0.8 ? 4 : cr < 1.2 ? 7 : cr < 1.6 ? 10 : cr < 2.0 ? 13 : cr < 4.0 ? 21 : 28;
        const kil = Number(document.getElementById('grKillip').value);
        const extra = (document.getElementById('grArr').checked ? 39 : 0) + (document.getElementById('grSt').checked ? 28 : 0) + (document.getElementById('grEnz').checked ? 14 : 0);
        const total = pAge + pHr + pSbp + pCr + kil + extra;
        const risk = total <= 108 ? 'Thấp (≤ 108)' : total <= 140 ? 'Trung bình (109–140)' : 'Cao (> 140 — ưu tiên chiến lược xâm lấn sớm)';
        document.getElementById('grOut').innerHTML = `<div class="beta-big">GRACE ≈ ${total} điểm · Nguy cơ ${risk}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 57: APACHE II (core ICU scorer)
  B.register({
    id: 'resp-apache2',
    stt: '57',
    name: 'APACHE II (mức độ nặng ICU)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Chấm điểm nhanh APACHE II từ các thông số sinh lý chính, tuổi và bệnh mạn.',
    keywords: 'apache ii icu hoi suc nang tu vong',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">APACHE II (bản tính nhanh)</h3>
        <div class="grid">
          <div class="field"><label for="apAge">Tuổi (năm)</label><input id="apAge" type="number" value="60"></div>
          <div class="field"><label for="apT">Nhiệt độ (°C)</label><input id="apT" type="number" step="0.1" value="37"></div>
          <div class="field"><label for="apMap">MAP (mmHg)</label><input id="apMap" type="number" value="80"></div>
          <div class="field"><label for="apHr">Mạch (/phút)</label><input id="apHr" type="number" value="90"></div>
          <div class="field"><label for="apRr">Nhịp thở (/phút)</label><input id="apRr" type="number" value="18"></div>
          <div class="field"><label for="apPh">pH động mạch</label><input id="apPh" type="number" step="0.01" value="7.40"></div>
          <div class="field"><label for="apNa">Na⁺ (mmol/L)</label><input id="apNa" type="number" value="138"></div>
          <div class="field"><label for="apK">K⁺ (mmol/L)</label><input id="apK" type="number" step="0.1" value="4.0"></div>
          <div class="field"><label for="apCr">Creatinin (mg/dL)</label><input id="apCr" type="number" step="0.1" value="1.0"></div>
          <div class="field"><label for="apHct">Hct (%)</label><input id="apHct" type="number" value="40"></div>
          <div class="field"><label for="apWbc">WBC (×10³/μL)</label><input id="apWbc" type="number" step="0.1" value="8"></div>
          <div class="field"><label for="apGcs">GCS (3–15)</label><input id="apGcs" type="number" min="3" max="15" value="15"></div>
          <div class="field"><label for="apChr">Bệnh mạn nặng / suy cơ quan</label><select id="apChr"><option value="0">Không (0)</option><option value="2">Sau mổ chương trình (+2)</option><option value="5">Không mổ / mổ cấp cứu (+5)</option></select></div>
        </div>
        <div id="ap2Out" class="beta-out"></div>
        <div class="beta-formula">Điểm tối đa 71 (chưa gồm điểm A–a/PaO₂ đặc hiệu khi FiO₂ ≥ 50%). Điểm càng cao nguy cơ tử vong ICU càng lớn.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const age = num('apAge') ?? 60, t = num('apT') ?? 37, map = num('apMap') ?? 80, hr = num('apHr') ?? 90, rr = num('apRr') ?? 18;
        const ph = num('apPh') ?? 7.4, na = num('apNa') ?? 138, k = num('apK') ?? 4, cr = num('apCr') ?? 1, hct = num('apHct') ?? 40, wbc = num('apWbc') ?? 8;
        const gcs = Math.min(15, Math.max(3, num('apGcs') ?? 15));
        const pAge = age <= 44 ? 0 : age <= 54 ? 2 : age <= 64 ? 3 : age <= 74 ? 5 : 6;
        const pT = (t >= 41 || t < 30) ? 4 : (t >= 39 || t < 32) ? 3 : t < 34 ? 2 : (t >= 38.5 || t < 36) ? 1 : 0;
        const pMap = (map >= 160 || map < 50) ? 4 : map >= 130 ? 3 : (map >= 110 || map < 70) ? 2 : 0;
        const pHr = (hr >= 180 || hr < 40) ? 4 : (hr >= 140 || hr < 55) ? 3 : (hr >= 110 || hr < 70) ? 2 : 0;
        const pRr = (rr >= 50 || rr < 6) ? 4 : rr >= 35 ? 3 : rr < 10 ? 2 : (rr >= 25 || rr < 12) ? 1 : 0;
        const pPh = (ph >= 7.7 || ph < 7.15) ? 4 : (ph >= 7.6 || ph < 7.25) ? 3 : ph < 7.33 ? 2 : ph >= 7.5 ? 1 : 0;
        const pNa = (na >= 180 || na < 111) ? 4 : (na >= 160 || na < 120) ? 3 : (na >= 155 || na < 130) ? 2 : na >= 150 ? 1 : 0;
        const pK = (k >= 7 || k < 2.5) ? 4 : k >= 6 ? 3 : k < 3 ? 2 : (k >= 5.5 || k < 3.5) ? 1 : 0;
        const pCr = cr >= 3.5 ? 4 : cr >= 2.0 ? 3 : (cr >= 1.5 || cr < 0.6) ? 2 : 0;
        const pHct = (hct >= 60 || hct < 20) ? 4 : (hct >= 50 || hct < 30) ? 2 : hct >= 46 ? 1 : 0;
        const pWbc = (wbc >= 40 || wbc < 1) ? 4 : (wbc >= 20 || wbc < 3) ? 2 : wbc >= 15 ? 1 : 0;
        const pGcs = 15 - gcs;
        const chr = Number(document.getElementById('apChr').value);
        const total = pAge + pT + pMap + pHr + pRr + pPh + pNa + pK + pCr + pHct + pWbc + pGcs + chr;
        document.getElementById('ap2Out').innerHTML = `<div class="beta-big">APACHE II ≈ ${total} điểm</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 61, 116: PSI / PORT
  B.register({
    id: 'resp-psi',
    stt: '61, 116',
    name: 'PSI / PORT (viêm phổi cộng đồng)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Phân lớp nguy cơ I–V viêm phổi cộng đồng theo Pneumonia Severity Index.',
    keywords: 'psi port viem phoi cong dong pneumonia',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">PSI / PORT Score</h3>
        <div class="grid">
          <div class="field"><label for="psAge">Tuổi (năm)</label><input id="psAge" type="number" value="65"></div>
          <div class="field"><label for="psSex">Giới tính</label><select id="psSex"><option value="0">Nam (Tuổi)</option><option value="-10">Nữ (Tuổi − 10)</option></select></div>
        </div>
        <div class="grid" style="grid-template-columns:1fr;margin-top:8px;">
          <label><input type="checkbox" class="ps-c" value="10"> Sống ở viện dưỡng lão (+10)</label>
          <label><input type="checkbox" class="ps-c" value="30"> Bệnh ác tính (+30)</label>
          <label><input type="checkbox" class="ps-c" value="20"> Bệnh gan (+20)</label>
          <label><input type="checkbox" class="ps-c" value="10"> Suy tim (+10) / Bệnh mạch máu não (+10) / Bệnh thận (+10)</label>
          <label><input type="checkbox" class="ps-c" value="20"> Rối loạn tri giác (+20)</label>
          <label><input type="checkbox" class="ps-c" value="20"> Nhịp thở ≥ 30 (+20)</label>
          <label><input type="checkbox" class="ps-c" value="20"> HA tâm thu &lt; 90 (+20)</label>
          <label><input type="checkbox" class="ps-c" value="15"> Nhiệt độ &lt; 35°C hoặc ≥ 40°C (+15)</label>
          <label><input type="checkbox" class="ps-c" value="30"> pH &lt; 7,35 (+30)</label>
          <label><input type="checkbox" class="ps-c" value="20"> BUN ≥ 30 mg/dL (+20) / Na⁺ &lt; 130 (+20) / PaO₂ &lt; 60 (+10)</label>
        </div>
        <div id="psOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Lớp II ≤ 70 · III 71–90 · IV 91–130 (nhập viện) · V &gt; 130 (nguy cơ cao, cân nhắc ICU).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = (num('psAge') ?? 0) + Number(document.getElementById('psSex').value);
        root.querySelectorAll('.ps-c:checked').forEach((c) => { s += Number(c.value); });
        const cls = s <= 70 ? 'Lớp II (≤70, nguy cơ thấp)' : s <= 90 ? 'Lớp III (71–90, theo dõi ngắn)' : s <= 130 ? 'Lớp IV (91–130, nhập viện)' : 'Lớp V (>130, nguy cơ rất cao)';
        document.getElementById('psOut').innerHTML = `<div class="beta-big">PSI = ${s} điểm · ${cls}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 63: HACOR
  B.register({
    id: 'resp-hacor',
    stt: '63',
    name: 'HACOR Score (dự đoán thất bại NIV)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Đánh giá nguy cơ thất bại thông khí không xâm nhập (NIV) sau 1 giờ.',
    keywords: 'hacor niv tho may khong xam nhan',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">HACOR Score</h3>
        <div class="grid">
          <div class="field"><label for="hcHr">Nhịp tim (HR)</label><select id="hcHr"><option value="0">≤ 120 (0)</option><option value="1">&gt; 120 (+1)</option></select></div>
          <div class="field"><label for="hcPh">pH máu</label><select id="hcPh"><option value="0">≥ 7,35 (0)</option><option value="2">7,30–7,34 (+2)</option><option value="3">7,25–7,29 (+3)</option><option value="4">&lt; 7,25 (+4)</option></select></div>
          <div class="field"><label for="hcGcs">GCS</label><select id="hcGcs"><option value="0">15 (0)</option><option value="2">13–14 (+2)</option><option value="5">11–12 (+5)</option><option value="10">≤ 10 (+10)</option></select></div>
          <div class="field"><label for="hcPf">PaO₂ / FiO₂</label><select id="hcPf"><option value="0">&gt; 200 (0)</option><option value="2">176–200 (+2)</option><option value="3">151–175 (+3)</option><option value="4">126–150 (+4)</option><option value="5">101–125 (+5)</option><option value="6">≤ 100 (+6)</option></select></div>
          <div class="field"><label for="hcRr">Nhịp thở (RR)</label><select id="hcRr"><option value="0">≤ 30 (0)</option><option value="1">31–35 (+1)</option><option value="2">36–40 (+2)</option><option value="3">41–45 (+3)</option><option value="4">≥ 46 (+4)</option></select></div>
        </div>
        <div id="hcOut" class="beta-out"></div>
        <div class="beta-formula">HACOR &gt; 5 sau 1 giờ thở NIV gợi ý nguy cơ thất bại cao (cân nhắc đặt NKQ sớm).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['hcHr','hcPh','hcGcs','hcPf','hcRr'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        document.getElementById('hcOut').innerHTML = `<div class="beta-big">HACOR = ${s} điểm · ${s > 5 ? 'Nguy cơ thất bại NIV cao (> 5)' : 'Nguy cơ thất bại thấp hơn (≤ 5)'}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 83: NIHSS (11 groups / 15 items)
  B.register({
    id: 'neuro-nihss',
    stt: '83',
    name: 'NIHSS (đánh giá mức độ đột quỵ)',
    cat: 'neuro',
    catLabel: 'Thần kinh – Đột quỵ',
    group: 'B',
    desc: 'Chấm điểm đầy đủ thang điểm đột quỵ NIHSS (0–42 điểm).',
    keywords: 'nihss dot quy thieu hut than kinh tieu soi huyet',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm NIHSS (0–42)</h3>
        <div class="grid">
          <div class="field"><label for="n1a">1a. Ý thức</label><select id="n1a"><option value="0">0 — Tỉnh</option><option value="1">1 — Ngủ gà</option><option value="2">2 — Lơ mơ</option><option value="3">3 — Hôn mê</option></select></div>
          <div class="field"><label for="n1b">1b. Câu hỏi (tháng/tuổi)</label><select id="n1b"><option value="0">0 — Đúng cả 2</option><option value="1">1 — Đúng 1</option><option value="2">2 — Sai cả 2</option></select></div>
          <div class="field"><label for="n1c">1c. Mệnh lệnh</label><select id="n1c"><option value="0">0 — Làm cả 2</option><option value="1">1 — Làm 1</option><option value="2">2 — Không làm</option></select></div>
          <div class="field"><label for="n2">2. Vận nhãn</label><select id="n2"><option value="0">0 — Bình thường</option><option value="1">1 — Liệt nhẹ</option><option value="2">2 — Lệch cứng</option></select></div>
          <div class="field"><label for="n3">3. Thị trường</label><select id="n3"><option value="0">0 — Không mất</option><option value="1">1 — Bán manh một phần</option><option value="2">2 — Bán manh hoàn toàn</option><option value="3">3 — Mù hai bên</option></select></div>
          <div class="field"><label for="n4">4. Liệt mặt</label><select id="n4"><option value="0">0 — Bình thường</option><option value="1">1 — Nhẹ</option><option value="2">2 — Một phần</option><option value="3">3 — Hoàn toàn</option></select></div>
          <div class="field"><label for="n5">5. Vận động tay (tổng 2 bên)</label><input id="n5" type="number" min="0" max="8" value="0"></div>
          <div class="field"><label for="n6">6. Vận động chân (tổng 2 bên)</label><input id="n6" type="number" min="0" max="8" value="0"></div>
          <div class="field"><label for="n7">7. Mất điều hòa chi</label><select id="n7"><option value="0">0 — Không</option><option value="1">1 — 1 chi</option><option value="2">2 — 2 chi</option></select></div>
          <div class="field"><label for="n8">8. Cảm giác</label><select id="n8"><option value="0">0 — Bình thường</option><option value="1">1 — Giảm nhẹ–vừa</option><option value="2">2 — Mất hoàn toàn</option></select></div>
          <div class="field"><label for="n9">9. Ngôn ngữ</label><select id="n9"><option value="0">0 — Bình thường</option><option value="1">1 — Thất ngôn nhẹ–vừa</option><option value="2">2 — Thất ngôn nặng</option><option value="3">3 — Câm hoàn toàn</option></select></div>
          <div class="field"><label for="n10">10. Rối loạn phát âm</label><select id="n10"><option value="0">0 — Bình thường</option><option value="1">1 — Nhẹ–vừa</option><option value="2">2 — Nặng</option></select></div>
          <div class="field"><label for="n11">11. Bỏ quên nửa người</label><select id="n11"><option value="0">0 — Không</option><option value="1">1 — Một phần</option><option value="2">2 — Nặng</option></select></div>
        </div>
        <div id="niOut" class="beta-out"></div>
        <div class="beta-formula">0: không triệu chứng · 1–4: nhẹ · 5–15: trung bình · 16–20: trung bình–nặng · 21–42: đột quỵ nặng.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const ids = ['n1a','n1b','n1c','n2','n3','n4','n5','n6','n7','n8','n9','n10','n11'];
        const s = ids.reduce((a, id) => a + (Number(document.getElementById(id).value) || 0), 0);
        const sev = s === 0 ? 'Không dấu TK' : s <= 4 ? 'Nhẹ' : s <= 15 ? 'Trung bình' : s <= 20 ? 'Trung bình–nặng' : 'Nặng';
        document.getElementById('niOut').innerHTML = `<div class="beta-big">NIHSS = ${s} / 42 · Mức độ: ${sev}</div>`;
      };
      root.querySelectorAll('select,input').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 104: Neonatal Bilirubin quick threshold check
  B.register({
    id: 'peds-bili',
    stt: '104',
    name: 'Đánh giá Bilirubin sơ sinh (ngưỡng chiếu đèn)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'B',
    desc: 'Ước tính nhanh ngưỡng chiếu đèn tham khảo theo tuổi giờ, tuổi thai và yếu tố nguy cơ.',
    keywords: 'bilirubin so sinh chieu den vang da aap',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Bilirubin sơ sinh (tham khảo ngưỡng AAP)</h3>
        <div class="grid">
          <div class="field"><label for="blHrs">Tuổi sau sinh (giờ)</label><input id="blHrs" type="number" value="48"></div>
          <div class="field"><label for="blVal">Bilirubin toàn phần (μmol/L)</label><input id="blVal" type="number" value="220"></div>
          <div class="field"><label for="blRisk">Nhóm nguy cơ</label><select id="blRisk"><option value="low">Nguy cơ thấp (≥ 38 tuần, khỏe)</option><option value="mid">Trung bình (35–37w hoặc có yếu tố)</option><option value="high">Nguy cơ cao (tán huyết, ngạt, albumin &lt; 30)</option></select></div>
        </div>
        <div id="blOut" class="beta-out"></div>
        <div class="beta-formula">Ngưỡng hiển thị là đường cong ước lượng tham khảo — luôn đối chiếu biểu đồ AAP 2022 hoặc phác đồ bệnh viện trước khi quyết định.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const h = num('blHrs') ?? 48, v = num('blVal') ?? 0, r = document.getElementById('blRisk').value;
        // Simple linear-clamped reference curve (μmol/L)
        const base = r === 'low' ? 170 : r === 'mid' ? 135 : 100;
        const thr = Math.min(r === 'low' ? 360 : r === 'mid' ? 305 : 255, Math.round(base + Math.min(h, 96) * 2.0));
        const res = v >= thr ? 'Vượt ngưỡng tham khảo — cân nhắc chiếu đèn & theo dõi sát' : 'Dưới ngưỡng tham khảo — tiếp tục theo dõi';
        document.getElementById('blOut').innerHTML = `<div class="beta-big">${fmt(v, 0)} μmol/L (${fmt(v / 17.1, 1)} mg/dL) · Ngưỡng tham khảo ≈ ${thr} μmol/L</div><div style="margin-top:6px;">${res}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 109: Bishop Score
  B.register({
    id: 'peds-bishop',
    stt: '109',
    name: 'Bishop Score (đánh giá cổ tử cung)',
    cat: 'peds',
    catLabel: 'Nhi khoa – Sơ sinh',
    group: 'B',
    desc: 'Đánh giá mức độ chín muồi cổ tử cung trước khởi phát chuyển dạ.',
    keywords: 'bishop score san khoa co tu cung khoi phat chuyen da',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Bishop Score (0–13)</h3>
        <div class="grid">
          <div class="field"><label for="biDil">Độ mở (cm)</label><select id="biDil"><option value="0">Đóng (0)</option><option value="1">1–2 (1)</option><option value="2">3–4 (2)</option><option value="3">≥ 5 (3)</option></select></div>
          <div class="field"><label for="biEff">Độ xóa (%)</label><select id="biEff"><option value="0">0–30% (0)</option><option value="1">40–50% (1)</option><option value="2">60–70% (2)</option><option value="3">≥ 80% (3)</option></select></div>
          <div class="field"><label for="biSta">Độ lọt ngôi</label><select id="biSta"><option value="0">−3 (0)</option><option value="1">−2 (1)</option><option value="2">−1 / 0 (2)</option><option value="3">+1 / +2 (3)</option></select></div>
          <div class="field"><label for="biCon">Mật độ</label><select id="biCon"><option value="0">Chắc (0)</option><option value="1">Vừa (1)</option><option value="2">Mềm (2)</option></select></div>
          <div class="field"><label for="biPos">Vị trí</label><select id="biPos"><option value="0">Sau (0)</option><option value="1">Trung gian (1)</option><option value="2">Trước (2)</option></select></div>
        </div>
        <div id="biOut" class="beta-out"></div>
        <div class="beta-formula">Bishop ≥ 8: cổ tử cung thuận lợi · ≤ 6: chưa thuận lợi (cân nhắc làm chín muồi cổ tử cung).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['biDil','biEff','biSta','biCon','biPos'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        document.getElementById('biOut').innerHTML = `<div class="beta-big">Bishop = ${s} / 13 · ${s >= 8 ? 'Thuận lợi' : s <= 6 ? 'Chưa thuận lợi' : 'Trung gian'}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 124: Caprini Score
  B.register({
    id: 'surg-caprini',
    stt: '124',
    name: 'Caprini Score (nguy cơ huyết khối VTE)',
    cat: 'surgery',
    catLabel: 'Ngoại khoa – Gây mê',
    group: 'B',
    desc: 'Phân tầng nguy cơ thuyên tắc huyết khối tĩnh mạch ở bệnh nhân ngoại khoa.',
    keywords: 'caprini vte huyet khoi tinh mach ngoai khoa',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Caprini Score</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="cp-c" value="1"> Tuổi 41–60 (+1) / BMI &gt; 25 (+1) / Phẫu thuật nhỏ (+1)</label>
          <label><input type="checkbox" class="cp-c" value="2"> Tuổi 61–74 (+2)</label>
          <label><input type="checkbox" class="cp-c" value="3"> Tuổi ≥ 75 (+3)</label>
          <label><input type="checkbox" class="cp-c" value="2"> Phẫu thuật lớn &gt; 45 phút (+2)</label>
          <label><input type="checkbox" class="cp-c" value="2"> Bệnh ác tính hiện tại hoặc tiền sử (+2)</label>
          <label><input type="checkbox" class="cp-c" value="2"> Nằm bất động &gt; 72 giờ (+2)</label>
          <label><input type="checkbox" class="cp-c" value="3"> Tiền sử DVT / PE (+3)</label>
          <label><input type="checkbox" class="cp-c" value="5"> Đột quỵ / Thay khớp lớn / Đa chấn thương (&lt; 1 tháng) (+5)</label>
        </div>
        <div id="capOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">0: rất thấp · 1–2: thấp · 3–4: trung bình · ≥ 5: nguy cơ cao VTE.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.cp-c:checked').forEach((c) => { s += Number(c.value); });
        const r = s === 0 ? 'Rất thấp' : s <= 2 ? 'Thấp' : s <= 4 ? 'Trung bình' : 'Cao';
        document.getElementById('capOut').innerHTML = `<div class="beta-big">Caprini = ${s} điểm · Nguy cơ VTE: ${r}</div>`;
      };
      root.querySelectorAll('.cp-c').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 125: ARISCAT
  B.register({
    id: 'surg-ariscat',
    stt: '125',
    name: 'ARISCAT (biến chứng phổi sau mổ)',
    cat: 'surgery',
    catLabel: 'Ngoại khoa – Gây mê',
    group: 'B',
    desc: 'Ước tính nguy cơ biến chứng phổi sau phẫu thuật (PPC).',
    keywords: 'ariscat bien chung phoi sau mo gay me',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">ARISCAT Score</h3>
        <div class="grid">
          <div class="field"><label for="arAge">Tuổi</label><select id="arAge"><option value="0">≤ 50 (0)</option><option value="3">51–80 (+3)</option><option value="16">&gt; 80 (+16)</option></select></div>
          <div class="field"><label for="arSp">SpO₂ trước mổ</label><select id="arSp"><option value="0">≥ 96% (0)</option><option value="8">91–95% (+8)</option><option value="24">≤ 90% (+24)</option></select></div>
          <div class="field"><label for="arInc">Vị trí mổ</label><select id="arInc"><option value="0">Ngoại vi (0)</option><option value="15">Bụng trên (+15)</option><option value="24">Trong lồng ngực (+24)</option></select></div>
          <div class="field"><label for="arDur">Thời gian mổ</label><select id="arDur"><option value="0">&lt; 2 giờ (0)</option><option value="16">2–3 giờ (+16)</option><option value="23">&gt; 3 giờ (+23)</option></select></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;">
          <label><input type="checkbox" id="arInf"> Nhiễm trùng hô hấp trong tháng qua (+17)</label>
          <label><input type="checkbox" id="arHb"> Thiếu máu Hb ≤ 10 g/dL (+11)</label>
          <label><input type="checkbox" id="arEm"> Mổ cấp cứu (+8)</label>
        </div>
        <div id="arOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">&lt; 26: thấp (1,6%) · 26–44: trung bình (13,3%) · ≥ 45: cao (42,1%).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['arAge','arSp','arInc','arDur'].reduce((a, id) => a + Number(document.getElementById(id).value), 0) +
          (document.getElementById('arInf').checked ? 17 : 0) +
          (document.getElementById('arHb').checked ? 11 : 0) +
          (document.getElementById('arEm').checked ? 8 : 0);
        const r = s < 26 ? 'Thấp' : s < 45 ? 'Trung bình' : 'Cao';
        document.getElementById('arOut').innerHTML = `<div class="beta-big">ARISCAT = ${s} điểm · Nguy cơ ${r}</div>`;
      };
      root.querySelectorAll('select,input').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 126: Aldrete Score
  B.register({
    id: 'surg-aldrete',
    stt: '126',
    name: 'Aldrete Score (hồi tỉnh sau gây mê)',
    cat: 'surgery',
    catLabel: 'Ngoại khoa – Gây mê',
    group: 'B',
    desc: 'Đánh giá tiêu chuẩn chuyển bệnh nhân rời phòng hồi tỉnh (PACU).',
    keywords: 'aldrete hoi tinh gay me pacu',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Aldrete Score (0–10)</h3>
        <div class="grid">
          <div class="field"><label for="alAct">Vận động</label><select id="alAct"><option value="2">2 — Cử động 4 chi</option><option value="1">1 — Cử động 2 chi</option><option value="0">0 — Không cử động</option></select></div>
          <div class="field"><label for="alRes">Hô hấp</label><select id="alRes"><option value="2">2 — Thở sâu, ho tốt</option><option value="1">1 — Khó thở nhẹ</option><option value="0">0 — Ngừng thở</option></select></div>
          <div class="field"><label for="alCir">Tuần hoàn (HA so với nền)</label><select id="alCir"><option value="2">2 — Lệch ≤ 20%</option><option value="1">1 — Lệch 20–50%</option><option value="0">0 — Lệch &gt; 50%</option></select></div>
          <div class="field"><label for="alCon">Ý thức</label><select id="alCon"><option value="2">2 — Tỉnh táo hoàn toàn</option><option value="1">1 — Tỉnh khi gọi</option><option value="0">0 — Không đáp ứng</option></select></div>
          <div class="field"><label for="alSp">SpO₂</label><select id="alSp"><option value="2">2 — &gt; 92% khí phòng</option><option value="1">1 — &gt; 90% có oxy</option><option value="0">0 — &lt; 90% dù có oxy</option></select></div>
        </div>
        <div id="alOut" class="beta-out"></div>
        <div class="beta-formula">Điểm ≥ 9 thường đạt tiêu chuẩn chuyển khoa từ phòng hồi tỉnh.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['alAct','alRes','alCir','alCon','alSp'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        document.getElementById('alOut').innerHTML = `<div class="beta-big">Aldrete = ${s} / 10 · ${s >= 9 ? 'Đạt chuẩn rời phòng hồi tỉnh' : 'Tiếp tục theo dõi tại hồi tỉnh'}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });
})();
