/* iASupportDrDTT Beta Module: Điện giải & Thăng bằng kiềm toan */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 4: ABG Analyzer
  B.register({
    id: 'elec-abg',
    stt: '4',
    name: 'Phân tích khí máu động mạch (ABG)',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'B',
    desc: 'Đánh giá rối loạn toan kiềm tiên phát, bù trừ (Winter/quy tắc 1-4, 2-5), AG hiệu chỉnh & rối loạn phối hợp.',
    keywords: 'khi mau dong mach abg ph paco2 hco3 toan kiem winter anion gap delta',
    render: () => `
      <div class="beta-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <h3 style="margin:0;">Phân tích khí máu động mạch (ABG)</h3>
          <button type="button" class="beta-mini-btn" id="abgSyncBtn">↻ Lấy Na⁺/HCO₃⁻ từ bệnh nhân</button>
        </div>
        <div class="grid">
          <div class="field"><label for="abgPh">pH máu động mạch</label><input id="abgPh" type="number" step="0.01" placeholder="vd: 7.28"><span class="beta-unit-hint">Bình thường: 7,35–7,45</span></div>
          <div class="field"><label for="abgPaco2">PaCO₂ (mmHg)</label><input id="abgPaco2" type="number" step="0.1" placeholder="vd: 30"><span class="beta-unit-hint">Bình thường: 35–45 mmHg</span></div>
          <div class="field"><label for="abgHco3">HCO₃⁻ (mmol/L)</label><input id="abgHco3" type="number" step="0.1" placeholder="vd: 14"><span class="beta-unit-hint">Bình thường: 22–26 mmol/L</span></div>
          <div class="field"><label for="abgNa">Na⁺ (mmol/L, tùy chọn)</label><input id="abgNa" type="number" step="0.1" placeholder="vd: 138"><span class="beta-unit-hint">Để tính Anion Gap</span></div>
          <div class="field"><label for="abgCl">Cl⁻ (mmol/L, tùy chọn)</label><input id="abgCl" type="number" step="0.1" placeholder="vd: 100"><span class="beta-unit-hint">Để tính Anion Gap</span></div>
          <div class="field"><label for="abgAlb">Albumin (g/dL, tùy chọn)</label><input id="abgAlb" type="number" step="0.1" placeholder="mặc định 4.0"><span class="beta-unit-hint">Hiệu chỉnh AG nếu có</span></div>
        </div>
        <div id="abgOut" class="beta-out">Nhập pH, PaCO₂ và HCO₃⁻ để phân tích khí máu động mạch.</div>
        <div class="beta-formula">
          <strong>Công thức &amp; giải thích:</strong><br/>
          • Toan chuyển hóa (Winter): <code>PaCO₂ kỳ vọng = 1,5 × HCO₃⁻ + 8 ± 2</code> mmHg.<br/>
          • Kiềm chuyển hóa: <code>PaCO₂ kỳ vọng = 0,7 × (HCO₃⁻ − 24) + 40 ± 2</code> mmHg.<br/>
          • Toan hô hấp: Cấp <code>ΔHCO₃⁻ ≈ 1 mEq/L</code> mỗi tăng 10 mmHg PaCO₂ · Mạn <code>ΔHCO₃⁻ ≈ 3,5–4 mEq/L</code> mỗi tăng 10 mmHg.<br/>
          • Kiềm hô hấp: Cấp <code>ΔHCO₃⁻ ≈ 2 mEq/L</code> mỗi giảm 10 mmHg PaCO₂ · Mạn <code>ΔHCO₃⁻ ≈ 4–5 mEq/L</code> mỗi giảm 10 mmHg.<br/>
          • <code>AGhc = [Na⁺ − (Cl⁻ + HCO₃⁻)] + 2,5 × (4 − Albumin g/dL)</code>.
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const ph = num('abgPh'), paco2 = num('abgPaco2'), hco3 = num('abgHco3');
        const out = document.getElementById('abgOut');
        if (ph == null || paco2 == null || hco3 == null) {
          out.innerHTML = 'Nhập đủ pH, PaCO₂ và HCO₃⁻ để phân tích.';
          return;
        }
        const notes = [];
        let primary = '';
        if (ph < 7.35) {
          if (hco3 < 22 && paco2 <= 45) {
            primary = 'Toan chuyển hóa';
            const expLow = 1.5 * hco3 + 6, expHigh = 1.5 * hco3 + 10;
            if (paco2 > expHigh) notes.push(`PaCO₂ cao hơn kỳ vọng (${fmt(expLow)}–${fmt(expHigh)} mmHg) → <strong>kèm toan hô hấp</strong>.`);
            else if (paco2 < expLow) notes.push(`PaCO₂ thấp hơn kỳ vọng (${fmt(expLow)}–${fmt(expHigh)} mmHg) → <strong>kèm kiềm hô hấp</strong>.`);
            else notes.push(`Bù trừ hô hấp phù hợp theo Winter (PaCO₂ kỳ vọng ${fmt(expLow)}–${fmt(expHigh)} mmHg).`);
          } else if (paco2 > 45 && hco3 >= 22) {
            primary = 'Toan hô hấp';
            const dCo2 = (paco2 - 40) / 10;
            const acute = 24 + dCo2 * 1, chronic = 24 + dCo2 * 3.5;
            notes.push(`HCO₃⁻ kỳ vọng: cấp ≈ ${fmt(acute)} mmol/L · mạn ≈ ${fmt(chronic)} mmol/L.`);
            if (hco3 < acute - 2) notes.push('HCO₃⁻ thấp hơn mức cấp → <strong>kèm toan chuyển hóa</strong>.');
            else if (hco3 > chronic + 2) notes.push('HCO₃⁻ cao hơn mức mạn → <strong>kèm kiềm chuyển hóa</strong>.');
          } else if (hco3 < 22 && paco2 > 45) {
            primary = 'Toan hỗn hợp (chuyển hóa + hô hấp)';
          } else {
            primary = 'Toan máu cần đối chiếu thêm diễn biến lâm sàng';
          }
        } else if (ph > 7.45) {
          if (hco3 > 26 && paco2 >= 35) {
            primary = 'Kiềm chuyển hóa';
            const exp = 0.7 * (hco3 - 24) + 40;
            if (paco2 > exp + 2) notes.push(`PaCO₂ cao hơn kỳ vọng (${fmt(exp - 2)}–${fmt(exp + 2)} mmHg) → <strong>kèm toan hô hấp</strong>.`);
            else if (paco2 < exp - 2) notes.push(`PaCO₂ thấp hơn kỳ vọng (${fmt(exp - 2)}–${fmt(exp + 2)} mmHg) → <strong>kèm kiềm hô hấp</strong>.`);
            else notes.push(`Bù trừ hô hấp phù hợp (PaCO₂ kỳ vọng ${fmt(exp - 2)}–${fmt(exp + 2)} mmHg).`);
          } else if (paco2 < 35 && hco3 <= 26) {
            primary = 'Kiềm hô hấp';
            const dCo2 = (40 - paco2) / 10;
            const acute = 24 - dCo2 * 2, chronic = 24 - dCo2 * 5;
            notes.push(`HCO₃⁻ kỳ vọng: cấp ≈ ${fmt(acute)} mmol/L · mạn ≈ ${fmt(chronic)} mmol/L.`);
            if (hco3 > acute + 2) notes.push('HCO₃⁻ cao hơn mức cấp → <strong>kèm kiềm chuyển hóa</strong>.');
            else if (hco3 < chronic - 2) notes.push('HCO₃⁻ thấp hơn mức mạn → <strong>kèm toan chuyển hóa</strong>.');
          } else if (hco3 > 26 && paco2 < 35) {
            primary = 'Kiềm hỗn hợp (chuyển hóa + hô hấp)';
          } else {
            primary = 'Kiềm máu cần đối chiếu thêm diễn biến lâm sàng';
          }
        } else {
          primary = (paco2 >= 35 && paco2 <= 45 && hco3 >= 22 && hco3 <= 26)
            ? 'ABG trong giới hạn bình thường'
            : 'pH bình thường nhưng bất thường PaCO₂/HCO₃⁻ → nghi rối loạn hỗn hợp hoặc bù trừ hoàn toàn';
        }

        const na = num('abgNa'), cl = num('abgCl'), alb = num('abgAlb') ?? 4;
        let agLine = '';
        if (na != null && cl != null) {
          const ag = na - (cl + hco3);
          const agc = ag + 2.5 * (4 - alb);
          agLine = `<div><strong>Anion Gap:</strong> ${fmt(ag)} mEq/L · <strong>AG hiệu chỉnh (Alb ${fmt(alb)} g/dL):</strong> ${fmt(agc)} mEq/L (${agc > 12 ? 'tăng AG' : 'AG bình thường'}).</div>`;
          if (agc > 12 && hco3 < 24) {
            const dr = (agc - 12) / (24 - hco3);
            let drNote = dr < 1 ? 'kèm toan chuyển hóa không tăng AG' : dr <= 2 ? 'toan chuyển hóa tăng AG đơn thuần' : 'kèm kiềm chuyển hóa hoặc toan hô hấp mạn bù trừ';
            agLine += `<div><strong>Delta Ratio:</strong> ${fmt(dr, 2)} → ${drNote}.</div>`;
          }
        }
        const summary = `ABG: pH ${fmt(ph, 2)}, PaCO2 ${fmt(paco2)} mmHg, HCO3 ${fmt(hco3)} mmol/L -> ${primary}`;
        out.innerHTML = `<div class="beta-big">${B.esc(primary)}</div>
          <div style="margin-top:6px;">${notes.join('<br/>')}</div>
          ${agLine ? `<div style="margin-top:6px;">${agLine}</div>` : ''}
          <div style="margin-top:8px;">${B.copyBtn(summary)}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
      root.querySelector('#abgSyncBtn')?.addEventListener('click', () => {
        const p = B.readPatient();
        if (p.na != null) document.getElementById('abgNa').value = p.na;
        if (p.hco != null) document.getElementById('abgHco3').value = p.hco;
        calc();
      });
    },
  });

  // STT 12: Potassium Deficit
  B.register({
    id: 'elec-k-deficit',
    stt: '12',
    name: 'Tính thiếu hụt Kali (K⁺)',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'A',
    desc: 'Ước tính lượng Kali thiếu hụt theo cân nặng, K⁺ hiện tại và mục tiêu kèm hướng dẫn bù an toàn.',
    keywords: 'kali k deficit thieu hut ha kali kcl',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính thiếu hụt Kali (K⁺)</h3>
        <div class="grid">
          <div class="field"><label for="kdW">Cân nặng (kg)</label><input id="kdW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="kdCur">K⁺ hiện tại (mmol/L)</label><input id="kdCur" type="number" step="0.05" placeholder="vd: 2.8"><span class="beta-unit-hint">Bình thường: 3,5–5,0 mmol/L</span></div>
          <div class="field"><label for="kdTarget">K⁺ mục tiêu (mmol/L)</label><input id="kdTarget" type="number" step="0.1" value="4.0"></div>
        </div>
        <div id="kdOut" class="beta-out">Nhập cân nặng và K⁺ hiện tại để ước tính lượng thiếu hụt.</div>
        <div class="beta-formula">
          <strong>Công thức &amp; giải thích:</strong><br/>
          • Ước tính nhanh (ngoại bào + phần bù nội bào tham khảo): <code>Thiếu hụt ≈ (K⁺ mục tiêu − K⁺ hiện tại) × 0,4 × cân nặng (kg)</code> (mEq/mmol) — với K⁺ &lt; 3,0 mmol/L, lượng thiếu tổng thể thực tế có thể lên tới 200–400 mEq cho mỗi 1 mmol/L giảm.<br/>
          • <em>An toàn truyền TM:</em> Tốc độ thường ≤ 10 mEq/giờ (đường ngoại vi, nồng độ ≤ 40 mEq/L); tối đa 20 mEq/giờ (đường trung tâm + monitor ECG).
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('kdW'), cur = num('kdCur'), tgt = num('kdTarget') ?? 4.0;
        const out = document.getElementById('kdOut');
        if (w == null || cur == null || w <= 0) {
          out.innerHTML = 'Nhập cân nặng (>0) và K⁺ hiện tại.';
          return;
        }
        const diff = tgt - cur;
        if (diff <= 0) {
          out.innerHTML = `K⁺ hiện tại (${fmt(cur, 2)}) đã đạt hoặc cao hơn mục tiêu (${fmt(tgt, 1)} mmol/L).`;
          return;
        }
        const est = diff * 0.4 * w;
        const totalBodyLow = Math.round(diff * 150), totalBodyHigh = Math.round(diff * 350);
        const kclG = est / 13.4; // 1 g KCl ≈ 13.4 mEq K+
        const sev = cur < 2.5 ? 'Hạ K⁺ nặng (nguy cơ loạn nhịp cao)' : cur < 3.0 ? 'Hạ K⁺ trung bình' : 'Hạ K⁺ nhẹ';
        out.innerHTML = `<div class="beta-big">Thiếu ước tính: ${fmt(est, 0)} mmol (≈ ${fmt(kclG, 1)} g KCl)</div>
          <div style="margin-top:6px;">• Mức độ: <strong>${sev}</strong>.<br/>
          • Lưu ý kho nội bào: nếu giảm mạn, thiếu tổng thể cơ thể có thể khoảng <strong>${totalBodyLow}–${totalBodyHigh} mEq</strong> — luôn chia liều và xét nghiệm K⁺ lặp lại mỗi 2–4 giờ khi truyền.<br/>
          • Nhớ kiểm tra &amp; bù <strong>Mg²⁺</strong> nếu hạ K⁺ kháng trị.</div>
          <div style="margin-top:8px;">${B.copyBtn(`K+ ${fmt(cur,2)} -> ${fmt(tgt,1)} mmol/L (${fmt(w)} kg): thiếu ước tính ${fmt(est,0)} mmol (~${fmt(kclG,1)} g KCl)`)}</div>`;
      };
      const p = B.readPatient();
      if (p.weight != null) document.getElementById('kdW').value = p.weight;
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 13: Magnesium Deficit
  B.register({
    id: 'elec-mg-deficit',
    stt: '13',
    name: 'Tính thiếu hụt Magie (Mg²⁺)',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'A',
    desc: 'Ước tính liều bù MgSO₄ theo mức độ hạ Magie, cân nặng và lưu ý giảm liều khi suy thận.',
    keywords: 'magie mg mgso4 thieu hut ha magie',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính thiếu hụt Magie (Mg²⁺)</h3>
        <div class="grid">
          <div class="field"><label for="mgW">Cân nặng (kg)</label><input id="mgW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="mgCur">Mg²⁺ hiện tại (mmol/L)</label><input id="mgCur" type="number" step="0.01" placeholder="vd: 0.55"><span class="beta-unit-hint">Bình thường: 0,70–1,05 mmol/L (1,7–2,5 mg/dL)</span></div>
          <div class="field"><label for="mgRenal">Chức năng thận</label><select id="mgRenal"><option value="normal">Bình thường (eGFR ≥ 50)</option><option value="ckd">Suy thận (giảm 50% liều)</option></select></div>
        </div>
        <div id="mgOut" class="beta-out">Nhập cân nặng và Mg²⁺ hiện tại để ước tính liều bù tham khảo.</div>
        <div class="beta-formula">
          <strong>Công thức &amp; giải thích:</strong><br/>
          • Thiếu hụt ngoại bào tham khảo: <code>Mg²⁺ cần ≈ (0,85 − Mg²⁺ đo) × 0,25 × cân nặng</code> (mmol), quy đổi <code>1 g MgSO₄·7H₂O ≈ 4 mmol (≈ 8 mEq) Mg²⁺</code>.<br/>
          • Thực hành lâm sàng: khoảng 50% lượng Mg²⁺ truyền tĩnh mạch bị thải qua thận nên thường bù chậm nhiều ngày. Giảm 50% liều và theo dõi phản xạ gân xương, nhịp thở nếu suy thận.
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('mgW'), cur = num('mgCur'), ckd = document.getElementById('mgRenal').value === 'ckd';
        const out = document.getElementById('mgOut');
        if (w == null || cur == null || w <= 0) {
          out.innerHTML = 'Nhập cân nặng và Mg²⁺ hiện tại.';
          return;
        }
        if (cur >= 0.70) {
          out.innerHTML = `Mg²⁺ (${fmt(cur, 2)} mmol/L) trong giới hạn bình thường.`;
          return;
        }
        const factor = ckd ? 0.5 : 1;
        const mgDefMmol = Math.max(0, (0.85 - cur) * 0.25 * w);
        const guideG = (cur < 0.4 ? 4 : cur < 0.6 ? 2 : 1) * factor;
        const sev = cur < 0.4 ? 'Hạ Mg²⁺ nặng (< 0,4 mmol/L)' : cur < 0.6 ? 'Hạ Mg²⁺ trung bình' : 'Hạ Mg²⁺ nhẹ';
        out.innerHTML = `<div class="beta-big">${sev} · Gợi ý bù ban đầu: ${fmt(guideG, 1)} g MgSO₄ TM</div>
          <div style="margin-top:6px;">• Thiếu hụt ngoại bào ước tính: <strong>${fmt(mgDefMmol, 1)} mmol</strong> (~${fmt(mgDefMmol / 4, 1)} g MgSO₄).<br/>
          • Gợi ý pha loãng truyền chậm ≥ 1–2 giờ (tránh tụt HA, nóng bừng)${ckd ? ' — <strong>đã giảm 50% do suy thận</strong>' : ''}.</div>`;
      };
      const p = B.readPatient();
      if (p.weight != null) document.getElementById('mgW').value = p.weight;
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 14: Potassium Disorder Analyzer
  B.register({
    id: 'elec-k-analysis',
    stt: '14',
    name: 'Phân tích rối loạn Kali',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'B',
    desc: 'Phân tầng tăng/hạ Kali, cảnh báo dấu hiệu ECG và khung hướng xử trí tham khảo.',
    keywords: 'phan tich kali tang kali ha kali ecg',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân tích rối loạn Kali</h3>
        <div class="grid">
          <div class="field"><label for="kaVal">K⁺ huyết thanh (mmol/L)</label><input id="kaVal" type="number" step="0.05" placeholder="vd: 6.2"><span class="beta-unit-hint">Bình thường: 3,5–5,0 mmol/L</span></div>
          <div class="field"><label for="kaEcg">Biến đổi ECG</label><select id="kaEcg"><option value="no">Không / chưa ghi nhận</option><option value="yes">Có biến đổi ECG (T nhọn, giãn QRS, U...)</option></select></div>
        </div>
        <div id="kaOut" class="beta-out">Nhập giá trị K⁺ để phân tích.</div>
        <div class="beta-formula">
          <strong>Ngưỡng phân tầng tham khảo:</strong><br/>
          • Hạ K⁺: Nhẹ 3,0–3,4 · Trung bình 2,5–2,9 · Nặng &lt; 2,5 mmol/L.<br/>
          • Tăng K⁺: Nhẹ 5,1–5,9 · Trung bình 6,0–6,4 · Nặng ≥ 6,5 mmol/L (hoặc có biến đổi ECG ở bất kỳ mức tăng nào).
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const k = num('kaVal');
        const ecg = document.getElementById('kaEcg').value === 'yes';
        const out = document.getElementById('kaOut');
        if (k == null) { out.innerHTML = 'Nhập giá trị K⁺ để phân tích.'; return; }
        let msg = '';
        if (k < 2.5) msg = '<strong>Hạ K⁺ nặng</strong> — Nguy cơ loạn nhịp thất/yếu cơ. Cần monitor ECG, bù K⁺ TM khẩn thận trọng và kiểm tra Mg²⁺.';
        else if (k < 3.0) msg = '<strong>Hạ K⁺ trung bình</strong> — Ưu tiên bù đường uống nếu dung nạp; truyền TM nếu có triệu chứng/ECG bất thường/không uống được.';
        else if (k < 3.5) msg = '<strong>Hạ K⁺ nhẹ</strong> — Đánh giá nguyên nhân (lợi tiểu, tiêu chảy, nôn, kiềm máu), bù K⁺ đường uống.';
        else if (k <= 5.0) msg = '<strong>Kali máu bình thường</strong> (3,5–5,0 mmol/L).';
        else if (k < 6.0 && !ecg) msg = '<strong>Tăng K⁺ nhẹ</strong> — Loại trừ tán huyết mẫu, ngưng thuốc giữ K⁺, cân nhắc nhựa trao đổi/lợi tiểu theo thể tích.';
        else if (k < 6.5 && !ecg) msg = '<strong>Tăng K⁺ trung bình</strong> — Mắc ECG ngay, xem xét dịch chuyển nội bào (Insulin + Glucose, Salbutamol khí dung) và tăng thải.';
        else msg = '<strong>Tăng K⁺ nặng / có biến đổi ECG</strong> — Ưu tiên ổn định màng tế bào cơ tim (Calci gluconat/clorid TM), sau đó Insulin + Glucose, đánh giá chỉ định lọc máu nếu kháng trị.';
        out.innerHTML = `<div class="beta-big">K⁺ = ${fmt(k, 2)} mmol/L${ecg ? ' · Có biến đổi ECG' : ''}</div><div style="margin-top:6px;">${msg}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 15: Calcium Disorder Analyzer
  B.register({
    id: 'elec-ca-analysis',
    stt: '15',
    name: 'Phân tích rối loạn Calci',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'B',
    desc: 'Hiệu chỉnh Calci toàn phần theo Albumin và phân tầng tăng/hạ Calci máu.',
    keywords: 'calci ca2+ albumin tang calci ha calci',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân tích rối loạn Calci</h3>
        <div class="grid">
          <div class="field"><label for="caaVal">Ca²⁺ toàn phần (mmol/L)</label><input id="caaVal" type="number" step="0.01" placeholder="vd: 2.05"><span class="beta-unit-hint">Bình thường: 2,15–2,55 mmol/L</span></div>
          <div class="field"><label for="caaAlb">Albumin máu (g/L)</label><input id="caaAlb" type="number" step="0.1" placeholder="vd: 30"><span class="beta-unit-hint">Chuẩn: 40 g/L</span></div>
          <div class="field"><label for="caaIon">Ca²⁺ ion hóa (mmol/L, tùy chọn)</label><input id="caaIon" type="number" step="0.01" placeholder="vd: 1.15"><span class="beta-unit-hint">Bình thường: 1,12–1,32 mmol/L</span></div>
        </div>
        <div id="caaOut" class="beta-out">Nhập Ca²⁺ toàn phần và Albumin (hoặc Ca²⁺ ion hóa) để phân tích.</div>
        <div class="beta-formula">
          <strong>Công thức:</strong> <code>Ca²⁺hc (mmol/L) = Ca²⁺ đo + 0,02 × (40 − Albumin g/L)</code>.<br/>
          Khi có rối loạn toan-kiềm nặng hoặc bệnh nhân hồi sức, ưu tiên đo trực tiếp <strong>Ca²⁺ ion hóa</strong>.
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const ca = num('caaVal'), alb = num('caaAlb'), ion = num('caaIon');
        const out = document.getElementById('caaOut');
        if (ca == null && ion == null) { out.innerHTML = 'Nhập Ca²⁺ toàn phần hoặc Ca²⁺ ion hóa.'; return; }
        let html = '';
        if (ca != null) {
          const a = alb ?? 40;
          const chc = ca + 0.02 * (40 - a);
          const lbl = chc < 1.9 ? 'Hạ Calci nặng' : chc < 2.15 ? 'Hạ Calci nhẹ–trung bình' : chc <= 2.55 ? 'Calci bình thường' : chc <= 3.0 ? 'Tăng Calci nhẹ–trung bình' : chc <= 3.5 ? 'Tăng Calci trung bình–nặng' : 'Cơn tăng Calci nặng';
          html += `<div class="beta-big">Ca²⁺hc = ${fmt(chc, 2)} mmol/L (${fmt(chc * 4, 1)} mg/dL) · ${lbl}</div>`;
        }
        if (ion != null) {
          const ilbl = ion < 1.0 ? 'Hạ Ca²⁺ ion hóa rõ' : ion < 1.12 ? 'Hạ Ca²⁺ ion hóa nhẹ' : ion <= 1.32 ? 'Ca²⁺ ion hóa bình thường' : 'Tăng Ca²⁺ ion hóa';
          html += `<div style="margin-top:6px;">Ca²⁺ ion hóa: <strong>${fmt(ion, 2)} mmol/L</strong> → ${ilbl}.</div>`;
        }
        out.innerHTML = html;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 16: Phosphate Disorder Analyzer
  B.register({
    id: 'elec-po4-analysis',
    stt: '16',
    name: 'Phân tích rối loạn Phosphat',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'B',
    desc: 'Phân tầng tăng/hạ Phosphat máu và nhắc nguyên nhân thường gặp.',
    keywords: 'phosphat po4 tang phosphat ha phosphat refeeding',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân tích rối loạn Phosphat</h3>
        <div class="grid">
          <div class="field"><label for="po4Val">Phosphat huyết thanh</label><input id="po4Val" type="number" step="0.01" placeholder="vd: 0.65"></div>
          <div class="field"><label for="po4Unit">Đơn vị</label><select id="po4Unit"><option value="mmol">mmol/L</option><option value="mg">mg/dL</option></select></div>
        </div>
        <div id="po4Out" class="beta-out">Nhập giá trị Phosphat để phân tầng.</div>
        <div class="beta-formula">
          <strong>Quy đổi &amp; chuẩn:</strong> <code>1 mmol/L = 3,1 mg/dL</code>. Bình thường: <strong>0,80–1,45 mmol/L</strong> (2,5–4,5 mg/dL).
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const v = num('po4Val');
        const u = document.getElementById('po4Unit').value;
        const out = document.getElementById('po4Out');
        if (v == null) { out.innerHTML = 'Nhập giá trị Phosphat.'; return; }
        const mmol = u === 'mmol' ? v : v / 3.1;
        let lbl = '', note = '';
        if (mmol < 0.32) { lbl = 'Hạ Phosphat nặng (< 0,32 mmol/L)'; note = 'Nguy cơ suy hô hấp, tiêu cơ vân, rối loạn nhịp — cân nhắc bù TM theo phác đồ & theo dõi Ca²⁺/K⁺/Mg²⁺.'; }
        else if (mmol < 0.65) { lbl = 'Hạ Phosphat trung bình'; note = 'Cân nhắc hội chứng nuôi ăn lại (refeeding), DKA hồi phục, nghiện rượu, kiềm hô hấp.'; }
        else if (mmol < 0.80) { lbl = 'Hạ Phosphat nhẹ'; note = 'Thường bù đường uống nếu có triệu chứng hoặc yếu tố nguy cơ.'; }
        else if (mmol <= 1.45) { lbl = 'Phosphat máu bình thường'; note = 'Trong ngưỡng sinh lý.'; }
        else { lbl = 'Tăng Phosphat máu'; note = 'Thường gặp trong suy thận cấp/mạn, tiêu cơ vân, hội chứng ly giải u, suy cận giáp.'; }
        out.innerHTML = `<div class="beta-big">${fmt(mmol, 2)} mmol/L (${fmt(mmol * 3.1, 2)} mg/dL) · ${lbl}</div><div style="margin-top:6px;">${note}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // Combo: Integrated Electrolyte Analyzer (Ý tưởng mở rộng nhóm A)
  B.register({
    id: 'elec-combo',
    stt: 'A+',
    name: 'Phân tích điện giải tổng hợp',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'B',
    desc: 'Nhập một lần Na⁺, K⁺, Cl⁻, HCO₃⁻, Glucose, Urea, Creatinin, Albumin, Ca²⁺ — tự tính mọi chỉ số đủ dữ liệu.',
    keywords: 'tong hop dien giai na cl hco3 glucose urea albumin calci osm ag delta',
    render: () => `
      <div class="beta-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <h3 style="margin:0;">Phân tích điện giải tổng hợp (1 lần nhập)</h3>
          <button type="button" class="beta-mini-btn" id="ecSyncBtn">↻ Lấy từ hồ sơ bệnh nhân</button>
        </div>
        <div class="grid">
          <div class="field"><label for="ecNa">Na⁺ (mmol/L)</label><input id="ecNa" type="number" step="0.1"></div>
          <div class="field"><label for="ecK">K⁺ (mmol/L)</label><input id="ecK" type="number" step="0.05"></div>
          <div class="field"><label for="ecCl">Cl⁻ (mmol/L)</label><input id="ecCl" type="number" step="0.1"></div>
          <div class="field"><label for="ecHco">HCO₃⁻ (mmol/L)</label><input id="ecHco" type="number" step="0.1"></div>
          <div class="field"><label for="ecGlu">Glucose (mmol/L)</label><input id="ecGlu" type="number" step="0.1"></div>
          <div class="field"><label for="ecUrea">Urea (mmol/L)</label><input id="ecUrea" type="number" step="0.1"></div>
          <div class="field"><label for="ecScr">Creatinin (μmol/L)</label><input id="ecScr" type="number" step="1"></div>
          <div class="field"><label for="ecAlb">Albumin (g/L)</label><input id="ecAlb" type="number" step="0.1"></div>
          <div class="field"><label for="ecCa">Ca²⁺ toàn phần (mmol/L)</label><input id="ecCa" type="number" step="0.01"></div>
        </div>
        <div id="ecOut" class="beta-out">Nhập bất kỳ các xét nghiệm bạn có — hệ thống sẽ tự tính các chỉ số tương ứng.</div>
        <div class="beta-formula">
          <strong>Chỉ số tự động:</strong> Na⁺ hiệu chỉnh (Katz &amp; Hillier), Anion Gap, AG hiệu chỉnh Albumin, Delta Ratio, Áp lực thẩm thấu máu ước tính, Calci hiệu chỉnh, BUN/Creatinin (từ Urea &amp; Scr).
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const na = num('ecNa'), k = num('ecK'), cl = num('ecCl'), hco = num('ecHco');
        const glu = num('ecGlu'), urea = num('ecUrea'), scr = num('ecScr'), alb = num('ecAlb'), ca = num('ecCa');
        const rows = [];
        if (na != null && glu != null) {
          const gMg = glu * 18.02;
          if (gMg > 100) {
            rows.push(`<strong>Na⁺ hiệu chỉnh:</strong> Katz ${fmt(na + 1.6 * (gMg - 100) / 100)} · Hillier ${fmt(na + 2.4 * (gMg - 100) / 100)} mmol/L`);
          } else {
            rows.push(`<strong>Na⁺ hiệu chỉnh:</strong> ${fmt(na)} mmol/L (Glucose ≤ 5,5 mmol/L)`);
          }
        }
        if (na != null && cl != null && hco != null) {
          const ag = na - (cl + hco);
          const agc = alb != null ? ag + 2.5 * (4 - alb / 10) : ag;
          rows.push(`<strong>Anion Gap:</strong> ${fmt(ag)} mEq/L${alb != null ? ` · AGhc ${fmt(agc)} mEq/L` : ''}`);
          if (agc > 12 && hco < 24) rows.push(`<strong>Delta Ratio:</strong> ${fmt((agc - 12) / (24 - hco), 2)}`);
        }
        if (na != null && glu != null && urea != null) {
          const osm = 2 * na + glu + urea;
          rows.push(`<strong>Osm ước tính:</strong> ${fmt(osm)} mOsm/kg (${osm < 275 ? 'giảm' : osm > 295 ? 'tăng' : 'bình thường'})`);
        }
        if (ca != null && alb != null) {
          rows.push(`<strong>Ca²⁺ hiệu chỉnh:</strong> ${fmt(ca + 0.02 * (40 - alb), 2)} mmol/L`);
        }
        if (urea != null && scr != null && scr > 0) {
          const bunMg = urea * 2.801;
          const scrMg = scr / 88.4;
          rows.push(`<strong>Tỷ số BUN/Creatinin:</strong> ${fmt(bunMg / scrMg, 1)} (${bunMg / scrMg > 20 ? 'gợi ý trước thận / tăng dị hóa' : 'cân bằng'})`);
        }
        if (k != null) {
          rows.push(`<strong>K⁺:</strong> ${fmt(k, 2)} mmol/L (${k < 3.5 ? 'hạ K⁺' : k > 5.0 ? 'tăng K⁺' : 'bình thường'})`);
        }
        const out = document.getElementById('ecOut');
        out.innerHTML = rows.length ? rows.map((r) => `• ${r}`).join('<br/>') : 'Chưa đủ cặp xét nghiệm để tính toán — hãy nhập thêm ít nhất 2 chỉ số liên quan.';
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
      root.querySelector('#ecSyncBtn')?.addEventListener('click', () => {
        const p = B.readPatient();
        if (p.na != null) document.getElementById('ecNa').value = p.na;
        if (p.hco != null) document.getElementById('ecHco').value = p.hco;
        if (p.scr != null) document.getElementById('ecScr').value = p.scrUnit === 'umol' ? p.scr : Math.round(p.scr * 88.4);
        calc();
      });
    },
  });
})();
