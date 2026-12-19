/* iASupportDrDTT Beta Module: Bản độc lập trong Beta cho các công cụ cốt lõi (STT 1, 2, 3, 17, 71-72, 73-74)
 * Hoạt động hoàn toàn độc lập trong Beta để xem, đánh giá & học hỏi — không động chạm mã Alpha.
 */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 1: Hyponatremia correction (Adrogué–Madias)
  B.register({
    id: 'beta-full-hypona',
    stt: '1',
    name: 'Tính tốc độ truyền trong hạ Na⁺ (Adrogué–Madias)',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'A',
    desc: 'Ước tính mức thay đổi Na⁺ khi truyền 1 lít dịch, tốc độ truyền và giới hạn an toàn trong hạ Natri máu.',
    keywords: 'ha na natri hyponatremia adrogue madias 3% nacl',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính tốc độ truyền trong hạ Na⁺ (Adrogué–Madias)</h3>
        <div class="grid">
          <div class="field"><label for="hnNa">Na⁺ hiện tại (mmol/L)</label><input id="hnNa" type="number" step="0.1" placeholder="vd: 120"></div>
          <div class="field"><label for="hnW">Cân nặng (kg)</label><input id="hnW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="hnFactor">Nhóm bệnh nhân (hệ số nước TBW)</label><select id="hnFactor">
            <option value="0.6">Nam trưởng thành (0,6)</option>
            <option value="0.5">Nữ trưởng thành / Nam lớn tuổi (0,5)</option>
            <option value="0.45">Nữ lớn tuổi (0,45)</option>
            <option value="0.6">Trẻ em (0,6)</option>
          </select></div>
          <div class="field"><label for="hnFluid">Dịch truyền chọn</label><select id="hnFluid">
            <option value="513">NaCl 3% (513 mmol Na⁺/L)</option>
            <option value="154">NaCl 0,9% (154 mmol Na⁺/L)</option>
            <option value="130">Ringer Lactat (130 mmol Na⁺/L)</option>
          </select></div>
          <div class="field"><label for="hnGoal">Mức tăng Na⁺ mục tiêu trong 24h (mmol/L)</label><input id="hnGoal" type="number" step="0.5" value="6"><span class="beta-unit-hint">Khuyến cáo an toàn: ≤ 6–8 mmol/L / 24h</span></div>
        </div>
        <div id="hnOut" class="beta-out">Nhập Na⁺ hiện tại và cân nặng để tính tốc độ truyền.</div>
        <div class="beta-formula">
          <strong>Công thức Adrogué–Madias:</strong><br/>
          • <code>TBW = Cân nặng × hệ số</code> (L).<br/>
          • <code>ΔNa⁺ khi truyền 1 L dịch = (Na⁺ dịch − Na⁺ máu) / (TBW + 1)</code> (mmol/L).<br/>
          • <em>Lưu ý an toàn:</em> Không tăng vượt 8 mmol/L/24h (nguy cơ cao hội chứng hủy myelin thẩm thấu ở người nghiện rượu, suy dinh dưỡng, hạ K⁺, bệnh gan). Luôn kiểm tra lại Na⁺ mỗi 2–4 giờ.
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const na = num('hnNa'), w = num('hnW'), f = num('hnFactor'), fluid = num('hnFluid'), goal = num('hnGoal') ?? 6;
        const out = document.getElementById('hnOut');
        if (na == null || w == null || w <= 0) { out.innerHTML = 'Nhập Na⁺ hiện tại và cân nặng (>0).'; return; }
        const tbw = w * f;
        const dPerL = (fluid - na) / (tbw + 1);
        if (dPerL <= 0) { out.innerHTML = `Dịch chọn (${fmt(fluid,0)} mmol/L) không làm tăng Na⁺ máu (${fmt(na,1)} mmol/L).`; return; }
        const vol24 = (goal / dPerL) * 1000;
        const rateH = vol24 / 24;
        const warn = goal > 8 ? '<div style="margin-top:6px;color:#fda4af;">⚠️ Mục tiêu > 8 mmol/L/24h — vượt khuyến cáo an toàn thông thường!</div>' : '';
        out.innerHTML = `<div class="beta-big">Tốc độ gợi ý: ${fmt(rateH, 1)} mL/giờ (${fmt(vol24, 0)} mL / 24 giờ)</div>
          <div style="margin-top:6px;">• TBW ước tính: <strong>${fmt(tbw, 1)} L</strong>.<br/>• Mỗi 1 L dịch chọn làm tăng Na⁺ ≈ <strong>+${fmt(dPerL, 2)} mmol/L</strong>.</div>${warn}`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 2: Hypernatremia correction (Free water deficit + Adrogué–Madias)
  B.register({
    id: 'beta-full-hyperna',
    stt: '2',
    name: 'Tính tốc độ truyền trong tăng Na⁺',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'A',
    desc: 'Tính thiếu hụt nước tự do và tốc độ truyền dịch hạ trương lực an toàn trong tăng Natri máu.',
    keywords: 'tang na natri hypernatremia thieu nuoc tu do',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính tốc độ truyền trong tăng Na⁺</h3>
        <div class="grid">
          <div class="field"><label for="hpNa">Na⁺ hiện tại (mmol/L)</label><input id="hpNa" type="number" step="0.1" placeholder="vd: 158"></div>
          <div class="field"><label for="hpW">Cân nặng (kg)</label><input id="hpW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="hpFactor">Hệ số nước TBW</label><select id="hpFactor">
            <option value="0.6">Nam trưởng thành (0,6)</option>
            <option value="0.5">Nữ trưởng thành / Nam lớn tuổi (0,5)</option>
            <option value="0.45">Nữ lớn tuổi (0,45)</option>
          </select></div>
          <div class="field"><label for="hpFluid">Dịch truyền chọn</label><select id="hpFluid">
            <option value="0">Glucose 5% / Nước tự do (0 mmol Na⁺/L)</option>
            <option value="77">NaCl 0,45% (77 mmol Na⁺/L)</option>
            <option value="130">Ringer Lactat (130 mmol Na⁺/L)</option>
            <option value="154">NaCl 0,9% (154 mmol Na⁺/L)</option>
          </select></div>
          <div class="field"><label for="hpDrop">Mức giảm Na⁺ mục tiêu trong 24h (mmol/L)</label><input id="hpDrop" type="number" step="0.5" value="8"><span class="beta-unit-hint">Tăng Na⁺ mạn: ≤ 8–10 mmol/L/24h</span></div>
        </div>
        <div id="hpOut" class="beta-out">Nhập Na⁺ hiện tại và cân nặng để tính thiếu nước tự do và tốc độ truyền.</div>
        <div class="beta-formula">
          <strong>Công thức:</strong><br/>
          • <code>Thiếu nước tự do (L) = TBW × [(Na⁺ hiện tại / 140) − 1]</code>.<br/>
          • <code>ΔNa⁺ / 1 L dịch = (Na⁺ dịch − Na⁺ máu) / (TBW + 1)</code> (giá trị âm = làm giảm Na⁺).<br/>
          • <em>Lưu ý:</em> Không hạ quá nhanh trong tăng Na⁺ mạn (nguy cơ phù não). Chưa tính lượng nước mất không nhận biết (~500–800 mL/ngày).
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const na = num('hpNa'), w = num('hpW'), f = num('hpFactor'), fluid = num('hpFluid'), drop = num('hpDrop') ?? 8;
        const out = document.getElementById('hpOut');
        if (na == null || w == null || w <= 0) { out.innerHTML = 'Nhập Na⁺ hiện tại và cân nặng (>0).'; return; }
        const tbw = w * f;
        const fwd = Math.max(0, tbw * (na / 140 - 1));
        const dPerL = (fluid - na) / (tbw + 1);
        if (dPerL >= 0) { out.innerHTML = `Dịch chọn (${fmt(fluid,0)} mmol/L) không làm giảm Na⁺ máu.`; return; }
        const vol24 = (drop / Math.abs(dPerL)) * 1000;
        out.innerHTML = `<div class="beta-big">Thiếu nước tự do: ${fmt(fwd, 2)} L · Tốc độ gợi ý: ${fmt(vol24 / 24, 1)} mL/giờ</div>
          <div style="margin-top:6px;">• Tổng dịch 24h để hạ ${fmt(drop,1)} mmol/L: <strong>${fmt(vol24, 0)} mL</strong> (1 L dịch đổi Na⁺ ${fmt(dPerL, 2)} mmol/L).</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 3: NaHCO3 Deficit
  B.register({
    id: 'beta-full-nahco3',
    stt: '3',
    name: 'Tính bù NaHCO₃ (toan chuyển hóa nặng)',
    cat: 'electrolytes',
    catLabel: 'Điện giải – Kiềm toan',
    group: 'A',
    desc: 'Ước tính lượng bicarbonate thiếu hụt và quy đổi sang số mL dung dịch NaHCO₃ 8,4% hoặc 4,2%.',
    keywords: 'nahco3 bicarbonate toan chuyen hoa bu kiem',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tính bù NaHCO₃</h3>
        <div class="grid">
          <div class="field"><label for="nbW">Cân nặng (kg)</label><input id="nbW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="nbCur">HCO₃⁻ hiện tại (mmol/L)</label><input id="nbCur" type="number" step="0.1" placeholder="vd: 9"></div>
          <div class="field"><label for="nbTgt">HCO₃⁻ mục tiêu (mmol/L)</label><input id="nbTgt" type="number" step="0.5" value="15"><span class="beta-unit-hint">Thường nhắm 12–15 mmol/L ban đầu</span></div>
          <div class="field"><label for="nbVd">Hệ số phân bố HCO₃⁻</label><select id="nbVd"><option value="0.5">0,5 (toan chuyển hóa thường gặp)</option><option value="0.4">0,4 (ước tính thận trọng)</option></select></div>
        </div>
        <div id="nbOut" class="beta-out">Nhập cân nặng và HCO₃⁻ hiện tại để tính lượng cần bù.</div>
        <div class="beta-formula">
          <strong>Công thức:</strong> <code>Thiếu HCO₃⁻ (mmol) = Cân nặng × hệ số × (HCO₃⁻ mục tiêu − HCO₃⁻ hiện tại)</code>.<br/>
          Quy đổi: <code>NaHCO₃ 8,4% = 1 mmol/mL</code> · <code>NaHCO₃ 4,2% = 0,5 mmol/mL</code>. Thường truyền 1/2 lượng tính toán trước rồi làm lại khí máu.
        </div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const w = num('nbW'), cur = num('nbCur'), tgt = num('nbTgt') ?? 15, vd = num('nbVd') ?? 0.5;
        const out = document.getElementById('nbOut');
        if (w == null || cur == null || w <= 0) { out.innerHTML = 'Nhập cân nặng (>0) và HCO₃⁻ hiện tại.'; return; }
        const diff = tgt - cur;
        if (diff <= 0) { out.innerHTML = 'HCO₃⁻ hiện tại đã đạt hoặc cao hơn mục tiêu.'; return; }
        const def = w * vd * diff;
        out.innerHTML = `<div class="beta-big">Cần bù ước tính: ${fmt(def, 0)} mmol HCO₃⁻</div>
          <div style="margin-top:6px;">• Tương đương <strong>${fmt(def, 0)} mL NaHCO₃ 8,4%</strong> (hoặc <strong>${fmt(def * 2, 0)} mL NaHCO₃ 4,2%</strong>).<br/>
          • Nửa liều ban đầu để đánh giá lại ABG: <strong>${fmt(def / 2, 0)} mmol</strong>. Theo dõi K⁺ và Ca²⁺ ion hóa khi truyền.</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 17: Cockcroft-Gault CrCl
  B.register({
    id: 'beta-full-crcl',
    stt: '17',
    name: 'Tính CrCl Cockcroft–Gault',
    cat: 'nephrology',
    catLabel: 'Thận – Tiết niệu',
    group: 'A',
    desc: 'Ước tính độ thanh thải Creatinin (mL/phút) phục vụ chỉnh liều thuốc theo thận.',
    keywords: 'cockcroft gault crcl thanh thai creatinin chinh lieu thuoc',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Độ thanh thải Creatinin (Cockcroft–Gault)</h3>
        <div class="grid">
          <div class="field"><label for="cgAge">Tuổi (năm)</label><input id="cgAge" type="number" step="1" placeholder="vd: 65"></div>
          <div class="field"><label for="cgSex">Giới tính</label><select id="cgSex"><option value="male">Nam</option><option value="female">Nữ (× 0,85)</option></select></div>
          <div class="field"><label for="cgW">Cân nặng (kg)</label><input id="cgW" type="number" step="0.1" placeholder="vd: 60"></div>
          <div class="field"><label for="cgScr">Creatinin huyết thanh</label><input id="cgScr" type="number" step="0.01" placeholder="vd: 110"></div>
          <div class="field"><label for="cgU">Đơn vị Creatinin</label><select id="cgU"><option value="umol">μmol/L</option><option value="mg">mg/dL</option></select></div>
        </div>
        <div id="cgOut" class="beta-out">Nhập tuổi, giới, cân nặng và Creatinin để tính CrCl.</div>
        <div class="beta-formula"><strong>Công thức:</strong> <code>CrCl = [(140 − Tuổi) × Cân nặng kg] / [72 × Scr mg/dL] × (0,85 nếu nữ)</code>. Nếu bệnh nhân béo phì, cân nhắc dùng cân nặng lý tưởng hoặc cân nặng hiệu chỉnh.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const age = num('cgAge'), w = num('cgW'), scr = num('cgScr');
        const sex = document.getElementById('cgSex').value;
        const u = document.getElementById('cgU').value;
        const out = document.getElementById('cgOut');
        if (!age || !w || !scr) { out.innerHTML = 'Nhập đủ tuổi, cân nặng và Creatinin.'; return; }
        const scrMg = u === 'mg' ? scr : scr / 88.4;
        let crcl = ((140 - age) * w) / (72 * scrMg);
        if (sex === 'female') crcl *= 0.85;
        const note = crcl >= 90 ? 'Bình thường' : crcl >= 60 ? 'Giảm nhẹ' : crcl >= 30 ? 'Giảm trung bình (cần kiểm tra chỉnh liều nhiều thuốc)' : crcl >= 15 ? 'Giảm nặng' : 'Suy thận giai đoạn cuối';
        out.innerHTML = `<div class="beta-big">CrCl = ${fmt(crcl, 1)} mL/phút</div><div style="margin-top:6px;">Phân mức tham khảo: <strong>${note}</strong>.</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 71-72: Syringe Pump & Infusion Rate
  B.register({
    id: 'beta-full-infusion',
    stt: '71–72',
    name: 'Tính tốc độ truyền thuốc / Bơm tiêm điện',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Quy đổi tốc độ bơm tiêm điện (mL/giờ) sang liều thuốc (mg/giờ, mcg/kg/phút) và ngược lại.',
    keywords: 'bom tiem dien toc do truyen thuoc mg/h mcg/kg/min ml/h',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tốc độ truyền thuốc / Bơm tiêm điện</h3>
        <div class="grid">
          <div class="field"><label for="ifMg">Tổng thuốc pha (mg)</label><input id="ifMg" type="number" step="0.1" placeholder="vd: 50"></div>
          <div class="field"><label for="ifVol">Tổng thể tích pha (mL)</label><input id="ifVol" type="number" step="0.1" value="50"></div>
          <div class="field"><label for="ifRate">Tốc độ bơm (mL/giờ)</label><input id="ifRate" type="number" step="0.1" placeholder="vd: 5"></div>
          <div class="field"><label for="ifW">Cân nặng (kg, tùy chọn)</label><input id="ifW" type="number" step="0.1" placeholder="vd: 60"></div>
        </div>
        <div id="ifOut" class="beta-out">Nhập lượng thuốc, thể tích pha và tốc độ mL/giờ.</div>
        <div class="beta-formula"><code>mg/giờ = (mg / mL) × (mL/giờ)</code> · <code>mcg/kg/phút = (mg/giờ × 1000) / (cân nặng × 60)</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const mg = num('ifMg'), v = num('ifVol'), r = num('ifRate'), w = num('ifW');
        const out = document.getElementById('ifOut');
        if (!mg || !v || r == null) { out.innerHTML = 'Nhập đủ tổng mg, thể tích và tốc độ.'; return; }
        const conc = mg / v, mgH = conc * r;
        const mcgKgMin = w && w > 0 ? (mgH * 1000) / (w * 60) : null;
        out.innerHTML = `<div class="beta-big">${fmt(mgH, 2)} mg/giờ${mcgKgMin != null ? ` · ${fmt(mcgKgMin, 3)} mcg/kg/phút` : ''}</div><div style="margin-top:6px;">Nồng độ dung dịch: <strong>${fmt(conc, 3)} mg/mL</strong> (${fmt(conc * 1000, 1)} mcg/mL).</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 73-74: mL/h <-> drops/min & Duration
  B.register({
    id: 'beta-full-ivrate',
    stt: '73–74',
    name: 'Đổi mL/giờ ↔ giọt/phút & thời gian truyền',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'A',
    desc: 'Quy đổi tốc độ truyền dịch theo dây 15 / 20 / 60 giọt/mL và ước tính giờ truyền xong.',
    keywords: 'giot phut ml gio thoi gian truyen day truyen',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Đổi mL/giờ ↔ giọt/phút &amp; thời gian truyền</h3>
        <div class="grid">
          <div class="field"><label for="irVol">Thể tích chai dịch (mL)</label><input id="irVol" type="number" step="10" value="500"></div>
          <div class="field"><label for="irMlh">Tốc độ (mL/giờ)</label><input id="irMlh" type="number" step="1" placeholder="vd: 100"></div>
          <div class="field"><label for="irDrop">Hệ số dây truyền</label><select id="irDrop"><option value="20">20 giọt/mL (dây thường)</option><option value="15">15 giọt/mL (dây máu)</option><option value="60">60 giọt/mL (vi giọt)</option></select></div>
        </div>
        <div id="irOut" class="beta-out">Nhập thể tích chai và tốc độ mL/giờ.</div>
        <div class="beta-formula"><code>Giọt/phút = (mL/giờ × hệ số dây) / 60</code> · <code>Thời gian = Thể tích / (mL/giờ)</code>.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const v = num('irVol'), mlh = num('irMlh'), d = num('irDrop') ?? 20;
        const out = document.getElementById('irOut');
        if (!mlh || mlh <= 0) { out.innerHTML = 'Nhập tốc độ mL/giờ > 0.'; return; }
        const gtt = (mlh * d) / 60;
        const hrs = v && v > 0 ? v / mlh : null;
        const hInt = hrs != null ? Math.floor(hrs) : 0;
        const mInt = hrs != null ? Math.round((hrs - hInt) * 60) : 0;
        out.innerHTML = `<div class="beta-big">${fmt(gtt, 1)} giọt/phút (dây ${d})</div>${hrs != null ? `<div style="margin-top:6px;">Thời gian truyền hết ${fmt(v,0)} mL: <strong>${hInt} giờ ${mInt} phút</strong>.</div>` : ''}`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });
})();
