/* iASupportDrDTT Beta Module: Nhiễm trùng/Gan (118–121), Ngoại/Gây mê (122–128), Huyết học (131–137), Dinh dưỡng (141–145) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 120: MELD-Na
  B.register({
    id: 'inf-meld',
    stt: '120',
    name: 'MELD-Na (mức độ nặng bệnh gan)',
    cat: 'infect',
    catLabel: 'Nhiễm trùng – Gan',
    group: 'B',
    desc: 'Ước tính điểm MELD và MELD-Na từ Bilirubin, INR, Creatinin và Natri máu.',
    keywords: 'meld na xo gan suy gan bilirubin inr',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">MELD &amp; MELD-Na</h3>
        <div class="grid">
          <div class="field"><label for="mlBil">Bilirubin (mg/dL)</label><input id="mlBil" type="number" step="0.1" value="1.5"></div>
          <div class="field"><label for="mlInr">INR</label><input id="mlInr" type="number" step="0.05" value="1.3"></div>
          <div class="field"><label for="mlCr">Creatinin (mg/dL)</label><input id="mlCr" type="number" step="0.1" value="1.2"></div>
          <div class="field"><label for="mlNa">Na⁺ (mmol/L)</label><input id="mlNa" type="number" step="1" value="134"></div>
        </div>
        <div id="mlOut" class="beta-out"></div>
        <div class="beta-formula">Giới hạn chuẩn UNOS: Bil/INR/Cr tối thiểu 1,0 (Cr tối đa 4,0); Na⁺ giới hạn 125–137 mmol/L.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const bil = Math.max(1, num('mlBil') ?? 1);
        const inr = Math.max(1, num('mlInr') ?? 1);
        const cr = Math.min(4, Math.max(1, num('mlCr') ?? 1));
        const na = Math.min(137, Math.max(125, num('mlNa') ?? 137));
        let meld = Math.round(3.78 * Math.log(bil) + 11.2 * Math.log(inr) + 9.57 * Math.log(cr) + 6.43);
        meld = Math.min(40, Math.max(6, meld));
        let meldNa = meld;
        if (meld > 11) meldNa = Math.round(meld + 1.32 * (137 - na) - 0.033 * meld * (137 - na));
        meldNa = Math.min(40, Math.max(6, meldNa));
        document.getElementById('mlOut').innerHTML = `<div class="beta-big">MELD = ${meld} · MELD-Na = ${meldNa}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 121: Child-Pugh
  B.register({
    id: 'inf-child',
    stt: '121',
    name: 'Child–Pugh (phân độ suy gan)',
    cat: 'infect',
    catLabel: 'Nhiễm trùng – Gan',
    group: 'B',
    desc: 'Phân loại xơ gan Child A (5–6), B (7–9), C (10–15).',
    keywords: 'child pugh xo gan suy gan co truong nao gan',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân độ Child–Pugh</h3>
        <div class="grid">
          <div class="field"><label for="cpB">Bilirubin (mg/dL)</label><select id="cpB"><option value="1">&lt; 2 (1)</option><option value="2">2–3 (2)</option><option value="3">&gt; 3 (3)</option></select></div>
          <div class="field"><label for="cpA">Albumin (g/dL)</label><select id="cpA"><option value="1">&gt; 3,5 (1)</option><option value="2">2,8–3,5 (2)</option><option value="3">&lt; 2,8 (3)</option></select></div>
          <div class="field"><label for="cpI">INR</label><select id="cpI"><option value="1">&lt; 1,7 (1)</option><option value="2">1,7–2,3 (2)</option><option value="3">&gt; 2,3 (3)</option></select></div>
          <div class="field"><label for="cpAs">Cổ trướng</label><select id="cpAs"><option value="1">Không (1)</option><option value="2">Nhẹ (2)</option><option value="3">Trung bình–nặng (3)</option></select></div>
          <div class="field"><label for="cpE">Bệnh não gan</label><select id="cpE"><option value="1">Không (1)</option><option value="2">Độ 1–2 (2)</option><option value="3">Độ 3–4 (3)</option></select></div>
        </div>
        <div id="cpOut" class="beta-out"></div>
        <div class="beta-formula">A: 5–6 điểm (còn bù) · B: 7–9 điểm · C: 10–15 điểm (mất bù nặng).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['cpB','cpA','cpI','cpAs','cpE'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        const cls = s <= 6 ? 'Child A' : s <= 9 ? 'Child B' : 'Child C';
        document.getElementById('cpOut').innerHTML = `<div class="beta-big">${cls} (${s} / 15 điểm)</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 122: ASA
  B.register({
    id: 'surg-asa',
    stt: '122',
    name: 'Phân loại ASA trước phẫu thuật',
    cat: 'surgery',
    catLabel: 'Ngoại khoa – Gây mê',
    group: 'B',
    desc: 'Phân loại tình trạng thể chất ASA I–VI (có/không chữ E cấp cứu).',
    keywords: 'asa gay me phau thuat truoc mo',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">ASA Physical Status</h3>
        <div class="field"><label for="asaSel">Chọn phân loại</label><select id="asaSel">
          <option value="ASA I — Bệnh nhân khỏe mạnh">ASA I — Bệnh nhân khỏe mạnh</option>
          <option value="ASA II — Bệnh toàn thân nhẹ">ASA II — Bệnh toàn thân nhẹ (vd: THA/ĐTĐ kiểm soát tốt, thai kỳ)</option>
          <option value="ASA III — Bệnh toàn thân nặng">ASA III — Bệnh toàn thân nặng (hạn chế hoạt động)</option>
          <option value="ASA IV — Bệnh toàn thân nặng đe dọa tính mạng">ASA IV — Đe dọa tính mạng thường xuyên</option>
          <option value="ASA V — Hấp hối (nguy cơ tử vong nếu không mổ)">ASA V — Hấp hối</option>
          <option value="ASA VI — Chết não (hiến tạng)">ASA VI — Chết não (hiến tạng)</option>
        </select></div>
        <label style="display:block;margin-top:8px;"><input type="checkbox" id="asaE"> Phẫu thuật cấp cứu (+ chữ E)</label>
        <div id="asaOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Thêm hậu tố <strong>E</strong> nếu là phẫu thuật cấp cứu.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const txt = document.getElementById('asaSel').value;
        const e = document.getElementById('asaE').checked;
        document.getElementById('asaOut').innerHTML = `<div class="beta-big">${txt}${e ? ' (E - Cấp cứu)' : ''}</div>`;
      };
      root.querySelectorAll('select,input').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 123: STOP-Bang
  B.register({
    id: 'surg-stopbang',
    stt: '123',
    name: 'STOP-Bang (ngưng thở khi ngủ)',
    cat: 'surgery',
    catLabel: 'Ngoại khoa – Gây mê',
    group: 'B',
    desc: 'Sàng lọc nguy cơ ngưng thở khi ngủ tắc nghẽn (OSA) trước gây mê.',
    keywords: 'stop bang osa ngung tho khi ngu gay me',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">STOP-Bang (0–8)</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>S</strong>noring — Ngáy to</label>
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>T</strong>ired — Mệt mỏi / buồn ngủ ban ngày</label>
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>O</strong>bserved — Có người thấy ngưng thở khi ngủ</label>
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>P</strong>ressure — Tăng huyết áp</label>
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>B</strong>MI &gt; 35 kg/m²</label>
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>A</strong>ge &gt; 50 tuổi</label>
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>N</strong>eck — Vòng cổ lớn (&gt; 40 cm)</label>
          <label><input type="checkbox" class="sb-chk" value="1"> <strong>G</strong>ender — Nam giới</label>
        </div>
        <div id="sbOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">0–2: nguy cơ thấp · 3–4: trung bình · 5–8: nguy cơ cao OSA.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.sb-chk:checked').forEach((c) => { s += Number(c.value); });
        const r = s <= 2 ? 'Thấp' : s <= 4 ? 'Trung bình' : 'Cao';
        document.getElementById('sbOut').innerHTML = `<div class="beta-big">STOP-Bang = ${s} / 8 · Nguy cơ ${r}</div>`;
      };
      root.querySelectorAll('.sb-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 127-128: EBV & Allowable Blood Loss
  B.register({
    id: 'surg-ebv-abl',
    stt: '127–128',
    name: 'Thể tích máu ước tính (EBV) & mất máu cho phép (ABL)',
    cat: 'surgery',
    catLabel: 'Ngoại khoa – Gây mê',
    group: 'A',
    desc: 'Ước tính EBV và lượng máu mất tối đa trước khi chạm ngưỡng Hct truyền máu.',
    keywords: 'ebv abl mat mau cho phep gay me phau thuat',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">EBV &amp; Allowable Blood Loss (ABL)</h3>
        <div class="grid">
          <div class="field"><label for="ebW">Cân nặng (kg)</label><input id="ebW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="ebK">Hệ số EBV (mL/kg)</label><select id="ebK"><option value="75">Nam trưởng thành (75)</option><option value="65">Nữ trưởng thành (65)</option><option value="80">Trẻ em (80)</option><option value="90">Sơ sinh (90)</option></select></div>
          <div class="field"><label for="ebHi">Hct ban đầu (%)</label><input id="ebHi" type="number" step="0.5" value="40"></div>
          <div class="field"><label for="ebHf">Hct tối thiểu chấp nhận (%)</label><input id="ebHf" type="number" step="0.5" value="28"></div>
        </div>
        <div id="ebOut" class="beta-out">Nhập cân nặng và Hct.</div>
        <div class="beta-formula"><code>EBV = cân nặng × hệ số</code> · <code>ABL = EBV × (Hct ban đầu − Hct đích) / Hct trung bình</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('ebW'), k = num('ebK'), hi = num('ebHi'), hf = num('ebHf');
        const out = document.getElementById('ebOut');
        if (!w || !hi || !hf || hi <= hf) { out.innerHTML = 'Nhập cân nặng và Hct ban đầu > Hct đích.'; return; }
        const ebv = w * k;
        const abl = ebv * (hi - hf) / ((hi + hf) / 2);
        out.innerHTML = `<div class="beta-big">EBV = ${fmt(ebv, 0)} mL · ABL ≈ ${fmt(abl, 0)} mL</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 131, 134, 133/135: RBC Indices, ANC, RPI
  B.register({
    id: 'heme-basic',
    stt: '131, 133–135',
    name: 'ANC, MCV/MCH/MCHC & chỉ số hồng cầu lưới',
    cat: 'heme',
    catLabel: 'Huyết học – Đông máu',
    group: 'A',
    desc: 'Tính số lượng bạch cầu trung tính tuyệt đối (ANC), chỉ số hồng cầu và RPI.',
    keywords: 'anc bach cau trung tinh mcv mch mchc hong cau luoi rpi',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">ANC &amp; Chỉ số hồng cầu / Hồng cầu lưới</h3>
        <div class="grid">
          <div class="field"><label for="hmWbc">WBC (tế bào/μL hoặc ×10³/μL)</label><input id="hmWbc" type="number" step="0.1" placeholder="vd: 4500"></div>
          <div class="field"><label for="hmNeu">% Neutrophil</label><input id="hmNeu" type="number" step="0.1" placeholder="vd: 30"></div>
          <div class="field"><label for="hmBand">% Band (tùy chọn)</label><input id="hmBand" type="number" step="0.1" value="0"></div>
          <div class="field"><label for="hmRbc">RBC (×10⁶/μL, tùy chọn)</label><input id="hmRbc" type="number" step="0.01"></div>
          <div class="field"><label for="hmHb">Hb (g/dL, tùy chọn)</label><input id="hmHb" type="number" step="0.1"></div>
          <div class="field"><label for="hmHct">Hct (%, tùy chọn)</label><input id="hmHct" type="number" step="0.5"></div>
          <div class="field"><label for="hmRet">Hồng cầu lưới (%)</label><input id="hmRet" type="number" step="0.1"></div>
        </div>
        <div id="hmOut" class="beta-out">Nhập WBC &amp; % Neutrophil (hoặc các chỉ số hồng cầu).</div>
        <div class="beta-formula"><code>ANC = WBC × (%Neu + %Band) / 100</code> (&lt;500: giảm nặng). <code>MCV = Hct×10/RBC</code> · <code>MCH = Hb×10/RBC</code> · <code>MCHC = Hb×100/Hct</code> · <code>RetIdx = Ret × (Hct/45)</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const wbc = num('hmWbc'), neu = num('hmNeu'), band = num('hmBand') ?? 0;
        const rbc = num('hmRbc'), hb = num('hmHb'), hct = num('hmHct'), ret = num('hmRet');
        const rows = [];
        if (wbc != null && neu != null) {
          const w = wbc < 50 ? wbc * 1000 : wbc;
          const anc = w * (neu + band) / 100;
          const st = anc < 500 ? 'Giảm bạch cầu hạt nặng (<500)' : anc < 1000 ? 'Giảm trung bình' : anc < 1500 ? 'Giảm nhẹ' : 'Bình thường';
          rows.push(`<strong>ANC:</strong> ${fmt(anc, 0)} /μL (${st})`);
        }
        if (rbc && hct) rows.push(`<strong>MCV:</strong> ${fmt((hct * 10) / rbc, 1)} fL`);
        if (rbc && hb) rows.push(`<strong>MCH:</strong> ${fmt((hb * 10) / rbc, 1)} pg`);
        if (hb && hct) rows.push(`<strong>MCHC:</strong> ${fmt((hb * 100) / hct, 1)} g/dL`);
        if (ret != null && hct != null) {
          const ri = ret * (hct / 45);
          rows.push(`<strong>Reticulocyte Index (hiệu chỉnh):</strong> ${fmt(ri, 2)}% (${ri >= 2 ? 'tủy đáp ứng tốt' : 'tủy đáp ứng kém'})`);
        }
        document.getElementById('hmOut').innerHTML = rows.length ? rows.join('<br/>') : 'Nhập thông số cần tính.';
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 141-145: IBW, Adjusted BW & Nutrition needs
  B.register({
    id: 'nutr-plan',
    stt: '141–145',
    name: 'IBW, cân nặng hiệu chỉnh & nhu cầu dinh dưỡng',
    cat: 'nutrition',
    catLabel: 'Dinh dưỡng – Thể trạng',
    group: 'A',
    desc: 'Tính cân nặng lý tưởng (Devine), cân nặng hiệu chỉnh béo phì, nhu cầu kcal, protein và dịch/ngày.',
    keywords: 'ibw can nang ly tuong hieu chinh dinh duong kcal protein dich',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">IBW, cân nặng hiệu chỉnh &amp; nhu cầu dinh dưỡng</h3>
        <div class="grid">
          <div class="field"><label for="ntH">Chiều cao (cm)</label><input id="ntH" type="number" step="0.5" placeholder="vd: 165"></div>
          <div class="field"><label for="ntW">Cân nặng thực (kg)</label><input id="ntW" type="number" step="0.1" placeholder="vd: 72"></div>
          <div class="field"><label for="ntSex">Giới tính</label><select id="ntSex"><option value="male">Nam</option><option value="female">Nữ</option></select></div>
          <div class="field"><label for="ntKcal">Mức năng lượng (kcal/kg/ngày)</label><input id="ntKcal" type="number" step="1" value="25"></div>
          <div class="field"><label for="ntProt">Mức protein (g/kg/ngày)</label><input id="ntProt" type="number" step="0.1" value="1.2"></div>
        </div>
        <div id="ntOut" class="beta-out">Nhập chiều cao và cân nặng thực.</div>
        <div class="beta-formula">Devine: Nam <code>50 + 0,91×(cm−152,4)</code> · Nữ <code>45,5 + 0,91×(cm−152,4)</code>. <code>AdjBW = IBW + 0,4×(Thực − IBW)</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const h = num('ntH'), w = num('ntW'), sex = document.getElementById('ntSex').value;
        const kc = num('ntKcal') ?? 25, pr = num('ntProt') ?? 1.2;
        const out = document.getElementById('ntOut');
        if (!h || !w) { out.innerHTML = 'Nhập chiều cao và cân nặng thực.'; return; }
        const ibw = (sex === 'male' ? 50 : 45.5) + 0.91 * (h - 152.4);
        const adj = w > ibw ? ibw + 0.4 * (w - ibw) : w;
        const refW = w > ibw * 1.2 ? adj : w;
        out.innerHTML = `<div class="beta-big">IBW = ${fmt(ibw, 1)} kg · AdjBW = ${fmt(adj, 1)} kg</div>
          <div style="margin-top:6px;">Tính theo ${fmt(refW, 1)} kg: <strong>${fmt(refW * kc, 0)} kcal/ngày</strong> · Protein <strong>${fmt(refW * pr, 0)} g/ngày</strong> · Dịch ~<strong>${fmt(refW * 30, 0)} mL/ngày</strong>.</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });
})();
