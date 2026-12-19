/* iASupportDrDTT Beta Module: Thần kinh & Đột quỵ (STT 81–89) */
(function () {
  'use strict';
  const B = window.IABeta;
  const fmt = (x, d) => B.fmt(x, d);
  const num = (id) => B.num(id);

  // STT 81: GCS
  B.register({
    id: 'neuro-gcs',
    stt: '81',
    name: 'GCS (Thang điểm hôn mê Glasgow)',
    cat: 'neuro',
    catLabel: 'Thần kinh – Đột quỵ',
    group: 'B',
    desc: 'Đánh giá tri giác E/V/M (3–15 điểm) kèm phân loại mức độ tổn thương não.',
    keywords: 'gcs glasgow hon me tri giac',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Glasgow Coma Scale (GCS)</h3>
        <div class="grid">
          <div class="field"><label for="gE">Mắt (E)</label><select id="gE"><option value="4">4 — Tự mở mắt</option><option value="3">3 — Mở khi gọi</option><option value="2">2 — Mở khi kích thích đau</option><option value="1">1 — Không mở</option></select></div>
          <div class="field"><label for="gV">Lời nói (V)</label><select id="gV"><option value="5">5 — Định hướng đúng</option><option value="4">4 — Lú lẫn</option><option value="3">3 — Từ ngữ không thích hợp</option><option value="2">2 — Âm thanh vô nghĩa</option><option value="1">1 — Không đáp ứng (hoặc NKQ)</option></select></div>
          <div class="field"><label for="gM">Vận động (M)</label><select id="gM"><option value="6">6 — Làm theo lệnh</option><option value="5">5 — Khu trú đau đúng</option><option value="4">4 — Rút tay khi đau</option><option value="3">3 — Co cứng mất vỏ</option><option value="2">2 — Duỗi mất não</option><option value="1">1 — Không đáp ứng</option></select></div>
        </div>
        <div id="gOut" class="beta-out"></div>
        <div class="beta-formula">13–15: nhẹ · 9–12: trung bình · ≤ 8: nặng (cân nhắc bảo vệ đường thở / đặt NKQ).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const e = Number(document.getElementById('gE').value), v = Number(document.getElementById('gV').value), m = Number(document.getElementById('gM').value);
        const s = e + v + m;
        const sev = s <= 8 ? 'Nặng (≤ 8) — cân nhắc bảo vệ đường thở' : s <= 12 ? 'Trung bình (9–12)' : 'Nhẹ (13–15)';
        document.getElementById('gOut').innerHTML = `<div class="beta-big">GCS = ${s}/15 (E${e}V${v}M${m}) · ${sev}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 82: FOUR Score
  B.register({
    id: 'neuro-four',
    stt: '82',
    name: 'FOUR Score (đánh giá tri giác)',
    cat: 'neuro',
    catLabel: 'Thần kinh – Đột quỵ',
    group: 'B',
    desc: 'Hữu ích ở bệnh nhân đặt nội khí quản (đánh giá mắt, vận động, phản xạ thân não, hô hấp).',
    keywords: 'four score tri giac noi khi quan',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">FOUR Score (0–16)</h3>
        <div class="grid">
          <div class="field"><label for="fE">Mắt (E)</label><select id="fE"><option value="4">4 — Mở, theo dõi/chớp theo lệnh</option><option value="3">3 — Mở nhưng không theo lệnh</option><option value="2">2 — Nhắm, mở khi gọi lớn</option><option value="1">1 — Nhắm, mở khi đau</option><option value="0">0 — Không mở dù đau</option></select></div>
          <div class="field"><label for="fM">Vận động (M)</label><select id="fM"><option value="4">4 — Giơ ngón cái/nắm tay/chữ V</option><option value="3">3 — Khu trú đau</option><option value="2">2 — Co gấp khi đau</option><option value="1">1 — Duỗi khi đau</option><option value="0">0 — Không đáp ứng / co giật liên tục</option></select></div>
          <div class="field"><label for="fB">Phản xạ thân não (B)</label><select id="fB"><option value="4">4 — Đồng tử &amp; giác mạc còn</option><option value="3">3 — 1 đồng tử giãn mất PX</option><option value="2">2 — Mất PX đồng tử hoặc giác mạc</option><option value="1">1 — Mất cả 2</option><option value="0">0 — Mất cả đồng tử, giác mạc, ho</option></select></div>
          <div class="field"><label for="fR">Hô hấp (R)</label><select id="fR"><option value="4">4 — Không NKQ, thở đều</option><option value="3">3 — Không NKQ, Cheyne-Stokes</option><option value="2">2 — Không NKQ, thở không đều</option><option value="1">1 — NKQ, tự thở trên tần số máy</option><option value="0">0 — NKQ, thở theo máy / ngừng thở</option></select></div>
        </div>
        <div id="fOut" class="beta-out"></div>
        <div class="beta-formula">Điểm thấp (đặc biệt &lt; 8) gợi ý tiên lượng thần kinh nặng hơn.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['fE','fM','fB','fR'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        document.getElementById('fOut').innerHTML = `<div class="beta-big">FOUR Score = ${s} / 16</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 84: ABCD2
  B.register({
    id: 'neuro-abcd2',
    stt: '84',
    name: 'ABCD2 (nguy cơ đột quỵ sau TIA)',
    cat: 'neuro',
    catLabel: 'Thần kinh – Đột quỵ',
    group: 'B',
    desc: 'Phân tầng nguy cơ đột quỵ sớm (2–7 ngày) sau cơn thiếu máu não thoáng qua.',
    keywords: 'abcd2 tia dot quy thieu mau nao thoang qua',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Thang điểm ABCD2</h3>
        <div class="grid">
          <div class="field"><label for="abAge">Tuổi</label><select id="abAge"><option value="0">&lt; 60 tuổi (0)</option><option value="1">≥ 60 tuổi (+1)</option></select></div>
          <div class="field"><label for="abBp">Huyết áp ban đầu</label><select id="abBp"><option value="0">&lt; 140/90 (0)</option><option value="1">≥ 140/90 (+1)</option></select></div>
          <div class="field"><label for="abClin">Lâm sàng</label><select id="abClin"><option value="0">Khác (0)</option><option value="1">Rối loạn ngôn ngữ không yếu (1)</option><option value="2">Yếu một bên (2)</option></select></div>
          <div class="field"><label for="abDur">Thời gian triệu chứng</label><select id="abDur"><option value="0">&lt; 10 phút (0)</option><option value="1">10–59 phút (1)</option><option value="2">≥ 60 phút (2)</option></select></div>
          <div class="field"><label for="abDm">Đái tháo đường</label><select id="abDm"><option value="0">Không (0)</option><option value="1">Có (+1)</option></select></div>
        </div>
        <div id="abOut" class="beta-out"></div>
        <div class="beta-formula">0–3: thấp · 4–5: trung bình · 6–7: cao (nguy cơ đột quỵ sớm rất cao).</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const s = ['abAge','abBp','abClin','abDur','abDm'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        const r = s <= 3 ? 'Thấp' : s <= 5 ? 'Trung bình' : 'Cao';
        document.getElementById('abOut').innerHTML = `<div class="beta-big">ABCD2 = ${s} / 7 · Nguy cơ ${r}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 85: ICH Score
  B.register({
    id: 'neuro-ich',
    stt: '85',
    name: 'ICH Score (xuất huyết não)',
    cat: 'neuro',
    catLabel: 'Thần kinh – Đột quỵ',
    group: 'B',
    desc: 'Ước tính mức độ nặng và tiên lượng tử vong 30 ngày trong xuất huyết nội sọ.',
    keywords: 'ich score xuat huyet nao dot quy',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">ICH Score (0–6)</h3>
        <div class="grid">
          <div class="field"><label for="ichG">GCS</label><select id="ichG"><option value="0">13–15 (0)</option><option value="1">5–12 (1)</option><option value="2">3–4 (2)</option></select></div>
          <div class="field"><label for="ichV">Thể tích khối máu tụ</label><select id="ichV"><option value="0">&lt; 30 mL (0)</option><option value="1">≥ 30 mL (+1)</option></select></div>
          <div class="field"><label for="ichIvh">Chảy máu não thất (IVH)</label><select id="ichIvh"><option value="0">Không (0)</option><option value="1">Có (+1)</option></select></div>
          <div class="field"><label for="ichLoc">Vị trí dưới lều</label><select id="ichLoc"><option value="0">Không (0)</option><option value="1">Có (+1)</option></select></div>
          <div class="field"><label for="ichAge">Tuổi</label><select id="ichAge"><option value="0">&lt; 80 tuổi (0)</option><option value="1">≥ 80 tuổi (+1)</option></select></div>
        </div>
        <div id="ichOut" class="beta-out"></div>
        <div class="beta-formula">Tử vong 30 ngày tham khảo (Hemphill): 0 điểm 0% · 1: 13% · 2: 26% · 3: 72% · 4: 97% · 5–6: ~100%.</div>
      </div>`,
    bind: (root) => {
      const mort = ['0%','13%','26%','72%','97%','~100%','~100%'];
      const calc = () => {
        const s = ['ichG','ichV','ichIvh','ichLoc','ichAge'].reduce((a, id) => a + Number(document.getElementById(id).value), 0);
        document.getElementById('ichOut').innerHTML = `<div class="beta-big">ICH Score = ${s} / 6 · Tử vong 30 ngày tham khảo: ${mort[s]}</div>`;
      };
      root.querySelectorAll('select').forEach((el) => el.addEventListener('change', calc));
      calc();
    },
  });

  // STT 86: Hunt-Hess
  B.register({
    id: 'neuro-hh',
    stt: '86',
    name: 'Hunt–Hess (xuất huyết dưới nhện)',
    cat: 'neuro',
    catLabel: 'Thần kinh – Đột quỵ',
    group: 'B',
    desc: 'Phân độ lâm sàng xuất huyết dưới nhện (SAH).',
    keywords: 'hunt hess xuat huyet duoi nhen sah',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Phân độ Hunt–Hess</h3>
        <div class="field"><label for="hhSel">Biểu hiện lâm sàng</label><select id="hhSel">
          <option value="1">Độ 1 — Không triệu chứng hoặc đau đầu nhẹ, cổ gượng nhẹ</option>
          <option value="2">Độ 2 — Đau đầu vừa–nặng, cổ gượng, không dấu TK khu trú (trừ dây sọ)</option>
          <option value="3">Độ 3 — Ngủ gà, lú lẫn hoặc dấu TK khu trú nhẹ</option>
          <option value="4">Độ 4 — Lơ mơ, liệt nửa người vừa–nặng</option>
          <option value="5">Độ 5 — Hôn mê sâu, mất não</option>
        </select></div>
        <div id="hhOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Cộng thêm 1 độ nếu có bệnh mạch máu/huyết áp nặng hoặc co thắt mạch rõ trên hình ảnh.</div>
      </div>`,
    bind: (root) => {
      const calc = () => {
        const el = document.getElementById('hhSel');
        document.getElementById('hhOut').innerHTML = `<div class="beta-big">${el.options[el.selectedIndex].text}</div>`;
      };
      root.querySelector('#hhSel')?.addEventListener('change', calc);
      calc();
    },
  });

  // STT 88-89: Pupil & GCS Trend Tracker
  B.register({
    id: 'neuro-trend',
    stt: '88–89',
    name: 'Đánh giá đồng tử & theo dõi tri giác (GCS)',
    cat: 'neuro',
    catLabel: 'Thần kinh – Đột quỵ',
    group: 'C',
    desc: 'Ghi nhận kích thước/phản xạ đồng tử và lưu chuỗi GCS theo thời gian (Beta storage).',
    keywords: 'dong tu theo doi tri giac gcs than kinh',
    render: () => `
      <div class="beta-panel">
        <h3 style="margin:0 0 8px;">Đánh giá đồng tử &amp; theo dõi GCS (Beta)</h3>
        <div class="grid">
          <div class="field"><label for="npGcs">GCS (3–15)</label><input id="npGcs" type="number" min="3" max="15" step="1" value="15"></div>
          <div class="field"><label for="npR">Đồng tử phải (mm)</label><input id="npR" type="number" step="0.5" value="3"></div>
          <div class="field"><label for="npL">Đồng tử trái (mm)</label><input id="npL" type="number" step="0.5" value="3"></div>
          <div class="field"><label for="npReact">Phản xạ ánh sáng</label><select id="npReact"><option value="Đều (+)">Đều 2 bên (+)</option><option value="Chậm">Phản xạ chậm</option><option value="Mất 1 bên">Mất 1 bên (!)</option><option value="Mất 2 bên">Mất 2 bên (!!)</option></select></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button type="button" class="beta-mini-btn" id="npAddBtn">+ Lưu mốc</button>
          <button type="button" class="beta-mini-btn" id="npClrBtn">Xóa lịch sử</button>
        </div>
        <div id="npOut" class="beta-out" style="margin-top:10px;"></div>
        <div class="beta-formula">Cảnh báo: chênh lệch đường kính 2 đồng tử <strong>≥ 1–2 mm</strong> hoặc <strong>GCS giảm ≥ 2 điểm</strong> cần đánh giá khẩn.</div>
      </div>`,
    bind: (root) => {
      const renderList = () => {
        const list = B.loadState().neuroTrend || [];
        const out = document.getElementById('npOut');
        if (!list.length) { out.innerHTML = 'Chưa có mốc theo dõi nào.'; return; }
        out.innerHTML = list.map((x, i) => {
          const aniso = Math.abs(x.r - x.l) >= 1 ? ' ⚠️ Bất đều đồng tử' : '';
          return `<div>${i + 1}. <strong>${B.esc(x.t)}</strong> · GCS ${x.gcs} · ĐT P/T: ${x.r}/${x.l} mm (${B.esc(x.re)})${aniso}</div>`;
        }).join('');
      };
      root.querySelector('#npAddBtn')?.addEventListener('click', () => {
        const gcs = num('npGcs'), r = num('npR'), l = num('npL');
        const re = document.getElementById('npReact').value;
        if (gcs == null || r == null || l == null) return;
        const list = B.loadState().neuroTrend || [];
        list.push({ t: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), gcs, r, l, re });
        B.saveState({ neuroTrend: list });
        renderList();
      });
      root.querySelector('#npClrBtn')?.addEventListener('click', () => {
        B.saveState({ neuroTrend: [] });
        renderList();
      });
      renderList();
    },
  });
})();
