/* iASupportDrDTT Beta Module: Hô hấp & Hồi sức cấp cứu (STT 47–63) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 47-48: P/F Ratio & A-a Gradient
  B.register({
    id: 'resp-oxygen',
    stt: '47–48',
    name: 'Tỷ số PaO₂/FiO₂ & A–a Gradient',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'A',
    desc: 'Đánh giá oxy hóa máu (phân độ ARDS Berlin) và chênh lệch oxy phế nang – động mạch.',
    keywords: 'pao2 fio2 p/f ards a-a gradient oxy hoa mau',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">PaO₂/FiO₂ &amp; A–a Gradient</h3>
        <div class="grid">
          <div class="field"><label for="oxPao2">PaO₂ (mmHg)</label><input id="oxPao2" type="number" step="1" placeholder="vd: 72"></div>
          <div class="field"><label for="oxFio2">FiO₂ (%)</label><input id="oxFio2" type="number" step="1" value="21" placeholder="21–100"></div>
          <div class="field"><label for="oxPaco2">PaCO₂ (mmHg, để tính A–a)</label><input id="oxPaco2" type="number" step="0.5" placeholder="vd: 40"></div>
          <div class="field"><label for="oxAge">Tuổi (năm, ngưỡng A–a)</label><input id="oxAge" type="number" step="1" placeholder="vd: 50"></div>
        </div>
        <div id="oxOut" class="beta-out">Nhập PaO₂ và FiO₂ (%) để tính P/F (thêm PaCO₂ để tính A–a).</div>
        <div class="beta-formula"><code>P/F = PaO₂ / (FiO₂/100)</code> · <code>PAO₂ = (FiO₂/100)×713 − PaCO₂/0,8</code> · <code>A–a = PAO₂ − PaO₂</code> (kỳ vọng theo tuổi ≈ <code>Tuổi/4 + 4</code>).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const pao2 = num('oxPao2'), fio2Pct = num('oxFio2'), paco2 = num('oxPaco2'), age = num('oxAge');
        const out = document.getElementById('oxOut');
        if (pao2 == null || !fio2Pct || fio2Pct <= 0) { out.innerHTML = 'Nhập PaO₂ và FiO₂ (%).'; return; }
        const fio2 = fio2Pct > 1 ? fio2Pct / 100 : fio2Pct;
        const pf = pao2 / fio2;
        const ards = pf <= 100 ? 'Suy oxy hóa nặng (≤ 100)' : pf <= 200 ? 'Mức độ trung bình (100–200)' : pf <= 300 ? 'Mức độ nhẹ (200–300)' : 'Bình thường (> 300)';
        let html = `<div class="beta-big">P/F = ${fmt(pf, 0)} mmHg · ${ards}</div>`;
        if (paco2 != null) {
          const pAo2 = fio2 * 713 - paco2 / 0.8;
          const aa = pAo2 - pao2;
          const exp = age != null ? age / 4 + 4 : null;
          html += `<div style="margin-top:6px;"><strong>A–a Gradient:</strong> ${fmt(aa, 1)} mmHg${exp != null ? ` (ngưỡng bình thường theo tuổi ≈ ${fmt(exp, 0)} mmHg)` : ''}.</div>`;
        }
        out.innerHTML = html;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 49: ROX Index
  B.register({
    id: 'resp-rox',
    stt: '49',
    name: 'ROX Index (oxy dòng cao HFNC)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'A',
    desc: 'Dự đoán thành công hay nguy cơ thất bại khi thở HFNC.',
    keywords: 'rox index hfnc oxy dong cao spo2 fio2',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">ROX Index</h3>
        <div class="grid">
          <div class="field"><label for="rxSpo2">SpO₂ (%)</label><input id="rxSpo2" type="number" step="0.5" placeholder="vd: 94"></div>
          <div class="field"><label for="rxFio2">FiO₂ (%)</label><input id="rxFio2" type="number" step="1" placeholder="vd: 60"></div>
          <div class="field"><label for="rxRr">Nhịp thở RR (lần/phút)</label><input id="rxRr" type="number" step="1" placeholder="vd: 28"></div>
        </div>
        <div id="rxOut" class="beta-out">Nhập SpO₂, FiO₂ (%) và nhịp thở RR.</div>
        <div class="beta-formula"><code>ROX = (SpO₂ / FiO₂ thập phân) / RR</code>. Ngưỡng tham khảo: ≥ 4,88 nguy cơ đặt NKQ thấp; &lt; 3,85 nguy cơ thất bại HFNC cao (cân nhắc theo giờ 2/6/12).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const spo2 = num('rxSpo2'), fio2Pct = num('rxFio2'), rr = num('rxRr');
        const out = document.getElementById('rxOut');
        if (!spo2 || !fio2Pct || !rr) { out.innerHTML = 'Nhập đủ SpO₂, FiO₂ và RR (>0).'; return; }
        const fio2 = fio2Pct > 1 ? fio2Pct / 100 : fio2Pct;
        const rox = (spo2 / fio2) / rr;
        const note = rox >= 4.88 ? 'Nguy cơ thất bại HFNC thấp (tiếp tục theo dõi).' : rox < 3.85 ? 'Nguy cơ thất bại cao — cân nhắc leo thang hỗ trợ hô hấp.' : 'Vùng trung gian — đánh giá lại sau 1–2 giờ.';
        out.innerHTML = `<div class="beta-big">ROX = ${fmt(rox, 2)}</div><div style="margin-top:6px;">${note}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 50-53: PBW, Vt, Minute Ventilation & Alveolar Ventilation
  B.register({
    id: 'resp-vent',
    stt: '50–53',
    name: 'PBW, Vt, Thông khí phút & Phế nang',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'A',
    desc: 'Tính cân nặng dự đoán (PBW), cài đặt Vt bảo vệ phổi (6–8 mL/kg), VE và VA.',
    keywords: 'pbw vt the tich khi luu thong thong khi phut phe nang tho may',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">PBW, Vt, Thông khí phút (VE) &amp; Phế nang (VA)</h3>
        <div class="grid">
          <div class="field"><label for="vtH">Chiều cao (cm)</label><input id="vtH" type="number" step="0.5" placeholder="vd: 165"></div>
          <div class="field"><label for="vtSex">Giới tính</label><select id="vtSex"><option value="male">Nam</option><option value="female">Nữ</option></select></div>
          <div class="field"><label for="vtRr">Tần số thở (lần/phút)</label><input id="vtRr" type="number" step="1" value="16"></div>
          <div class="field"><label for="vtVd">Khoảng chết Vd (mL, mặc định 150)</label><input id="vtVd" type="number" step="5" value="150"></div>
        </div>
        <div id="vtOut" class="beta-out">Nhập chiều cao và giới tính để tính PBW &amp; Vt.</div>
        <div class="beta-formula">Nam: <code>PBW = 50 + 0,91×(cm − 152,4)</code> · Nữ: <code>PBW = 45,5 + 0,91×(cm − 152,4)</code>. <code>VE = Vt×RR/1000</code> · <code>VA = (Vt − Vd)×RR/1000</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const h = num('vtH'), sex = document.getElementById('vtSex').value, rr = num('vtRr') ?? 16, vd = num('vtVd') ?? 150;
        const out = document.getElementById('vtOut');
        if (!h || h <= 0) { out.innerHTML = 'Nhập chiều cao (>0 cm).'; return; }
        const pbw = (sex === 'male' ? 50 : 45.5) + 0.91 * (h - 152.4);
        const vt6 = pbw * 6, vt8 = pbw * 8;
        const ve6 = (vt6 * rr) / 1000, va6 = Math.max(0, ((vt6 - vd) * rr) / 1000);
        out.innerHTML = `<div class="beta-big">PBW = ${fmt(pbw, 1)} kg · Vt (6–8 mL/kg) = ${fmt(vt6, 0)}–${fmt(vt8, 0)} mL</div>
          <div style="margin-top:6px;">Ở Vt 6 mL/kg (${fmt(vt6,0)} mL) × RR ${fmt(rr,0)}: <strong>VE = ${fmt(ve6, 2)} L/phút</strong> · <strong>VA = ${fmt(va6, 2)} L/phút</strong>.</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 54: SOFA (quick 6-organ)
  B.register({
    id: 'resp-sofa',
    stt: '54, 113',
    name: 'SOFA Score (suy cơ quan)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Chấm điểm suy chức năng 6 cơ quan trong nhiễm trùng huyết / hồi sức.',
    keywords: 'sofa nhiem trung huyet sepsis suy co quan',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm SOFA (0–24)</h3>
        <div class="grid">
          <div class="field"><label for="sfResp">Hô hấp (PaO₂/FiO₂)</label><select id="sfResp"><option value="0">≥ 400 (0)</option><option value="1">&lt; 400 (1)</option><option value="2">&lt; 300 (2)</option><option value="3">&lt; 200 kèm hỗ trợ HH (3)</option><option value="4">&lt; 100 kèm hỗ trợ HH (4)</option></select></div>
          <div class="field"><label for="sfPlt">Đông máu (Tiểu cầu ×10³/μL)</label><select id="sfPlt"><option value="0">≥ 150 (0)</option><option value="1">&lt; 150 (1)</option><option value="2">&lt; 100 (2)</option><option value="3">&lt; 50 (3)</option><option value="4">&lt; 20 (4)</option></select></div>
          <div class="field"><label for="sfBil">Gan (Bilirubin mg/dL)</label><select id="sfBil"><option value="0">&lt; 1,2 (0)</option><option value="1">1,2–1,9 (1)</option><option value="2">2,0–5,9 (2)</option><option value="3">6,0–11,9 (3)</option><option value="4">≥ 12,0 (4)</option></select></div>
          <div class="field"><label for="sfCv">Tim mạch (MAP / vận mạch)</label><select id="sfCv"><option value="0">MAP ≥ 70 (0)</option><option value="1">MAP &lt; 70 (1)</option><option value="2">Dopa ≤5 hoặc Dobuta (2)</option><option value="3">Nora ≤0,1 hoặc Dopa &gt;5 (3)</option><option value="4">Nora &gt;0,1 hoặc Dopa &gt;15 (4)</option></select></div>
          <div class="field"><label for="sfGcs">Thần kinh (GCS)</label><select id="sfGcs"><option value="0">15 (0)</option><option value="1">13–14 (1)</option><option value="2">10–12 (2)</option><option value="3">6–9 (3)</option><option value="4">&lt; 6 (4)</option></select></div>
          <div class="field"><label for="sfCr">Thận (Creatinin mg/dL)</label><select id="sfCr"><option value="0">&lt; 1,2 (0)</option><option value="1">1,2–1,9 (1)</option><option value="2">2,0–3,4 (2)</option><option value="3">3,5–4,9 (3)</option><option value="4">≥ 5,0 (4)</option></select></div>
        </div>
        <div id="sfOut" class="beta-out"></div>
        <div class="beta-formula">Sepsis-3: tăng cấp <strong>ΔSOFA ≥ 2 điểm</strong> liên quan nhiễm trùng gợi ý nhiễm trùng huyết (sepsis).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['sfResp','sfPlt','sfBil','sfCv','sfGcs','sfCr'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        document.getElementById('sfOut').innerHTML = `<div class="beta-big">SOFA = ${s} / 24 điểm</div><div style="margin-top:6px;">${s >= 2 ? '<strong>Gợi ý suy cơ quan (≥ 2 điểm)</strong> — kiểm tra Sepsis-3 nếu nghi nhiễm trùng.' : 'Chưa đạt ngưỡng suy cơ quan cấp.'}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 55, 114: qSOFA
  B.register({
    id: 'resp-qsofa',
    stt: '55, 114',
    name: 'qSOFA (sàng lọc nhiễm trùng)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Sàng lọc nhanh nguy cơ diễn biến xấu ngoài ICU ở bệnh nhân nghi nhiễm trùng.',
    keywords: 'qsofa sepsis nhiem trung',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm qSOFA</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="qs-chk" value="1"> Nhịp thở ≥ 22 lần/phút (+1)</label>
          <label><input type="checkbox" class="qs-chk" value="1"> Rối loạn tri giác (GCS &lt; 15) (+1)</label>
          <label><input type="checkbox" class="qs-chk" value="1"> Huyết áp tâm thu ≤ 100 mmHg (+1)</label>
        </div>
        <div id="qsOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">qSOFA ≥ 2: nguy cơ tử vong/nhập ICU tăng — đánh giá thêm SOFA, lactat &amp; xử trí nhiễm trùng huyết.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.qs-chk:checked').forEach((c) => { s += Number(c.value); });
        document.getElementById('qsOut').innerHTML = `<div class="beta-big">qSOFA = ${s} / 3 điểm</div><div style="margin-top:6px;">${s >= 2 ? '<strong>Cảnh báo nguy cơ cao (≥ 2)</strong>.' : 'Nguy cơ thấp hơn, vẫn cần đánh giá lâm sàng toàn diện.'}</div>`;
      };
      root.querySelectorAll('.qs-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 60, 115: CURB-65
  B.register({
    id: 'resp-curb65',
    stt: '60, 115',
    name: 'CURB-65 (viêm phổi cộng đồng)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Phân tầng mức độ nặng và gợi ý nơi điều trị viêm phổi mắc phải cộng đồng.',
    keywords: 'curb65 curb 65 viem phoi cap',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">CURB-65</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="cb-chk" value="1"> <strong>C</strong>onfusion — Lú lẫn mới xuất hiện (+1)</label>
          <label><input type="checkbox" class="cb-chk" value="1"> <strong>U</strong>rea &gt; 7 mmol/L (BUN &gt; 19 mg/dL) (+1)</label>
          <label><input type="checkbox" class="cb-chk" value="1"> <strong>R</strong>espiratory rate ≥ 30 lần/phút (+1)</label>
          <label><input type="checkbox" class="cb-chk" value="1"> <strong>B</strong>lood pressure: SBP &lt; 90 hoặc DBP ≤ 60 mmHg (+1)</label>
          <label><input type="checkbox" class="cb-chk" value="1"> Tuổi ≥ <strong>65</strong> (+1)</label>
        </div>
        <div id="cbOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">0–1: xem xét ngoại trú · 2: nhập viện / theo dõi sát · 3–5: viêm phổi nặng, cân nhắc ICU.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.cb-chk:checked').forEach((c) => { s += Number(c.value); });
        const r = s <= 1 ? 'Nguy cơ thấp (xem xét điều trị ngoại trú nếu phù hợp)' : s === 2 ? 'Nguy cơ trung bình (nhập viện ngắn hạn / theo dõi sát)' : 'Nguy cơ cao (nhập viện, cân nhắc ICU)';
        document.getElementById('cbOut').innerHTML = `<div class="beta-big">CURB-65 = ${s} / 5</div><div style="margin-top:6px;">${r}</div>`;
      };
      root.querySelectorAll('.cb-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 62: SIRS
  B.register({
    id: 'resp-sirs',
    stt: '62',
    name: 'SIRS (đáp ứng viêm hệ thống)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Kiểm tra 4 tiêu chuẩn hội chứng đáp ứng viêm hệ thống.',
    keywords: 'sirs dap ung viem he thong',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tiêu chuẩn SIRS</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="sr-chk" value="1"> Nhiệt độ &gt; 38°C hoặc &lt; 36°C (+1)</label>
          <label><input type="checkbox" class="sr-chk" value="1"> Nhịp tim &gt; 90 lần/phút (+1)</label>
          <label><input type="checkbox" class="sr-chk" value="1"> Nhịp thở &gt; 20 lần/phút hoặc PaCO₂ &lt; 32 mmHg (+1)</label>
          <label><input type="checkbox" class="sr-chk" value="1"> Bạch cầu &gt; 12.000 hoặc &lt; 4.000/mm³ hoặc &gt; 10% bạch cầu non (+1)</label>
        </div>
        <div id="srOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">≥ 2 tiêu chuẩn: dương tính SIRS.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.sr-chk:checked').forEach((c) => { s += Number(c.value); });
        document.getElementById('srOut').innerHTML = `<div class="beta-big">SIRS = ${s} / 4 · ${s >= 2 ? 'Dương tính' : 'Chưa đủ tiêu chuẩn'}</div>`;
      };
      root.querySelectorAll('.sr-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 58, 87: RASS
  B.register({
    id: 'resp-rass',
    stt: '58, 87',
    name: 'RASS (an thần / kích động)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Thang điểm Richmond Agitation–Sedation Scale (-5 đến +4).',
    keywords: 'rass an than kich dong hoi suc icu',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm RASS</h3>
        <div class="field"><label for="rsSel">Chọn mức độ quan sát</label><select id="rsSel">
          <option value="+4">+4 — Hung hãn, nguy hiểm tức thì</option>
          <option value="+3">+3 — Kích động mạnh (tự rút ống/catheter)</option>
          <option value="+2">+2 — Kích động vừa (cử động không mục đích, chống máy)</option>
          <option value="+1">+1 — Bồn chồn, lo âu</option>
          <option value="0" selected>0 — Tỉnh táo, bình tĩnh</option>
          <option value="-1">−1 — Ngủ gà (tỉnh &gt; 10 giây khi gọi)</option>
          <option value="-2">−2 — An thần nhẹ (mở mắt &lt; 10 giây khi gọi)</option>
          <option value="-3">−3 — An thần vừa (mở mắt khi gọi, không giao tiếp mắt)</option>
          <option value="-4">−4 — An thần sâu (chỉ đáp ứng kích thích cơ thể)</option>
          <option value="-5">−5 — Không đánh thức được</option>
        </select></div>
        <div id="rsOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Mục tiêu an thần nhẹ ở đa số bệnh nhân ICU thở máy: <strong>RASS −1 đến 0</strong>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const el = document.getElementById('rsSel');
        document.getElementById('rsOut').innerHTML = `<div class="beta-big">RASS ${el.options[el.selectedIndex].text}</div>`;
      };
      root.querySelector('#rsSel')?.addEventListener('change', calc);
      calc();
    },
  });

  // STT 56: NEWS2 (compact clinical calculator)
  B.register({
    id: 'resp-news2',
    stt: '56',
    name: 'NEWS2 (cảnh báo sớm sinh hiệu)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Tính điểm cảnh báo sớm quốc gia từ 7 thông số sinh hiệu chuẩn.',
    keywords: 'news2 canh bao som sinh hieu icu',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">NEWS2</h3>
        <div class="grid">
          <div class="field"><label for="nwRr">Nhịp thở (/phút)</label><input id="nwRr" type="number" value="16"></div>
          <div class="field"><label for="nwSpo2">SpO₂ (%)</label><input id="nwSpo2" type="number" value="98"></div>
          <div class="field"><label for="nwO2">Đang thở oxy hỗ trợ?</label><select id="nwO2"><option value="0">Không (khí phòng)</option><option value="2">Có (+2)</option></select></div>
          <div class="field"><label for="nwSbp">HA tâm thu (mmHg)</label><input id="nwSbp" type="number" value="120"></div>
          <div class="field"><label for="nwHr">Mạch (/phút)</label><input id="nwHr" type="number" value="75"></div>
          <div class="field"><label for="nwTemp">Nhiệt độ (°C)</label><input id="nwTemp" type="number" step="0.1" value="37.0"></div>
          <div class="field"><label for="nwAvpu">Tri giác (ACVPU)</label><select id="nwAvpu"><option value="0">Tỉnh (A)</option><option value="3">Lú lẫn / Đáp ứng lời nói / Đau / Hôn mê (+3)</option></select></div>
        </div>
        <div id="nwOut" class="beta-out"></div>
        <div class="beta-formula">0–4: thấp · 5–6 (hoặc 1 mục đạt 3): trung bình · ≥ 7: cao (đánh giá cấp cứu ngay).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const rr = num('nwRr') ?? 16, spo2 = num('nwSpo2') ?? 98, o2 = Number(document.getElementById('nwO2').value);
        const sbp = num('nwSbp') ?? 120, hr = num('nwHr') ?? 75, t = num('nwTemp') ?? 37, avpu = Number(document.getElementById('nwAvpu').value);
        const sRr = rr <= 8 || rr >= 25 ? 3 : rr >= 21 ? 2 : rr <= 11 ? 1 : 0;
        const sSp = spo2 <= 91 ? 3 : spo2 <= 93 ? 2 : spo2 <= 95 ? 1 : 0;
        const sSbp = sbp <= 90 || sbp >= 220 ? 3 : sbp <= 100 ? 2 : sbp <= 110 ? 1 : 0;
        const sHr = hr <= 40 || hr >= 131 ? 3 : hr >= 111 ? 2 : hr <= 50 || hr >= 91 ? 1 : 0;
        const sT = t <= 35 ? 3 : t >= 39.1 ? 2 : t <= 36 || t >= 38.1 ? 1 : 0;
        const total = sRr + sSp + o2 + sSbp + sHr + sT + avpu;
        const any3 = [sRr, sSp, sSbp, sHr, sT, avpu].includes(3);
        const risk = total >= 7 ? 'Cao (≥ 7) — đánh giá cấp cứu ngay' : total >= 5 || any3 ? 'Trung bình (5–6 hoặc có 1 chỉ số 3 điểm)' : 'Thấp (0–4)';
        document.getElementById('nwOut').innerHTML = `<div class="beta-big">NEWS2 = ${total} điểm · ${risk}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 59: CAM-ICU
  B.register({
    id: 'resp-camicu',
    stt: '59',
    name: 'CAM-ICU (sàng lọc mê sảng)',
    cat: 'resp',
    catLabel: 'Hô hấp – Hồi sức',
    group: 'B',
    desc: 'Sàng lọc nhanh mê sảng tại khoa hồi sức tích cực (4 đặc điểm).',
    keywords: 'cam icu me sang delirium hoi suc',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">CAM-ICU</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" id="ci1"> 1. Thay đổi cấp tính hoặc dao động trạng thái tâm thần</label>
          <label><input type="checkbox" id="ci2"> 2. Giảm chú ý (sai ≥ 3 lỗi trong test bóp tay "SAVEAHAART")</label>
          <label><input type="checkbox" id="ci3"> 3. Mức độ ý thức thay đổi (RASS ≠ 0)</label>
          <label><input type="checkbox" id="ci4"> 4. Tư duy rối loạn (sai ≥ 2 câu hỏi/mệnh lệnh)</label>
        </div>
        <div id="ciOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Dương tính mê sảng khi có <strong>(1) + (2) + [(3) hoặc (4)]</strong>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const c1 = document.getElementById('ci1').checked, c2 = document.getElementById('ci2').checked;
        const c3 = document.getElementById('ci3').checked, c4 = document.getElementById('ci4').checked;
        const pos = c1 && c2 && (c3 || c4);
        document.getElementById('ciOut').innerHTML = `<div class="beta-big">CAM-ICU: ${pos ? 'DƯƠNG TÍNH (nghi mê sảng)' : 'Âm tính'}</div>`;
      };
      root.querySelectorAll('input').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });
})();
