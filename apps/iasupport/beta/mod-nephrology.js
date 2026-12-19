/* iASupportDrDTT Beta Module: Thận & Tiết niệu */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 19: AKI KDIGO
  B.register({
    id: 'neph-aki',
    stt: '19',
    name: 'Phân độ AKI theo KDIGO',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'B',
    desc: 'Phân giai đoạn tổn thương thận cấp (Giai đoạn 1–3) theo Creatinin nền và/hoặc lượng nước tiểu.',
    keywords: 'aki kdigo suy than cap creatinin nuoc tieu',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân độ tổn thương thận cấp (AKI) theo KDIGO</h3>
        <div class="grid">
          <div class="field"><label for="akiBase">Creatinin nền</label><input id="akiBase" type="number" step="0.01" placeholder="vd: 80"></div>
          <div class="field"><label for="akiCur">Creatinin hiện tại</label><input id="akiCur" type="number" step="0.01" placeholder="vd: 165"></div>
          <div class="field"><label for="akiUnit">Đơn vị Creatinin</label><select id="akiUnit"><option value="umol">μmol/L</option><option value="mg">mg/dL</option></select></div>
          <div class="field"><label for="akiUo">Nước tiểu (mL/kg/giờ, tùy chọn)</label><input id="akiUo" type="number" step="0.05" placeholder="vd: 0.4"></div>
          <div class="field"><label for="akiHrs">Thời gian theo dõi nước tiểu (giờ)</label><input id="akiHrs" type="number" step="1" placeholder="vd: 12"></div>
        </div>
        <div id="akiOut" class="beta-out">Nhập Creatinin nền và hiện tại (hoặc nước tiểu) để phân độ AKI.</div>
        <div class="beta-formula">
          <strong>Tiêu chuẩn KDIGO 2012:</strong><br/>
          • <strong>Độ 1:</strong> Scr tăng 1,5–1,9× nền hoặc tăng ≥ 0,3 mg/dL (26,5 μmol/L) trong 48h · hoặc nước tiểu &lt; 0,5 mL/kg/h × 6–12h.<br/>
          • <strong>Độ 2:</strong> Scr tăng 2,0–2,9× nền · hoặc nước tiểu &lt; 0,5 mL/kg/h × ≥ 12h.<br/>
          • <strong>Độ 3:</strong> Scr tăng ≥ 3,0× nền hoặc ≥ 4,0 mg/dL (353,6 μmol/L) hoặc lọc máu · hoặc nước tiểu &lt; 0,3 mL/kg/h × ≥ 24h hoặc vô niệu ≥ 12h.
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const b = num('akiBase'), c = num('akiCur');
        const u = document.getElementById('akiUnit').value;
        const uo = num('akiUo'), hrs = num('akiHrs');
        const out = document.getElementById('akiOut');
        let stageScr = 0, stageUo = 0;
        const notes = [];
        if (b != null && c != null && b > 0) {
          const bMg = u === 'mg' ? b : b / 88.4;
          const cMg = u === 'mg' ? c : c / 88.4;
          const ratio = cMg / bMg;
          const diff = cMg - bMg;
          if (ratio >= 3 || cMg >= 4.0) stageScr = 3;
          else if (ratio >= 2) stageScr = 2;
          else if (ratio >= 1.5 || diff >= 0.3) stageScr = 1;
          notes.push(`Tỷ lệ Scr: <strong>${fmt(ratio, 2)}×</strong> · ΔScr: <strong>${fmt(diff * 88.4, 1)} μmol/L (${fmt(diff, 2)} mg/dL)</strong> → Độ ${stageScr || '0 (chưa đạt ngưỡng AKI)'}.`);
        }
        if (uo != null && hrs != null) {
          if ((uo === 0 && hrs >= 12) || (uo < 0.3 && hrs >= 24)) stageUo = 3;
          else if (uo < 0.5 && hrs >= 12) stageUo = 2;
          else if (uo < 0.5 && hrs >= 6) stageUo = 1;
          notes.push(`Tiêu chuẩn nước tiểu (${fmt(uo, 2)} mL/kg/h × ${fmt(hrs, 0)}h) → Độ ${stageUo || '0'}.`);
        }
        if (!notes.length) { out.innerHTML = 'Nhập đủ dữ liệu Creatinin hoặc nước tiểu.'; return; }
        const finalStage = Math.max(stageScr, stageUo);
        out.innerHTML = `<div class="beta-big">${finalStage ? `AKI giai đoạn ${finalStage} (KDIGO)` : 'Chưa đủ tiêu chuẩn AKI'}</div><div style="margin-top:6px;">${notes.join('<br/>')}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 20: CKD Classification
  B.register({
    id: 'neph-ckd',
    stt: '20',
    name: 'Phân loại CKD (G1–G5, A1–A3)',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'B',
    desc: 'Phân giai đoạn bệnh thận mạn theo eGFR và UACR kèm mức nguy cơ KDIGO.',
    keywords: 'ckd benh than man g1 g5 a1 a3 egfr uacr kdigo',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân loại bệnh thận mạn (CKD G1–G5, A1–A3)</h3>
        <div class="grid">
          <div class="field"><label for="ckdEgfr">eGFR (mL/phút/1,73m²)</label><input id="ckdEgfr" type="number" step="1" placeholder="vd: 42"></div>
          <div class="field"><label for="ckdUacr">UACR (mg/g hoặc mg/mmol)</label><input id="ckdUacr" type="number" step="1" placeholder="vd: 120"></div>
          <div class="field"><label for="ckdAU">Đơn vị UACR</label><select id="ckdAU"><option value="mgg">mg/g (hoặc mg/24h)</option><option value="mgmmol">mg/mmol</option></select></div>
        </div>
        <div id="ckdOut" class="beta-out">Nhập eGFR và UACR để phân loại.</div>
        <div class="beta-formula">
          <strong>Quy đổi:</strong> <code>1 mg/mmol ≈ 8,84 mg/g</code>.<br/>
          • Albumin niệu: <strong>A1</strong> (&lt; 30 mg/g) · <strong>A2</strong> (30–300 mg/g) · <strong>A3</strong> (&gt; 300 mg/g).
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const g = num('ckdEgfr'), a = num('ckdUacr');
        const au = document.getElementById('ckdAU').value;
        const out = document.getElementById('ckdOut');
        if (g == null) { out.innerHTML = 'Nhập eGFR để phân giai đoạn G.'; return; }
        let gStage = g >= 90 ? 'G1' : g >= 60 ? 'G2' : g >= 45 ? 'G3a' : g >= 30 ? 'G3b' : g >= 15 ? 'G4' : 'G5';
        let aStage = '—', aMgG = null;
        if (a != null) {
          aMgG = au === 'mgg' ? a : a * 8.84;
          aStage = aMgG < 30 ? 'A1' : aMgG <= 300 ? 'A2' : 'A3';
        }
        let risk = 'Thấp';
        if (gStage === 'G5' || gStage === 'G4' || (gStage === 'G3b' && aStage !== 'A1') || (gStage === 'G3a' && aStage === 'A3')) risk = 'Rất cao';
        else if (gStage === 'G3b' || (gStage === 'G3a' && aStage === 'A2') || ((gStage === 'G1' || gStage === 'G2') && aStage === 'A3')) risk = 'Cao';
        else if (gStage === 'G3a' || ((gStage === 'G1' || gStage === 'G2') && aStage === 'A2')) risk = 'Trung bình';
        out.innerHTML = `<div class="beta-big">CKD ${gStage}${aStage !== '—' ? aStage : ''} · Nguy cơ: ${risk}</div>
          <div style="margin-top:6px;">• Giai đoạn lọc cầu thận: <strong>${gStage}</strong> (eGFR ${fmt(g, 0)}).${aMgG != null ? `<br/>• Albumin niệu: <strong>${aStage}</strong> (~${fmt(aMgG, 0)} mg/g).` : ''}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 21: FENa
  B.register({
    id: 'neph-fena',
    stt: '21',
    name: 'Tính FENa (Phân suất thải Natri)',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'A',
    desc: 'Phân biệt AKI trước thận (< 1%) và hoại tử ống thận cấp (> 2%).',
    keywords: 'fena natri nieu truoc than atn aki',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính FENa (Phân suất thải Natri)</h3>
        <div class="grid">
          <div class="field"><label for="fnUNa">Na⁺ niệu (mmol/L)</label><input id="fnUNa" type="number" step="0.1"></div>
          <div class="field"><label for="fnSNa">Na⁺ máu (mmol/L)</label><input id="fnSNa" type="number" step="0.1"></div>
          <div class="field"><label for="fnUCr">Creatinin niệu (μmol/L)</label><input id="fnUCr" type="number" step="1"></div>
          <div class="field"><label for="fnSCr">Creatinin máu (μmol/L)</label><input id="fnSCr" type="number" step="1"></div>
        </div>
        <div id="fnOut" class="beta-out">Nhập đủ 4 thông số (cùng đơn vị Creatinin máu/niệu).</div>
        <div class="beta-formula"><strong>Công thức:</strong> <code>FENa (%) = (UNa × SCr) / (SNa × UCr) × 100</code>. Lưu ý: kém chính xác nếu đang dùng lợi tiểu (hãy dùng FEUrea).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const una = num('fnUNa'), sna = num('fnSNa'), ucr = num('fnUCr'), scr = num('fnSCr');
        const out = document.getElementById('fnOut');
        if ([una, sna, ucr, scr].some((v) => v == null || v <= 0)) { out.innerHTML = 'Nhập đủ 4 giá trị > 0.'; return; }
        const fena = (una * scr) / (sna * ucr) * 100;
        const note = fena < 1 ? 'Gợi ý nguyên nhân trước thận (giảm tưới máu thận).' : fena > 2 ? 'Gợi ý tổn thương ống thận cấp (ATN) hoặc sau thận.' : 'Vùng trung gian (1–2%), cần đối chiếu lâm sàng.';
        out.innerHTML = `<div class="beta-big">FENa = ${fmt(fena, 2)}%</div><div style="margin-top:6px;">${note}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 22: FEUrea
  B.register({
    id: 'neph-feurea',
    stt: '22',
    name: 'Tính FEUrea (Phân suất thải Urea)',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'A',
    desc: 'Phân biệt AKI trước thận (≤ 35%) khi bệnh nhân đang dùng thuốc lợi tiểu.',
    keywords: 'feurea urea nieu loi tieu aki',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính FEUrea (Phân suất thải Urea)</h3>
        <div class="grid">
          <div class="field"><label for="fuUUr">Urea niệu (cùng đơn vị với máu)</label><input id="fuUUr" type="number" step="0.1"></div>
          <div class="field"><label for="fuSUr">Urea máu</label><input id="fuSUr" type="number" step="0.1"></div>
          <div class="field"><label for="fuUCr">Creatinin niệu (cùng đơn vị với máu)</label><input id="fuUCr" type="number" step="1"></div>
          <div class="field"><label for="fuSCr">Creatinin máu</label><input id="fuSCr" type="number" step="1"></div>
        </div>
        <div id="fuOut" class="beta-out">Nhập đủ 4 thông số (cùng đơn vị tử/mẫu).</div>
        <div class="beta-formula"><strong>Công thức:</strong> <code>FEUrea (%) = (UUrea × SCr) / (SUrea × UCr) × 100</code>. ≤ 35%: gợi ý trước thận; &gt; 50%: gợi ý ATN.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const uu = num('fuUUr'), su = num('fuSUr'), uc = num('fuUCr'), sc = num('fuSCr');
        const out = document.getElementById('fuOut');
        if ([uu, su, uc, sc].some((v) => v == null || v <= 0)) { out.innerHTML = 'Nhập đủ 4 giá trị > 0.'; return; }
        const feu = (uu * sc) / (su * uc) * 100;
        const note = feu <= 35 ? 'Gợi ý nguyên nhân trước thận (ngay cả khi đang dùng lợi tiểu).' : feu > 50 ? 'Gợi ý tổn thương ống thận cấp (ATN).' : 'Vùng trung gian (35–50%).';
        out.innerHTML = `<div class="beta-big">FEUrea = ${fmt(feu, 1)}%</div><div style="margin-top:6px;">${note}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 23-24: UACR & UPCR
  B.register({
    id: 'neph-uacr-upcr',
    stt: '23–24',
    name: 'Tính UACR & UPCR',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'A',
    desc: 'Ước tính Albumin niệu và Protein niệu 24 giờ từ mẫu nước tiểu bất kỳ.',
    keywords: 'uacr upcr albumin protein nieu creatinin',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính UACR &amp; UPCR</h3>
        <div class="grid">
          <div class="field"><label for="uAlb">Albumin niệu (mg/L)</label><input id="uAlb" type="number" step="0.1"></div>
          <div class="field"><label for="uProt">Protein niệu (mg/dL, tùy chọn)</label><input id="uProt" type="number" step="0.1"></div>
          <div class="field"><label for="uCr">Creatinin niệu (mmol/L)</label><input id="uCr" type="number" step="0.1"></div>
        </div>
        <div id="uapOut" class="beta-out">Nhập Creatinin niệu cùng Albumin hoặc Protein niệu.</div>
        <div class="beta-formula"><strong>Công thức:</strong> <code>UACR (mg/mmol) = Albumin (mg/L) / Cr (mmol/L)</code> (× 8,84 = mg/g). <code>UPCR (g/g) = Protein (mg/dL) / [Cr (mmol/L) × 11,312]</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const alb = num('uAlb'), prot = num('uProt'), cr = num('uCr');
        const out = document.getElementById('uapOut');
        if (cr == null || cr <= 0 || (alb == null && prot == null)) { out.innerHTML = 'Nhập Creatinin niệu và ít nhất Albumin hoặc Protein niệu.'; return; }
        const lines = [];
        if (alb != null) {
          const mgMmol = alb / cr, mgG = mgMmol * 8.84;
          const cat = mgG < 30 ? 'A1 (bình thường)' : mgG <= 300 ? 'A2 (vi đạm niệu)' : 'A3 (đại đạm niệu)';
          lines.push(`<strong>UACR:</strong> ${fmt(mgMmol, 1)} mg/mmol ≈ <strong>${fmt(mgG, 0)} mg/g</strong> → ${cat}`);
        }
        if (prot != null) {
          const crMgDl = cr * 11.312;
          const upcr = prot / crMgDl;
          const cat = upcr < 0.2 ? 'Bình thường' : upcr >= 3.5 ? 'Ngưỡng thận hư (≥ 3,5 g/g)' : 'Tăng protein niệu';
          lines.push(`<strong>UPCR:</strong> <strong>${fmt(upcr, 2)} g/g</strong> (ước tính ~${fmt(upcr, 2)} g/24h) → ${cat}`);
        }
        out.innerHTML = lines.join('<br/>');
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 25-26: Urine Output & Oliguria
  B.register({
    id: 'neph-uo',
    stt: '25–26',
    name: 'Lượng nước tiểu (mL/kg/giờ) & Đánh giá thiểu niệu',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'A',
    desc: 'Tính tốc độ nước tiểu chuẩn theo cân nặng và đánh giá bình thường / thiểu niệu / vô niệu.',
    keywords: 'nuoc tieu thieu nieu vo nieu ml/kg/h',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Lượng nước tiểu &amp; đánh giá thiểu niệu</h3>
        <div class="grid">
          <div class="field"><label for="uoVol">Tổng lượng nước tiểu (mL)</label><input id="uoVol" type="number" step="1"></div>
          <div class="field"><label for="uoW">Cân nặng (kg)</label><input id="uoW" type="number" step="0.1"></div>
          <div class="field"><label for="uoHrs">Thời gian thu (giờ)</label><input id="uoHrs" type="number" step="0.5" value="6"></div>
        </div>
        <div id="uoOut" class="beta-out">Nhập thể tích nước tiểu, cân nặng và thời gian thu.</div>
        <div class="beta-formula"><strong>Ngưỡng tham khảo người lớn:</strong> Bình thường ≥ 0,5 mL/kg/giờ · Thiểu niệu &lt; 0,5 mL/kg/giờ (hoặc &lt; 400 mL/24h) · Vô niệu &lt; 100 mL/24h (&lt; 0,05 mL/kg/giờ).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const v = num('uoVol'), w = num('uoW'), h = num('uoHrs');
        const out = document.getElementById('uoOut');
        if ([v, w, h].some((x) => x == null) || w <= 0 || h <= 0) { out.innerHTML = 'Nhập đủ thể tích, cân nặng (>0) và thời gian (>0).'; return; }
        const rate = v / (w * h);
        const day = (v / h) * 24;
        const st = day < 100 ? 'Vô niệu (< 100 mL/24h)' : rate < 0.5 ? 'Thiểu niệu (< 0,5 mL/kg/giờ)' : 'Bình thường';
        out.innerHTML = `<div class="beta-big">${fmt(rate, 2)} mL/kg/giờ · ${st}</div><div style="margin-top:6px;">Ngoại suy 24 giờ: <strong>${fmt(day, 0)} mL/24 giờ</strong>.</div>`;
      };
      const p = B.readPatient();
      if (p.weight != null) document.getElementById('uoW').value = p.weight;
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 27: BUN/Creatinine
  B.register({
    id: 'neph-bun-cr',
    stt: '27',
    name: 'Tính tỷ số BUN/Creatinin',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'A',
    desc: 'Hỗ trợ phân biệt tăng Ure trước thận, xuất huyết tiêu hóa trên hay tổn thương tại thận.',
    keywords: 'bun creatinin urea ty so truoc than',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tỷ số BUN / Creatinin</h3>
        <div class="grid">
          <div class="field"><label for="bcUr">Urea (mmol/L) hoặc BUN (mg/dL)</label><input id="bcUr" type="number" step="0.1"></div>
          <div class="field"><label for="bcUrU">Loại &amp; đơn vị</label><select id="bcUrU"><option value="urea">Urea (mmol/L)</option><option value="bun">BUN (mg/dL)</option></select></div>
          <div class="field"><label for="bcCr">Creatinin huyết thanh</label><input id="bcCr" type="number" step="0.1"></div>
          <div class="field"><label for="bcCrU">Đơn vị Creatinin</label><select id="bcCrU"><option value="umol">μmol/L</option><option value="mg">mg/dL</option></select></div>
        </div>
        <div id="bcOut" class="beta-out">Nhập Urea/BUN và Creatinin để tính tỷ số.</div>
        <div class="beta-formula"><strong>Quy đổi:</strong> <code>BUN (mg/dL) = Urea (mmol/L) × 2,801</code> · <code>Scr (mg/dL) = Scr (μmol/L) / 88,4</code>. Bình thường ~10–20:1; &gt; 20:1 gợi ý trước thận, xuất huyết tiêu hóa trên hoặc tăng dị hóa.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const u = num('bcUr'), c = num('bcCr');
        const out = document.getElementById('bcOut');
        if (u == null || c == null || c <= 0) { out.innerHTML = 'Nhập Urea/BUN và Creatinin (>0).'; return; }
        const bun = document.getElementById('bcUrU').value === 'urea' ? u * 2.801 : u;
        const scr = document.getElementById('bcCrU').value === 'umol' ? c / 88.4 : c;
        const r = bun / scr;
        const note = r > 20 ? 'Gợi ý nguyên nhân trước thận, mất nước, XHTH trên hoặc tăng dị hóa.' : r < 10 ? 'Thấp (gợi ý bệnh gan, suy dinh dưỡng, ít protein).' : 'Trong ngưỡng bình thường (10–20:1).';
        out.innerHTML = `<div class="beta-big">BUN/Creatinin = ${fmt(r, 1)} : 1</div><div style="margin-top:6px;">${note}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 28: Free Water Clearance
  B.register({
    id: 'neph-fwc',
    stt: '28',
    name: 'Độ thanh thải nước tự do (EFWC)',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'A',
    desc: 'Ước tính lượng nước tự do không điện giải thận đang thải (hữu ích trong hạ/tăng Na⁺).',
    keywords: 'thanh thai nuoc tu do efwc ch2o na kali nieu',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Độ thanh thải nước tự do điện giải (EFWC)</h3>
        <div class="grid">
          <div class="field"><label for="fwV">Thể tích nước tiểu V (mL/ngày)</label><input id="fwV" type="number" step="10" placeholder="vd: 1500"></div>
          <div class="field"><label for="fwUNa">Na⁺ niệu (mmol/L)</label><input id="fwUNa" type="number" step="0.1"></div>
          <div class="field"><label for="fwUK">K⁺ niệu (mmol/L)</label><input id="fwUK" type="number" step="0.1"></div>
          <div class="field"><label for="fwSNa">Na⁺ máu (mmol/L)</label><input id="fwSNa" type="number" step="0.1"></div>
        </div>
        <div id="fwOut" class="beta-out">Nhập đủ 4 thông số để tính EFWC.</div>
        <div class="beta-formula"><strong>Công thức:</strong> <code>EFWC = V × [1 − (UNa + UK) / SNa]</code>. EFWC &gt; 0: thận đang thải nước tự do (làm tăng Na⁺ máu); EFWC &lt; 0: thận đang giữ nước tự do (làm giảm Na⁺ máu).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const v = num('fwV'), una = num('fwUNa'), uk = num('fwUK'), sna = num('fwSNa');
        const out = document.getElementById('fwOut');
        if ([v, una, uk, sna].some((x) => x == null) || sna <= 0) { out.innerHTML = 'Nhập đủ 4 giá trị.'; return; }
        const efwc = v * (1 - (una + uk) / sna);
        out.innerHTML = `<div class="beta-big">EFWC = ${fmt(efwc, 0)} mL/ngày</div><div style="margin-top:6px;">${efwc > 0 ? 'Thận đang thải nước tự do (khuynh hướng tăng Na⁺ máu).' : 'Thận đang tái hấp thu/giữ nước tự do (khuynh hướng hạ Na⁺ máu).'}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 29: Kidney Function Trend Tracker (isolated in iasupport_beta_v1)
  B.register({
    id: 'neph-trend',
    stt: '29',
    name: 'Theo dõi chức năng thận theo thời gian',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'C',
    desc: 'Lưu các mốc Creatinin & eGFR trong Beta để xem Δ và % thay đổi (dữ liệu tách biệt khỏi Alpha).',
    keywords: 'theo doi chuc nang than xu huong creatinin egfr',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Theo dõi chức năng thận (Beta storage)</h3>
        <div class="grid">
          <div class="field"><label for="trDate">Ngày / mốc giờ</label><input id="trDate" type="text" placeholder="vd: 19/12 08:00"></div>
          <div class="field"><label for="trScr">Creatinin (μmol/L)</label><input id="trScr" type="number" step="1"></div>
          <div class="field"><label for="trEgfr">eGFR (tùy chọn)</label><input id="trEgfr" type="number" step="1"></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button type="button" class="beta-mini-btn" id="trAddBtn">+ Thêm mốc</button>
          <button type="button" class="beta-mini-btn" id="trClrBtn">Xóa danh sách Beta</button>
        </div>
        <div id="trOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Dữ liệu lưu cục bộ trong khóa <code>iasupport_beta_v1</code>, không ảnh hưởng hồ sơ bệnh nhân ở Alpha.</div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const list = (B.loadState().renalTrend) || [];
        const out = document.getElementById('trOut');
        if (!list.length) { out.innerHTML = 'Chưa có mốc nào. Hãy thêm mốc đầu tiên để bắt đầu theo dõi.'; return; }
        let rows = list.map((r, i) => {
          const prev = i > 0 ? list[i - 1] : null;
          const dScr = prev ? r.scr - prev.scr : null;
          const pct = prev && prev.scr > 0 ? (dScr / prev.scr) * 100 : null;
          return `<div>${i + 1}. <strong>${B.esc(r.date)}</strong> · Scr: ${fmt(r.scr, 0)} μmol/L${r.egfr != null ? ` · eGFR: ${fmt(r.egfr, 0)}` : ''}${dScr != null ? ` · Δ ${dScr >= 0 ? '+' : ''}${fmt(dScr, 0)} (${pct >= 0 ? '+' : ''}${fmt(pct, 1)}%)` : ''}</div>`;
        }).join('');
        out.innerHTML = rows;
      };
      root.querySelector('#trAddBtn')?.addEventListener('click', () => {
        const d = (document.getElementById('trDate').value || '').trim() || new Date().toLocaleDateString('vi-VN');
        const scr = num('trScr'), egfr = num('trEgfr');
        if (scr == null) return;
        const list = (B.loadState().renalTrend) || [];
        list.push({ date: d, scr, egfr });
        B.saveState({ renalTrend: list });
        document.getElementById('trScr').value = '';
        document.getElementById('trEgfr').value = '';
        renderList();
      });
      root.querySelector('#trClrBtn')?.addEventListener('click', () => {
        B.saveState({ renalTrend: [] });
        renderList();
      });
      renderList();
    },
  });
})();
