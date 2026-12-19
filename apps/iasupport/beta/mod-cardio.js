/* iASupportDrDTT Beta Module: Tim mạch (STT 31–46) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 31-33: MAP, Shock Index, Pulse Pressure
  B.register({
    id: 'cardio-hemo-basic',
    stt: '31–33',
    name: 'MAP, Shock Index & Pulse Pressure',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'A',
    desc: 'Tính nhanh huyết áp trung bình (MAP), chỉ số sốc (SI) và hiệu số huyết áp (PP).',
    keywords: 'map shock index pulse pressure huyet ap trung binh chi so soc',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">MAP, Shock Index &amp; Pulse Pressure</h3>
        <div class="grid">
          <div class="field"><label for="chSbp">Huyết áp tâm thu SBP (mmHg)</label><input id="chSbp" type="number" step="1" placeholder="vd: 110"></div>
          <div class="field"><label for="chDbp">Huyết áp tâm trương DBP (mmHg)</label><input id="chDbp" type="number" step="1" placeholder="vd: 70"></div>
          <div class="field"><label for="chHr">Nhịp tim HR (lần/phút, tùy chọn)</label><input id="chHr" type="number" step="1" placeholder="vd: 95"></div>
        </div>
        <div id="chOut" class="beta-out">Nhập SBP và DBP (thêm HR để tính Shock Index).</div>
        <div class="beta-formula"><code>MAP = DBP + (SBP − DBP) / 3</code> · <code>PP = SBP − DBP</code> · <code>SI = HR / SBP</code> (SI &gt; 0,9 gợi ý sốc tiềm ẩn).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = num('chSbp'), d = num('chDbp'), hr = num('chHr');
        const out = document.getElementById('chOut');
        if (s == null || d == null || s <= 0) { out.innerHTML = 'Nhập SBP và DBP (>0).'; return; }
        const map = d + (s - d) / 3;
        const pp = s - d;
        const si = hr != null ? hr / s : null;
        out.innerHTML = `<div class="beta-big">MAP = ${fmt(map, 1)} mmHg · PP = ${fmt(pp, 0)} mmHg${si != null ? ` · SI = ${fmt(si, 2)}` : ''}</div>
          <div style="margin-top:6px;">• MAP ${map < 65 ? '<strong>thấp (&lt; 65 mmHg)</strong> — nguy cơ giảm tưới máu cơ quan' : 'đạt ngưỡng tưới máu cơ bản (≥ 65 mmHg)'}.${si != null ? `<br/>• Shock Index: ${si > 0.9 ? '<strong>tăng (&gt; 0,9)</strong> — theo dõi nguy cơ sốc/mất máu' : 'bình thường (0,5–0,7–0,9)'}.` : ''}</div>`;
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 34-36: QTc Bazett, Fridericia & ECG analyzer
  B.register({
    id: 'cardio-ecg',
    stt: '34–36',
    name: 'QTc (Bazett/Fridericia) & phân tích ECG',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'B',
    desc: 'Hiệu chỉnh QT theo nhịp tim (Bazett & Fridericia) và kiểm tra giới hạn PR, QRS.',
    keywords: 'ecg qtc bazett fridericia pr qrs qt dien tam do',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">QTc (Bazett / Fridericia) &amp; thông số ECG</h3>
        <div class="grid">
          <div class="field"><label for="ecgHr">Nhịp tim HR (lần/phút)</label><input id="ecgHr" type="number" step="1" placeholder="vd: 78"></div>
          <div class="field"><label for="ecgQt">Khoảng QT đo được (ms)</label><input id="ecgQt" type="number" step="1" placeholder="vd: 410"></div>
          <div class="field"><label for="ecgPr">PR (ms, tùy chọn)</label><input id="ecgPr" type="number" step="1" placeholder="120–200"></div>
          <div class="field"><label for="ecgQrs">QRS (ms, tùy chọn)</label><input id="ecgQrs" type="number" step="1" placeholder="< 120"></div>
          <div class="field"><label for="ecgSex">Giới tính</label><select id="ecgSex"><option value="male">Nam (ngưỡng ≤ 450 ms)</option><option value="female">Nữ (ngưỡng ≤ 460 ms)</option></select></div>
        </div>
        <div id="ecgOut" class="beta-out">Nhập nhịp tim HR và QT để tính QTc.</div>
        <div class="beta-formula"><code>RR (s) = 60 / HR</code> · <code>QTc Bazett = QT / √RR</code> · <code>QTc Fridericia = QT / RR^(1/3)</code>. QTc &gt; 500 ms tăng nguy cơ xoắn đỉnh.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const hr = num('ecgHr'), qt = num('ecgQt'), pr = num('ecgPr'), qrs = num('ecgQrs');
        const sex = document.getElementById('ecgSex').value;
        const out = document.getElementById('ecgOut');
        if (!hr || !qt) { out.innerHTML = 'Nhập HR và QT (>0).'; return; }
        const rr = 60 / hr;
        const baz = qt / Math.sqrt(rr);
        const fri = qt / Math.cbrt(rr);
        const lim = sex === 'male' ? 450 : 460;
        const notes = [];
        notes.push(`QTc Bazett: <strong>${fmt(baz, 0)} ms</strong> (${baz > 500 ? '⚠️ kéo dài nặng &gt; 500 ms' : baz > lim ? 'kéo dài' : 'bình thường'}).`);
        notes.push(`QTc Fridericia (ưu tiên khi nhịp nhanh/chậm): <strong>${fmt(fri, 0)} ms</strong>.`);
        if (pr != null) notes.push(`PR ${fmt(pr,0)} ms: ${pr < 120 ? 'ngắn (< 120)' : pr > 200 ? 'dài (gợi ý block AV độ I)' : 'bình thường'}.`);
        if (qrs != null) notes.push(`QRS ${fmt(qrs,0)} ms: ${qrs >= 120 ? 'rộng (≥ 120 ms)' : 'hẹp bình thường'}.`);
        out.innerHTML = `<div class="beta-big">QTc Bazett ${fmt(baz, 0)} ms · Fridericia ${fmt(fri, 0)} ms</div><div style="margin-top:6px;">${notes.join('<br/>')}</div>`;
      };
      root.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', calc));
    },
  });

  // STT 37: CHA2DS2-VASc
  B.register({
    id: 'cardio-cha2ds2',
    stt: '37',
    name: 'CHA₂DS₂-VASc (rung nhĩ)',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'B',
    desc: 'Đánh giá nguy cơ đột quỵ ở bệnh nhân rung nhĩ không do bệnh van tim.',
    keywords: 'cha2ds2 vasc rung nhi dot quy khang dong',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm CHA₂DS₂-VASc</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="cv-chk" value="1"> Suy tim sung huyết / giảm EF (+1)</label>
          <label><input type="checkbox" class="cv-chk" value="1"> Tăng huyết áp (+1)</label>
          <label><input type="checkbox" class="cv-chk" value="2"> Tuổi ≥ 75 (+2)</label>
          <label><input type="checkbox" class="cv-chk" value="1"> Đái tháo đường (+1)</label>
          <label><input type="checkbox" class="cv-chk" value="2"> Tiền sử đột quỵ / TIA / thuyên tắc (+2)</label>
          <label><input type="checkbox" class="cv-chk" value="1"> Bệnh mạch máu (NMCT cũ, PAD, mảng xơ vữa ĐMC) (+1)</label>
          <label><input type="checkbox" class="cv-chk" value="1"> Tuổi 65–74 (+1)</label>
          <label><input type="checkbox" class="cv-chk" value="1"> Giới nữ (+1)</label>
        </div>
        <div id="cvOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Khuyến cáo tham khảo (ESC/AHA): Nam ≥ 2 hoặc Nữ ≥ 3 → chỉ định kháng đông; Nam 1 / Nữ 2 → cân nhắc kháng đông; 0 (nam) hoặc 1 (nữ chỉ vì giới) → nguy cơ thấp.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.cv-chk:checked').forEach((c) => { s += Number(c.value); });
        const risk = s === 0 ? 'Thấp' : s === 1 ? 'Thấp–trung bình (cân nhắc nếu nam)' : 'Cao (thường chỉ định kháng đông nếu không chống chỉ định)';
        document.getElementById('cvOut').innerHTML = `<div class="beta-big">CHA₂DS₂-VASc = ${s} điểm</div><div style="margin-top:6px;">Phân tầng: <strong>${risk}</strong>.</div>`;
      };
      root.querySelectorAll('.cv-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 38: HAS-BLED
  B.register({
    id: 'cardio-hasbled',
    stt: '38',
    name: 'HAS-BLED (nguy cơ chảy máu)',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'B',
    desc: 'Ước tính nguy cơ xuất huyết nặng ở bệnh nhân dùng kháng đông.',
    keywords: 'has bled chay mau khang dong rung nhi',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm HAS-BLED</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="hb-chk" value="1"> Tăng huyết áp chưa kiểm soát (SBP &gt; 160 mmHg) (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> Bất thường chức năng thận (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> Bất thường chức năng gan (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> Tiền sử đột quỵ (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> Tiền sử chảy máu / cơ địa chảy máu (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> INR dao động (TTR &lt; 60%) (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> Tuổi &gt; 65 (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> Dùng thuốc tăng nguy cơ chảy máu (NSAID/kháng tiểu cầu) (+1)</label>
          <label><input type="checkbox" class="hb-chk" value="1"> Uống rượu nhiều (+1)</label>
        </div>
        <div id="hbOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Điểm ≥ 3: nguy cơ chảy máu cao — cần xử trí các yếu tố nguy cơ có thể đảo ngược &amp; theo dõi sát (không tự động chống chỉ định kháng đông).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.hb-chk:checked').forEach((c) => { s += Number(c.value); });
        document.getElementById('hbOut').innerHTML = `<div class="beta-big">HAS-BLED = ${s} điểm</div><div style="margin-top:6px;">${s >= 3 ? '<strong>Nguy cơ chảy máu cao (≥ 3)</strong> — rà soát &amp; chỉnh yếu tố có thể sửa đổi.' : 'Nguy cơ chảy máu thấp–trung bình.'}</div>`;
      };
      root.querySelectorAll('.hb-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 39: HEART Score
  B.register({
    id: 'cardio-heart',
    stt: '39',
    name: 'HEART Score (đau ngực cấp cứu)',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'B',
    desc: 'Phân tầng nguy cơ biến cố tim mạch chính (MACE 6 tuần) ở bệnh nhân đau ngực.',
    keywords: 'heart score dau nguc cap cuu mace troponin',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">HEART Score</h3>
        <div class="grid">
          <div class="field"><label for="htH">Bệnh sử (History)</label><select id="htH"><option value="0">Ít nghi ngờ (0)</option><option value="1">Nghi ngờ vừa (1)</option><option value="2">Nghi ngờ cao (2)</option></select></div>
          <div class="field"><label for="htE">ECG</label><select id="htE"><option value="0">Bình thường (0)</option><option value="1">Rối loạn tái cực không đặc hiệu (1)</option><option value="2">ST chênh rõ (2)</option></select></div>
          <div class="field"><label for="htA">Tuổi</label><select id="htA"><option value="0">&lt; 45 (0)</option><option value="1">45–64 (1)</option><option value="2">≥ 65 (2)</option></select></div>
          <div class="field"><label for="htR">Yếu tố nguy cơ</label><select id="htR"><option value="0">Không có (0)</option><option value="1">1–2 yếu tố (1)</option><option value="2">≥ 3 hoặc tiền sử bệnh mạch (2)</option></select></div>
          <div class="field"><label for="htT">Troponin ban đầu</label><select id="htT"><option value="0">≤ giới hạn bình thường (0)</option><option value="1">1–3× giới hạn (1)</option><option value="2">&gt; 3× giới hạn (2)</option></select></div>
        </div>
        <div id="htOut" class="beta-out"></div>
        <div class="beta-formula">0–3: nguy cơ thấp (~1,7%) · 4–6: trung bình (~12–17%) · 7–10: cao (~50–65%).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['htH','htE','htA','htR','htT'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        const r = s <= 3 ? 'Nguy cơ thấp (0–3)' : s <= 6 ? 'Nguy cơ trung bình (4–6) — theo dõi & lặp Troponin' : 'Nguy cơ cao (7–10) — xử trí xâm lấn/nhập hồi sức tim mạch';
        document.getElementById('htOut').innerHTML = `<div class="beta-big">HEART = ${s} / 10 điểm</div><div style="margin-top:6px;">${r}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 40: TIMI Score (UA/NSTEMI)
  B.register({
    id: 'cardio-timi',
    stt: '40',
    name: 'TIMI Score (UA / NSTEMI)',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'B',
    desc: 'Phân tầng nguy cơ tử vong/NMCT/tái tưới máu khẩn trong 14 ngày.',
    keywords: 'timi score ua nstemi hoi chung vanh cap',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">TIMI Score (UA / NSTEMI)</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="tm-chk" value="1"> Tuổi ≥ 65 (+1)</label>
          <label><input type="checkbox" class="tm-chk" value="1"> ≥ 3 yếu tố nguy cơ mạch vành (+1)</label>
          <label><input type="checkbox" class="tm-chk" value="1"> Đã biết hẹp mạch vành ≥ 50% (+1)</label>
          <label><input type="checkbox" class="tm-chk" value="1"> Dùng Aspirin trong 7 ngày qua (+1)</label>
          <label><input type="checkbox" class="tm-chk" value="1"> ≥ 2 cơn đau ngực trong 24 giờ qua (+1)</label>
          <label><input type="checkbox" class="tm-chk" value="1"> ST chênh lệch ≥ 0,5 mm (+1)</label>
          <label><input type="checkbox" class="tm-chk" value="1"> Tăng men tim (Troponin/CK-MB) (+1)</label>
        </div>
        <div id="tmOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">0–2: nguy cơ thấp · 3–4: trung bình · 5–7: cao.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.tm-chk:checked').forEach((c) => { s += Number(c.value); });
        const r = s <= 2 ? 'Thấp' : s <= 4 ? 'Trung bình' : 'Cao';
        document.getElementById('tmOut').innerHTML = `<div class="beta-big">TIMI = ${s} / 7 · Nguy cơ ${r}</div>`;
      };
      root.querySelectorAll('.tm-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 41: GRACE (quick reference estimate) & STT 42: RCRI
  B.register({
    id: 'cardio-rcri',
    stt: '42',
    name: 'RCRI (nguy cơ tim mạch trước mổ)',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'B',
    desc: 'Chỉ số Lee (Revised Cardiac Risk Index) đánh giá nguy cơ tim mạch trước phẫu thuật ngoài tim.',
    keywords: 'rcri lee phau thuat nguy co tim mach truoc mo',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">RCRI (Chỉ số nguy cơ tim mạch Lee)</h3>
        <div class="grid" style="grid-template-columns:1fr;">
          <label><input type="checkbox" class="rc-chk" value="1"> Phẫu thuật nguy cơ cao (trong ổ bụng, lồng ngực, mạch máu trên bẹn) (+1)</label>
          <label><input type="checkbox" class="rc-chk" value="1"> Tiền sử bệnh mạch vành (+1)</label>
          <label><input type="checkbox" class="rc-chk" value="1"> Tiền sử suy tim sung huyết (+1)</label>
          <label><input type="checkbox" class="rc-chk" value="1"> Tiền sử bệnh mạch máu não (+1)</label>
          <label><input type="checkbox" class="rc-chk" value="1"> Đái tháo đường dùng Insulin (+1)</label>
          <label><input type="checkbox" class="rc-chk" value="1"> Creatinin trước mổ &gt; 2,0 mg/dL (177 μmol/L) (+1)</label>
        </div>
        <div id="rcOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Nguy cơ biến cố tim mạch lớn: 0 điểm ≈ 3,9% · 1 ≈ 6,0% · 2 ≈ 10,1% · ≥ 3 ≈ 15%.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        let s = 0;
        root.querySelectorAll('.rc-chk:checked').forEach((c) => { s += Number(c.value); });
        const pct = s === 0 ? '3,9%' : s === 1 ? '6,0%' : s === 2 ? '10,1%' : '15%';
        document.getElementById('rcOut').innerHTML = `<div class="beta-big">RCRI = ${s} / 6 · Nguy cơ ≈ ${pct}</div>`;
      };
      root.querySelectorAll('.rc-chk').forEach((c) => c.addEventListener('change', calc));
      calc();
    },
  });

  // STT 43-46: EF, CO, CI, SVR
  B.register({
    id: 'cardio-ef-co',
    stt: '43–46',
    name: 'EF, Cardiac Output (CO), CI & SVR',
    cat: 'cardio',
    catLabel: 'Tim mạch',
    group: 'A',
    desc: 'Tính phân suất tống máu (EF), cung lượng tim (CO), chỉ số tim (CI) và sức cản mạch hệ thống (SVR).',
    keywords: 'ef cardiac output cardiac index svr cung luong tim suc can mach',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">EF, CO, CI &amp; SVR</h3>
        <div class="grid">
          <div class="field"><label for="coEdv">EDV (mL, tùy chọn)</label><input id="coEdv" type="number" step="1"></div>
          <div class="field"><label for="coEsv">ESV (mL, tùy chọn)</label><input id="coEsv" type="number" step="1"></div>
          <div class="field"><label for="coHr">HR (lần/phút)</label><input id="coHr" type="number" step="1"></div>
          <div class="field"><label for="coBsa">BSA (m², mặc định 1,7)</label><input id="coBsa" type="number" step="0.05" value="1.7"></div>
          <div class="field"><label for="coMap">MAP (mmHg, để tính SVR)</label><input id="coMap" type="number" step="1"></div>
          <div class="field"><label for="coCvp">CVP (mmHg, mặc định 8)</label><input id="coCvp" type="number" step="1" value="8"></div>
        </div>
        <div id="coOut" class="beta-out">Nhập EDV &amp; ESV (thêm HR, MAP để tính CO, CI, SVR).</div>
        <div class="beta-formula"><code>SV = EDV − ESV</code> · <code>EF (%) = SV / EDV × 100</code> · <code>CO (L/p) = HR × SV / 1000</code> · <code>CI = CO / BSA</code> · <code>SVR = [(MAP − CVP) / CO] × 80</code> (dyn·s/cm⁵).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const edv = num('coEdv'), esv = num('coEsv'), hr = num('coHr'), bsa = num('coBsa') ?? 1.7, map = num('coMap'), cvp = num('coCvp') ?? 8;
        const out = document.getElementById('coOut');
        if (!edv || esv == null || edv <= 0) { out.innerHTML = 'Nhập EDV (>0) và ESV.'; return; }
        const sv = edv - esv;
        const ef = (sv / edv) * 100;
        const lines = [`<strong>SV:</strong> ${fmt(sv, 0)} mL · <strong>EF:</strong> ${fmt(ef, 1)}% (${ef < 40 ? 'HFrEF' : ef < 50 ? 'HFmrEF' : 'HFpEF / bình thường'})`];
        if (hr && hr > 0) {
          const co = (hr * sv) / 1000;
          const ci = co / bsa;
          lines.push(`<strong>CO:</strong> ${fmt(co, 2)} L/phút · <strong>CI:</strong> ${fmt(ci, 2)} L/phút/m²`);
          if (map != null && co > 0) {
            const svr = ((map - cvp) / co) * 80;
            lines.push(`<strong>SVR:</strong> ${fmt(svr, 0)} dyn·s/cm⁵ (bình thường 800–1200)`);
          }
        }
        out.innerHTML = lines.join('<br/>');
      };
      root.querySelectorAll('input').forEach((el) => el.addEventListener('input', calc));
    },
  });
})();
