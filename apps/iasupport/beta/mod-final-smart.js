/* iASupportDrDTT Beta Module: Chỉnh liều KS theo thận (30,78,117), Theo dõi XN (100,118,119,136-137), NRS-2002 (146), Lưu đồ (161), Thư viện (162-163), Lịch sử/Báo lỗi (165-166) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 30, 78, 117: Antibiotic Renal Dosing Reference
  B.register({
    id: 'drug-renal-abx',
    stt: '30, 78, 117',
    name: 'Chỉnh liều kháng sinh theo chức năng thận',
    cat: 'drugs',
    catLabel: 'Thuốc – Dịch truyền',
    group: 'C',
    desc: 'Tra cứu nhanh liều gợi ý các kháng sinh thường gặp theo CrCl (mL/phút).',
    keywords: 'chinh lieu khang sinh than crcl meropenem vancomycin cefepime piperacillin levofloxacin',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Tra cứu nhanh chỉnh liều kháng sinh theo CrCl</h3>
        <div class="grid">
          <div class="field"><label for="abxDrug">Kháng sinh</label><select id="abxDrug">
            <option value="mero">Meropenem (liều thường 1 g mỗi 8h)</option>
            <option value="piptazo">Piperacillin/Tazobactam (4,5 g mỗi 6–8h)</option>
            <option value="cefepime">Cefepime (2 g mỗi 8–12h)</option>
            <option value="levo">Levofloxacin (750 mg/ngày)</option>
            <option value="cipro">Ciprofloxacin TM (400 mg mỗi 8–12h)</option>
            <option value="vanco">Vancomycin (theo TDM)</option>
          </select></div>
          <div class="field"><label for="abxCrcl">CrCl (mL/phút)</label><input id="abxCrcl" type="number" step="1" value="40"></div>
        </div>
        <div id="abxOut" class="beta-out"></div>
        <div class="beta-formula">Liều tham khảo — luôn đối chiếu tờ hướng dẫn thuốc &amp; phác đồ kháng sinh bệnh viện (ưu tiên liều nạp đầy đủ ngày đầu).</div>
      </div>`,
    bind: (root) => {
      const map = {
        mero: (c) => c > 50 ? '1 g mỗi 8 giờ' : c >= 26 ? '1 g mỗi 12 giờ' : c >= 10 ? '500 mg mỗi 12 giờ' : '500 mg mỗi 24 giờ',
        piptazo: (c) => c > 40 ? '4,5 g mỗi 6–8 giờ' : c >= 20 ? '3,375–4,5 g mỗi 8–12 giờ (tùy chỉ định)' : '2,25 g mỗi 8 giờ',
        cefepime: (c) => c > 60 ? '2 g mỗi 8–12 giờ' : c >= 30 ? '2 g mỗi 12 giờ' : c >= 11 ? '2 g mỗi 24 giờ' : '1 g mỗi 24 giờ',
        levo: (c) => c >= 50 ? '750 mg mỗi 24 giờ' : c >= 20 ? '750 mg mỗi 48 giờ' : 'Liều đầu 750 mg, sau đó 500 mg mỗi 48 giờ',
        cipro: (c) => c > 30 ? '400 mg mỗi 8–12 giờ' : '400 mg mỗi 12–24 giờ',
        vanco: (c) => 'Liều nạp 20–25 mg/kg; duy trì chỉnh theo CrCl &amp; định lượng nồng độ đáy / AUC24/MIC.',
      };
      const calc = () => {
        const d = document.getElementById('abxDrug').value;
        const c = num('abxCrcl') ?? 40;
        document.getElementById('abxOut').innerHTML = `<div class="beta-big">Gợi ý: ${map[d](c)}</div>`;
      };
      root.querySelectorAll('select,input').forEach((el) => el.addEventListener('input', calc));
      calc();
    },
  });

  // STT 100, 118, 119, 136-137: Multi-Lab Trend Tracker
  B.register({
    id: 'smart-lab-trend',
    stt: '100, 118–119, 137',
    name: 'Theo dõi diễn biến xét nghiệm (Đường huyết / CRP / PCT / Tiểu cầu)',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Ghi nhận chuỗi kết quả theo ngày để xem tăng/giảm và % thay đổi (Beta storage).',
    keywords: 'theo doi xet nghiem crp pct procalcitonin tieu cau duong huyet',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Theo dõi chuỗi xét nghiệm (Beta)</h3>
        <div class="grid">
          <div class="field"><label for="ltType">Loại xét nghiệm</label><select id="ltType"><option value="CRP (mg/L)">CRP (mg/L)</option><option value="PCT (ng/mL)">Procalcitonin (ng/mL)</option><option value="Glucose (mmol/L)">Đường huyết (mmol/L)</option><option value="Tiểu cầu (G/L)">Tiểu cầu (G/L)</option></select></div>
          <div class="field"><label for="ltVal">Giá trị</label><input id="ltVal" type="number" step="0.01" placeholder="vd: 85"></div>
          <div class="field"><label for="ltDate">Ngày / Giờ</label><input id="ltDate" type="text" placeholder="vd: 19/12"></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button type="button" class="beta-mini-btn" id="ltAddBtn">+ Thêm kết quả</button>
          <button type="button" class="beta-mini-btn" id="ltClrBtn">Xóa loại đang chọn</button>
        </div>
        <div id="ltOut" class="beta-out" style="margin-top:10px;"></div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const type = document.getElementById('ltType').value;
        const all = B.loadState().labTrends || {};
        const list = all[type] || [];
        const out = document.getElementById('ltOut');
        if (!list.length) { out.innerHTML = `Chưa có dữ liệu cho <strong>${B.esc(type)}</strong>.`; return; }
        out.innerHTML = list.map((x, i) => {
          const prev = i > 0 ? list[i - 1] : null;
          const d = prev ? x.v - prev.v : null;
          const pct = prev && prev.v !== 0 ? (d / prev.v) * 100 : null;
          return `<div>${i + 1}. <strong>${B.esc(x.d)}</strong> · ${fmt(x.v, 2)}${d != null ? ` · Δ ${d >= 0 ? '+' : ''}${fmt(d, 2)} (${pct >= 0 ? '+' : ''}${fmt(pct, 1)}%)` : ''}</div>`;
        }).join('');
      };
      root.querySelector('#ltType')?.addEventListener('change', renderList);
      root.querySelector('#ltAddBtn')?.addEventListener('click', () => {
        const type = document.getElementById('ltType').value;
        const v = num('ltVal');
        if (v == null) return;
        const d = document.getElementById('ltDate').value.trim() || new Date().toLocaleDateString('vi-VN');
        const all = B.loadState().labTrends || {};
        all[type] = all[type] || [];
        all[type].push({ d, v });
        B.saveState({ labTrends: all });
        document.getElementById('ltVal').value = '';
        renderList();
      });
      root.querySelector('#ltClrBtn')?.addEventListener('click', () => {
        const type = document.getElementById('ltType').value;
        const all = B.loadState().labTrends || {};
        all[type] = [];
        B.saveState({ labTrends: all });
        renderList();
      });
      renderList();
    },
  });

  // STT 146: NRS-2002 Malnutrition Risk
  B.register({
    id: 'nutr-nrs',
    stt: '146',
    name: 'NRS-2002 (sàng lọc nguy cơ suy dinh dưỡng)',
    cat: 'nutrition',
    catLabel: 'Dinh dưỡng – Thể trạng',
    group: 'B',
    desc: 'Sàng lọc nguy cơ suy dinh dưỡng nội trú.',
    keywords: 'nrs 2002 suy dinh duong sang loc',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">NRS-2002</h3>
        <div class="grid">
          <div class="field"><label for="nrNut">Suy giảm dinh dưỡng</label><select id="nrNut"><option value="0">0 — Bình thường</option><option value="1">1 — Sụt &gt;5%/3 tháng hoặc ăn 50–75%</option><option value="2">2 — Sụt &gt;5%/2 tháng hoặc BMI 18,5–20,5</option><option value="3">3 — Sụt &gt;5%/1 tháng hoặc BMI &lt;18,5</option></select></div>
          <div class="field"><label for="nrDis">Mức độ nặng bệnh lý</label><select id="nrDis"><option value="0">0 — Bình thường</option><option value="1">1 — Mổ nhẹ / bệnh mạn có biến chứng</option><option value="2">2 — Phẫu thuật lớn / đột quỵ / viêm phổi nặng</option><option value="3">3 — Chấn thương đầu / ghép tủy / ICU nặng</option></select></div>
        </div>
        <label style="display:block;margin-top:8px;"><input type="checkbox" id="nrAge"> Tuổi ≥ 70 (+1)</label>
        <div id="nrOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">NRS ≥ 3: có nguy cơ suy dinh dưỡng — cần lập kế hoạch hỗ trợ dinh dưỡng.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = Number(document.getElementById('nrNut').value) + Number(document.getElementById('nrDis').value) + (document.getElementById('nrAge').checked ? 1 : 0);
        document.getElementById('nrOut').innerHTML = `<div class="beta-big">NRS-2002 = ${s} / 7 · ${s >= 3 ? 'Nguy cơ suy dinh dưỡng (≥ 3)' : 'Chưa đạt ngưỡng nguy cơ (< 3)'}</div>`;
      };
      root.querySelectorAll('select,input').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 161: Clinical Approach Flowcharts
  B.register({
    id: 'smart-flow',
    stt: '161',
    name: 'Sơ đồ tiếp cận lâm sàng nhanh',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Lưu đồ tiếp cận từng bước cho hạ Na⁺, tăng K⁺, toan chuyển hóa tăng AG và sốc nhiễm trùng.',
    keywords: 'so do luu do tiep can lam sang',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Sơ đồ tiếp cận lâm sàng</h3>
        <div class="field"><label for="flSel">Chọn tình huống</label><select id="flSel">
          <option value="hypona">Hạ Natri máu (&lt; 135 mmol/L)</option>
          <option value="hyperk">Tăng Kali máu (&gt; 5,0 mmol/L)</option>
          <option value="hagma">Toan chuyển hóa tăng Anion Gap</option>
          <option value="sepsis">Nghi ngờ nhiễm trùng huyết / Sốc nhiễm trùng</option>
        </select></div>
        <div id="flOut" class="beta-out" style="margin-top:10px;"></div>
      </div>`,
    bind: (root) => {
      const data = {
        hypona: '1. Kiểm tra đường huyết → tính Na⁺ hiệu chỉnh (loại trừ giả hạ Na⁺).<br/>2. Đo áp lực thẩm thấu máu (thấp / bình thường / cao).<br/>3. Đánh giá thể tích ngoại bào (thiếu / đẳng / thừa).<br/>4. Có triệu chứng nặng (co giật, hôn mê) → xử trí khẩn NaCl 3% theo dõi sát.<br/>5. Giới hạn tăng an toàn ≤ 6–8 mmol/L/24h.',
        hyperk: '1. Mắc ECG ngay; loại trừ mẫu tán huyết.<br/>2. Nếu có biến đổi ECG hoặc K⁺ ≥ 6,5 → <strong>ổn định màng tim</strong> (Calci TM).<br/>3. Dịch chuyển K⁺ vào tế bào (Insulin + Glucose, Salbutamol khí dung).<br/>4. Tăng thải K⁺ (lợi tiểu nếu còn nước tiểu, nhựa trao đổi, lọc máu nếu kháng trị).',
        hagma: '1. Tính AG &amp; AG hiệu chỉnh Albumin.<br/>2. Kiểm tra bù trừ Winter (PaCO₂ = 1,5 × HCO₃⁻ + 8 ± 2).<br/>3. Tính Delta Ratio phát hiện rối loạn phối hợp.<br/>4. Rà soát nguyên nhân (GOLDMARK: Lactat, Ketoacid, Suy thận, Ngộ độc rượu/salicylat).',
        sepsis: '1. Tính qSOFA / SOFA &amp; đo Lactat máu.<br/>2. Cấy máu trước kháng sinh (không trì hoãn KS).<br/>3. Kháng sinh phổ rộng sớm.<br/>4. Bù dịch tinh thể đánh giá đáp ứng; duy trì MAP ≥ 65 mmHg (Noradrenaline nếu tụt HA).',
      };
      const show = () => { document.getElementById('flOut').innerHTML = data[document.getElementById('flSel').value]; };
      root.querySelector('#flSel')?.addEventListener('change', show);
      show();
    },
  });

  // STT 165-166: Beta Changelog & Local Feedback/Bug Log
  B.register({
    id: 'smart-changelog',
    stt: '165–166',
    name: 'Lịch sử phiên bản Beta & Ghi nhận lỗi/đề xuất',
    cat: 'smart',
    catLabel: 'Tổng hợp & Hỗ trợ',
    group: 'C',
    desc: 'Xem nhật ký các đợt nâng cấp Beta và lưu ghi chú sai số/đề xuất chỉnh sửa cục bộ.',
    keywords: 'lich su phien ban bao cao loi ghi chu beta',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Lịch sử Beta &amp; Ghi nhận lỗi/đề xuất</h3>
        <div class="beta-formula" style="margin-bottom:10px;">
          • <strong>Beta v2.1 (Đợt cuối):</strong> Bổ sung GRACE, APACHE II, PSI/PORT, HACOR, NIHSS 15 mục, Bilirubin sơ sinh, Bishop, Caprini, ARISCAT, Aldrete, Chỉnh liều KS theo thận, Theo dõi đa XN, NRS-2002, Sơ đồ lâm sàng.<br/>
          • <strong>Beta v2.0 (Đợt 2–3):</strong> Hoàn thiện 12 chuyên khoa (Tim mạch, Hô hấp/Hồi sức, Thần kinh, Nội tiết, Nhi, Gan, Ngoại/Gây mê, Huyết học, Dinh dưỡng, Hỗ trợ).<br/>
          • <strong>Beta v1.1 (Đợt 1):</strong> Dựng khung thư viện tìm kiếm/lọc, nhóm Điện giải/ABG, Thận, Thuốc/Dịch truyền &amp; các bản Beta độc lập.
        </div>
        <div class="field"><label for="bgNote">Ghi nhận sai số / ý tưởng cải tiến</label><input id="bgNote" type="text" placeholder="vd: Kiểm tra lại đơn vị CrCl ca mẫu..."></div>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <button type="button" class="beta-mini-btn" id="bgAddBtn">+ Lưu ghi chú</button>
          <button type="button" class="beta-mini-btn" id="bgClrBtn">Xóa tất cả</button>
        </div>
        <div id="bgOut" class="beta-out" style="margin-top:10px;"></div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const list = B.loadState().betaIssues || [];
        document.getElementById('bgOut').innerHTML = list.length ? list.map((x, i) => `<div>${i + 1}. <strong>${B.esc(x.d)}</strong> — ${B.esc(x.t)}</div>`).join('') : 'Chưa có ghi nhận lỗi/đề xuất nào.';
      };
      root.querySelector('#bgAddBtn')?.addEventListener('click', () => {
        const t = document.getElementById('bgNote').value.trim();
        if (!t) return;
        const list = B.loadState().betaIssues || [];
        list.push({ d: new Date().toLocaleDateString('vi-VN'), t });
        B.saveState({ betaIssues: list });
        document.getElementById('bgNote').value = '';
        renderList();
      });
      root.querySelector('#bgClrBtn')?.addEventListener('click', () => { B.saveState({ betaIssues: [] }); renderList(); });
      renderList();
    },
  });
})();
