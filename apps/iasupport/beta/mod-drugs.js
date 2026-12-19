/* iASupportDrDTT Beta Module: Thuốc & Dịch truyền */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 64: Dose by Weight (mg/kg) + STT 79 Max Dose check
  B.register({
    id: 'drug-weight-dose',
    stt: '64, 79',
    name: 'Tính liều theo cân nặng (mg/kg) & kiểm tra liều tối đa',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Tính tổng liều theo cân nặng, chia số lần/ngày và tự cảnh báo nếu vượt liều tối đa.',
    keywords: 'lieu thuoc can nang mg/kg lieu toi da',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính liều theo cân nặng (mg/kg) &amp; kiểm tra liều tối đa</h3>
        <div class="grid">
          <div class="field"><label for="dwW">Cân nặng (kg)</label><input id="dwW" type="number" step="0.1"></div>
          <div class="field"><label for="dwMgKg">Liều chỉ định (mg/kg/lần)</label><input id="dwMgKg" type="number" step="0.1"></div>
          <div class="field"><label for="dwFreq">Số lần / ngày</label><input id="dwFreq" type="number" step="1" value="1"></div>
          <div class="field"><label for="dwMaxOne">Liều tối đa/lần (mg, tùy chọn)</label><input id="dwMaxOne" type="number" step="1"></div>
          <div class="field"><label for="dwMaxDay">Liều tối đa/ngày (mg, tùy chọn)</label><input id="dwMaxDay" type="number" step="1"></div>
        </div>
        <div id="dwOut" class="beta-out">Nhập cân nặng và liều mg/kg để tính.</div>
        <div class="beta-formula"><strong>Công thức:</strong> <code>Liều/lần = cân nặng × (mg/kg)</code> · <code>Liều/ngày = liều/lần × số lần</code>. Hệ thống so sánh trực tiếp với giới hạn tối đa nếu bạn nhập.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('dwW'), mk = num('dwMgKg'), f = num('dwFreq') ?? 1;
        const m1 = num('dwMaxOne'), md = num('dwMaxDay');
        const out = document.getElementById('dwOut');
        if (w == null || mk == null || w <= 0) { out.innerHTML = 'Nhập cân nặng (>0) và liều mg/kg.'; return; }
        const per = w * mk, day = per * f;
        const warns = [];
        if (m1 != null && per > m1) warns.push(`⚠️ Vượt liều tối đa/lần (${fmt(m1, 0)} mg) — đề xuất giới hạn ${fmt(m1, 0)} mg/lần.`);
        if (md != null && day > md) warns.push(`⚠️ Vượt liều tối đa/ngày (${fmt(md, 0)} mg).`);
        out.innerHTML = `<div class="beta-big">${fmt(per, 1)} mg/lần · ${fmt(day, 1)} mg/ngày</div>${warns.length ? `<div style="margin-top:6px;color:#fda4af;">${warns.join('<br/>')}</div>` : '<div style="margin-top:6px;">Trong giới hạn nhập (hoặc chưa đặt trần tối đa).</div>'}`;
      };
      const p = B.readPatient();
      if (p.weight != null) document.getElementById('dwW').value = p.weight;
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 65: BSA Dose (mg/m²)
  B.register({
    id: 'drug-bsa-dose',
    stt: '65',
    name: 'Tính liều thuốc theo diện tích da (mg/m²)',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Tính BSA (Mosteller) từ chiều cao, cân nặng và quy đổi tổng liều mg/m².',
    keywords: 'bsa dien tich da mg/m2 mosteller hoa tri',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính liều thuốc theo diện tích da (mg/m²)</h3>
        <div class="grid">
          <div class="field"><label for="bdH">Chiều cao (cm)</label><input id="bdH" type="number" step="0.5"></div>
          <div class="field"><label for="bdW">Cân nặng (kg)</label><input id="bdW" type="number" step="0.1"></div>
          <div class="field"><label for="bdDose">Liều chỉ định (mg/m²)</label><input id="bdDose" type="number" step="0.1"></div>
        </div>
        <div id="bdOut" class="beta-out">Nhập chiều cao, cân nặng và liều mg/m².</div>
        <div class="beta-formula"><strong>Công thức Mosteller:</strong> <code>BSA (m²) = √[(Chiều cao cm × Cân nặng kg) / 3600]</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const h = num('bdH'), w = num('bdW'), d = num('bdDose');
        const out = document.getElementById('bdOut');
        if (h == null || w == null || h <= 0 || w <= 0) { out.innerHTML = 'Nhập chiều cao và cân nặng > 0.'; return; }
        const bsa = Math.sqrt((h * w) / 3600);
        out.innerHTML = `<div class="beta-big">BSA = ${fmt(bsa, 2)} m²${d != null ? ` · Tổng liều = ${fmt(bsa * d, 1)} mg` : ''}</div>`;
      };
      const p = B.readPatient();
      if (p.height != null) document.getElementById('bdH').value = p.height;
      if (p.weight != null) document.getElementById('bdW').value = p.weight;
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 66-67: Loading & Maintenance Dose
  B.register({
    id: 'drug-pk',
    stt: '66–67',
    name: 'Tính liều nạp (Loading) & liều duy trì (Maintenance)',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Ước tính liều nạp từ Vd và nồng độ mục tiêu, liều duy trì từ độ thanh thải Cl.',
    keywords: 'loading dose maintenance dose lieu nap duy tri vd cl',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Liều nạp &amp; liều duy trì (dược động học)</h3>
        <div class="grid">
          <div class="field"><label for="pkCss">Nồng độ mục tiêu Cp/Css (mg/L)</label><input id="pkCss" type="number" step="0.1"></div>
          <div class="field"><label for="pkVd">Thể tích phân bố Vd (L)</label><input id="pkVd" type="number" step="0.1"></div>
          <div class="field"><label for="pkCl">Độ thanh thải Cl (L/giờ)</label><input id="pkCl" type="number" step="0.1"></div>
          <div class="field"><label for="pkTau">Khoảng cách liều τ (giờ)</label><input id="pkTau" type="number" step="1" value="12"></div>
          <div class="field"><label for="pkF">Sinh khả dụng F (0–1)</label><input id="pkF" type="number" step="0.05" value="1"></div>
        </div>
        <div id="pkOut" class="beta-out">Nhập Cp và Vd để tính liều nạp, thêm Cl để tính liều duy trì.</div>
        <div class="beta-formula"><code>LD = (Cp × Vd) / F</code> · <code>MD = (Css × Cl × τ) / F</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const cp = num('pkCss'), vd = num('pkVd'), cl = num('pkCl'), tau = num('pkTau') ?? 12, f = num('pkF') ?? 1;
        const out = document.getElementById('pkOut');
        if (cp == null || f <= 0) { out.innerHTML = 'Nhập nồng độ mục tiêu và sinh khả dụng (>0).'; return; }
        const parts = [];
        if (vd != null) parts.push(`<strong>Liều nạp (LD):</strong> ${fmt((cp * vd) / f, 1)} mg`);
        if (cl != null) parts.push(`<strong>Liều duy trì (MD):</strong> ${fmt((cp * cl * tau) / f, 1)} mg mỗi ${fmt(tau, 0)} giờ`);
        out.innerHTML = parts.length ? parts.join('<br/>') : 'Nhập thêm Vd hoặc Cl để tính toán.';
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 68-70, 80: Concentration, Reconstitution & Dilution
  B.register({
    id: 'drug-dilution',
    stt: '68–70, 80',
    name: 'Nồng độ, hoàn nguyên & pha loãng thuốc',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Tính nồng độ sau hoàn nguyên/pha loãng (mg/mL, mcg/mL) và thể tích thuốc cần rút.',
    keywords: 'nong do hoan nguyen pha loang thuoc dung moi mg/ml mcg/ml',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Nồng độ, hoàn nguyên &amp; pha loãng thuốc</h3>
        <div class="grid">
          <div class="field"><label for="dlAmt">Tổng lượng thuốc (mg)</label><input id="dlAmt" type="number" step="0.1" placeholder="vd: 4"></div>
          <div class="field"><label for="dlVol">Tổng thể tích pha cuối (mL)</label><input id="dlVol" type="number" step="0.1" placeholder="vd: 50"></div>
          <div class="field"><label for="dlWant">Liều cần lấy (mg, tùy chọn)</label><input id="dlWant" type="number" step="0.1" placeholder="vd: 1.5"></div>
        </div>
        <div id="dlOut" class="beta-out">Nhập lượng thuốc (mg) và tổng thể tích cuối (mL).</div>
        <div class="beta-formula"><code>Nồng độ (mg/mL) = Tổng mg / Tổng mL</code> · <code>mcg/mL = mg/mL × 1000</code> · <code>Thể tích rút = Liều cần / Nồng độ</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const a = num('dlAmt'), v = num('dlVol'), want = num('dlWant');
        const out = document.getElementById('dlOut');
        if (a == null || v == null || v <= 0) { out.innerHTML = 'Nhập lượng thuốc và thể tích > 0.'; return; }
        const cMg = a / v, cMcg = cMg * 1000;
        let html = `<div class="beta-big">${fmt(cMg, 3)} mg/mL · ${fmt(cMcg, 1)} mcg/mL</div>`;
        if (want != null) html += `<div style="margin-top:6px;">Thể tích cần rút để có ${fmt(want, 2)} mg: <strong>${fmt(want / cMg, 2)} mL</strong>.</div>`;
        out.innerHTML = html;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 75: Insulin Infusion
  B.register({
    id: 'drug-insulin',
    stt: '75',
    name: 'Tính tốc độ truyền Insulin tĩnh mạch',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Quy đổi liều truyền Insulin (U/giờ hoặc U/kg/giờ) sang mL/giờ bơm tiêm điện.',
    keywords: 'insulin bom tiem dien dka hhs truyen tinh mach',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Truyền Insulin tĩnh mạch (bơm tiêm điện)</h3>
        <div class="grid">
          <div class="field"><label for="insU">Số đơn vị Insulin pha (UI)</label><input id="insU" type="number" step="1" value="50"></div>
          <div class="field"><label for="insVol">Tổng thể tích pha (mL)</label><input id="insVol" type="number" step="1" value="50"></div>
          <div class="field"><label for="insRate">Liều mong muốn (UI/giờ)</label><input id="insRate" type="number" step="0.5" placeholder="vd: 4"></div>
          <div class="field"><label for="insW">Cân nặng (kg, để xem UI/kg/h)</label><input id="insW" type="number" step="0.1"></div>
        </div>
        <div id="insOut" class="beta-out">Nhập thông số pha và liều UI/giờ.</div>
        <div class="beta-formula">Chuẩn thường dùng: 50 UI Regular Insulin trong 50 mL NaCl 0,9% = <strong>1 UI/mL</strong>. Luôn đối chiếu phác đồ DKA/HHS của bệnh viện.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const u = num('insU'), v = num('insVol'), r = num('insRate'), w = num('insW');
        const out = document.getElementById('insOut');
        if (!u || !v || r == null) { out.innerHTML = 'Nhập đủ số UI, thể tích pha và liều UI/giờ.'; return; }
        const conc = u / v;
        const mlH = r / conc;
        out.innerHTML = `<div class="beta-big">Tốc độ bơm: ${fmt(mlH, 2)} mL/giờ</div><div style="margin-top:6px;">Nồng độ: ${fmt(conc, 2)} UI/mL${w ? ` · Tương đương ${fmt(r / w, 3)} UI/kg/giờ` : ''}.</div>`;
      };
      const p = B.readPatient();
      if (p.weight != null) document.getElementById('insW').value = p.weight;
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 76: Heparin UFH Infusion
  B.register({
    id: 'drug-heparin',
    stt: '76',
    name: 'Tính truyền Heparin (UFH)',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Ước tính liều nạp bolus và tốc độ truyền duy trì UFH theo phác đồ cân nặng.',
    keywords: 'heparin ufh chong dong bolus truyen',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Truyền Heparin không phân đoạn (UFH)</h3>
        <div class="grid">
          <div class="field"><label for="hepW">Cân nặng (kg)</label><input id="hepW" type="number" step="0.1"></div>
          <div class="field"><label for="hepProto">Phác đồ</label><select id="hepProto"><option value="vte">Huyết khối tĩnh mạch (80 UI/kg · 18 UI/kg/h)</option><option value="acs">Hội chứng vành cấp (60 UI/kg · 12 UI/kg/h)</option></select></div>
          <div class="field"><label for="hepConc">Nồng độ dung dịch pha (UI/mL)</label><input id="hepConc" type="number" step="10" value="100"></div>
        </div>
        <div id="hepOut" class="beta-out">Nhập cân nặng và nồng độ dung dịch Heparin.</div>
        <div class="beta-formula">Cảnh báo: Nhiều phác đồ giới hạn trần bolus (vd 4000–5000 UI) và duy trì ban đầu (vd 1000 UI/h trong ACS). Luôn hiệu chỉnh theo aPTT/anti-Xa.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('hepW'), conc = num('hepConc');
        const proto = document.getElementById('hepProto').value;
        const out = document.getElementById('hepOut');
        if (!w || !conc) { out.innerHTML = 'Nhập cân nặng và nồng độ pha.'; return; }
        const bolus = proto === 'vte' ? 80 * w : Math.min(4000, 60 * w);
        const rateU = proto === 'vte' ? 18 * w : Math.min(1000, 12 * w);
        out.innerHTML = `<div class="beta-big">Bolus: ${fmt(bolus, 0)} UI · Duy trì: ${fmt(rateU, 0)} UI/giờ (${fmt(rateU / conc, 1)} mL/giờ)</div>`;
      };
      const p = B.readPatient();
      if (p.weight != null) document.getElementById('hepW').value = p.weight;
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 77: Vasopressor Infusion
  B.register({
    id: 'drug-vaso',
    stt: '77',
    name: 'Tính truyền vận mạch (Noradrenaline / Adrenaline / ...)',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Quy đổi tốc độ bơm tiêm điện (mL/giờ) và liều vận mạch (mcg/kg/phút).',
    keywords: 'van mach noradrenaline adrenaline dopamine dobutamine mcg/kg/min',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Truyền vận mạch (bơm tiêm điện)</h3>
        <div class="grid">
          <div class="field"><label for="vpDrug">Thuốc (gợi ý pha chuẩn)</label><select id="vpDrug">
            <option value="4,50">Noradrenaline (4 mg / 50 mL)</option>
            <option value="8,50">Noradrenaline liều cao (8 mg / 50 mL)</option>
            <option value="5,50">Adrenaline (5 mg / 50 mL)</option>
            <option value="200,50">Dopamine (200 mg / 50 mL)</option>
            <option value="250,50">Dobutamine (250 mg / 50 mL)</option>
          </select></div>
          <div class="field"><label for="vpMg">Lượng thuốc pha (mg)</label><input id="vpMg" type="number" step="0.1" value="4"></div>
          <div class="field"><label for="vpVol">Thể tích pha (mL)</label><input id="vpVol" type="number" step="1" value="50"></div>
          <div class="field"><label for="vpW">Cân nặng (kg)</label><input id="vpW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="vpDose">Liều (mcg/kg/phút)</label><input id="vpDose" type="number" step="0.01" placeholder="vd: 0.1"></div>
        </div>
        <div id="vpOut" class="beta-out">Nhập cân nặng và liều mcg/kg/phút để tính mL/giờ.</div>
        <div class="beta-formula"><code>mL/giờ = [Liều (mcg/kg/phút) × Cân nặng × 60] / [Nồng độ (mcg/mL)]</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const mg = num('vpMg'), vol = num('vpVol'), w = num('vpW'), d = num('vpDose');
        const out = document.getElementById('vpOut');
        if (!mg || !vol || !w || d == null) { out.innerHTML = 'Nhập đủ lượng pha, thể tích, cân nặng và liều.'; return; }
        const concMcg = (mg * 1000) / vol;
        const mlH = (d * w * 60) / concMcg;
        const msg = `Vận mạch ${fmt(mg)}mg/${fmt(vol)}mL, ${fmt(w)}kg, liều ${fmt(d, 2)} mcg/kg/phút -> ${fmt(mlH, 2)} mL/giờ`;
        out.innerHTML = `<div class="beta-big">${fmt(mlH, 2)} mL/giờ</div><div style="margin-top:6px;">Nồng độ: <strong>${fmt(concMcg, 1)} mcg/mL</strong> (${fmt(d * w, 1)} mcg/phút).</div><div style="margin-top:8px;">${B.copyBtn(msg)}</div>`;
      };
      root.querySelector('#vpDrug')?.addEventListener('change', (e) => {
        const [m, v] = e.target.value.split(',');
        document.getElementById('vpMg').value = m;
        document.getElementById('vpVol').value = v;
        calc();
      });
      const p = B.readPatient();
      if (p.weight != null) document.getElementById('vpW').value = p.weight;
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });
})();
