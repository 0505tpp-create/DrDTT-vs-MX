(() => {
"use strict";
const $ = id => document.getElementById(id);
const ids = ["ocrPatient", "ocrProgress", "ocrOrders"];
const outputIds = ["out1", "out2", "out3", "out4", "out5", "out6", "out7", "out8"];
const LIB_GROUPS = ["imaging", "medications"];
let libraries = null;
let currentFile = null, worker = null, toastTimer = null, documentUrl = null, scanVersion = 0;

const oneLine = value => String(value || "").replace(/[\r\n\t\f]+/g, " ").replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1").trim();
const norm = value => oneLine(value).toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

// Danh sách các mã ICD-10 phổ biến đang sử dụng (mở rộng linh hoạt cho mọi mã ICD-10 chuẩn [A-Z]\d{2}(?:\.\d{1,2})?)
const COMMON_ICD10_CODES = new Set([
  "I10", "I11", "I12", "I13", "I20", "I21", "I25", "I48", "I50", "I63", "I64", "I67",
  "E10", "E11", "E13", "E14", "E78", "E03", "E05", "E87",
  "K25", "K25.3", "K26", "K27", "K29", "K29.7", "K21", "K30", "K59", "K70", "K74", "K76", "K80",
  "J06", "J18", "J20", "J40", "J42", "J44", "J45",
  "N18", "N19", "N20", "N30", "N39",
  "M10", "M15", "M19", "M47", "M54",
  "H81", "H81.9", "R42", "R51", "R10", "R50", "A09", "B34.9", "G43", "G44", "G45"
]);

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2500);
}

function setProgress(p, text) {
  $("progressArea").classList.remove("hidden");
  $("progressBar").style.width = Math.round(p * 100) + "%";
  $("progressPct").textContent = Math.round(p * 100) + "%";
  $("progressText").textContent = text;
}

function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => reject(new Error("Không đọc được ảnh."));
    img.src = url;
  });
}

function cropCanvas(img, x, y, w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * w));
  c.height = Math.max(1, Math.round(img.naturalHeight * h));
  c.getContext("2d").drawImage(
    img,
    Math.round(img.naturalWidth * x),
    Math.round(img.naturalHeight * y),
    c.width, c.height, 0, 0, c.width, c.height
  );
  return c;
}

function enhance(canvas) {
  const ctx = canvas.getContext("2d"), im = ctx.getImageData(0, 0, canvas.width, canvas.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, (g - 128) * 1.28 + 128));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(im, 0, 0);
  return canvas;
}

async function getWorker() {
  if (worker) return worker;
  if (!window.Tesseract) throw new Error("Không tải được Tesseract OCR. Kiểm tra Internet rồi tải lại trang.");
  worker = await Tesseract.createWorker("vie", 1, {
    logger: m => {
      if (m.status === "recognizing text") setProgress(m.progress * 0.9, "Đang nhận diện chữ tiếng Việt…");
    },
    cacheMethod: "write"
  });
  return worker;
}

function parseRules(text) {
  return text.split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(s => {
    const i = s.indexOf("=>");
    return i < 0 ? { key: s, value: s } : { key: s.slice(0, i).trim(), value: s.slice(i + 2).trim() };
  }).filter(r => r.key && r.value);
}

function stripDoctorNames(str) {
  return oneLine(
    String(str || "")
      .replace(/(?:^|[\s,;\-–—(])(?:bs\.?\s*ck[i12]+|bs\.?\s*cki|bs\.?\s*ckii|bác\s*sĩ|bs\.?)\s+[A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÉÈẺẼẸÊỀẾỆỂỄÍÌỈĩịóòỏõọôồốộổỗơờớợởỡúùủũụưừứựửữýỳỷỹỵĐ][a-zàáạảãâầấậẩẫăằắặẳẵéèẻẽẹêềếệểễíìỉĩịóòỏõọôồốộổỗơờớợởỡúùủũụưừứựửữýỳỷỹỵđ]+(?:\s+[A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÉÈẺẼẸÊỀẾỆỂỄÍÌỈĩịóòỏõọôồốộổỗơờớợởỡúùủũụưừứựửữýỳỷỹỵĐ][a-zàáạảãâầấậẩẫăằắặẳẵéèẻẽẹêềếệểễíìỉĩịóòỏõọôồốộổỗơờớợởỡúùủũụưừứựửữýỳỷỹỵđ]+){0,3}/g, " ")
  );
}

function extractPatient(text) {
  const t = oneLine(text);
  let age = (t.match(/tuổi\s*[:：]?\s*(\d{1,3})/i) || t.match(/\b(\d{1,3})\s*tuổi\b/i) || [])[1];
  let gender = "";

  // Quy tắc 4 trường hợp chính xác:
  // "[ |Nữ" -> nam ; "[ |Nam" -> nữ ; "[x|Nam" -> nam ; "[x|Nữ" -> nữ
  // Nếu khác -> coi là ký hiệu nhận diện sai và xét tiếp các cụm tiếp theo
  const gtSliceMatch = t.match(/(?:giới\s*tính|giớitính|g\.?t)\s*[:：;.-]?\s*(.+?)(?=\s+(?:giường|phòng|tuổi|chẩn\s*đoán|khoa|số\s*vào\s*viện|mã\s*người\s*bệnh)\s*[:：]?|$)/i);
  const scanSource = gtSliceMatch ? gtSliceMatch[1] : t;

  // Chuẩn hóa khoảng trắng bên trong "[ |" thành "[ |" và bắt các mẫu dạng "[ |Nữ", "[ |Nam", "[x|Nam", "[x|Nữ"
  const normalizedScan = scanSource.replace(/\[\s+\|/g, "[ |");
  const tokenRegex = /(\[\s?\||\[x\|)\s*(nam|nữ|nu)(?![a-zàáạảãâầấậẩẫăằắặẳẵéèẻẽẹêềếệểễíìỉĩịóòỏõọôồốộổỗơờớợởỡúùủũụưừứựửữýỳỷỹỵđ])/gi;

  let m;
  while ((m = tokenRegex.exec(normalizedScan)) !== null) {
    const rawPrefix = m[1].toLowerCase();
    const rawSex = m[2].toLowerCase() === "nu" ? "nữ" : m[2].toLowerCase();
    const exactToken = `${rawPrefix === "[ |" ? "[ |" : "[x|"}${rawSex === "nữ" ? "Nữ" : "Nam"}`;

    if (exactToken === "[ |Nữ") {
      gender = "nam";
      break;
    }
    if (exactToken === "[ |Nam") {
      gender = "nữ";
      break;
    }
    if (exactToken === "[x|Nam") {
      gender = "nam";
      break;
    }
    if (exactToken === "[x|Nữ") {
      gender = "nữ";
      break;
    }
  }

  if (!gender) {
    const fallbackSex = t.match(/(?:bệnh\s*nhân\s*)?(nam|nữ|nu)(?![a-zàáạảãâầấậẩẫăằắặẳẵéèẻẽẹêềếệểễíìỉĩịóòỏõọôồốộổỗơờớợởỡúùủũụưừứựửữýỳỷỹỵđ])/i);
    if (fallbackSex) {
      gender = fallbackSex[1].toLowerCase() === "nu" ? "nữ" : fallbackSex[1].toLowerCase();
    }
  }

  return gender && age ? `Bệnh nhân ${gender}, ${age} tuổi` : gender ? `Bệnh nhân ${gender}` : age ? `Bệnh nhân, ${age} tuổi` : "";
}
function extractLDVV(text) {
  const t = oneLine(text);
  let s = t;
  const anchor = /(?:nội\s*th\s*nhận|nội\s*tổng\s*hợp\s*nhận|khoa\s*nội\s*tổng\s*hợp\s*nhận)/ig;
  let a, last = -1;
  while ((a = anchor.exec(t)) !== null) last = a.index + a[0].length;
  if (last >= 0) s = t.slice(last);
  const starts = [/cách\s*nhập\s*viện/i, /bệnh\s*nhân\s*khai/i, /bệnh\s*phát/i, /cách\s*\d+\s*ngày/i, /cùng\s*ngày\s*nhập\s*viện/i];
  let start = -1;
  for (const re of starts) {
    const m = re.exec(s);
    if (m && (start < 0 || m.index < start)) start = m.index;
  }
  if (start >= 0) s = s.slice(start);
  const end = s.toLocaleLowerCase("vi").lastIndexOf("nhập viện");
  if (end >= 0) s = s.slice(0, end + "nhập viện".length);
  else {
    const stop = /\btiền\s*sử\b|\bts\s*:|\bkhám\s*:/i.exec(s);
    if (stop) s = s.slice(0, stop.index);
  }
  return oneLine(s);
}

function extractHistory(text) {
  const t = oneLine(text), re = /(?:tiền\s*sử\s*:|tiền\s*sử\b|\bts\s*:)/ig;
  let m, last = null;
  while ((m = re.exec(t)) !== null) last = m;
  if (!last) return "";
  let s = t.slice(last.index + last[0].length), end = s.length;
  for (const stop of [/\bkhám\s*:/i, /\s-\s*chẩn\s*đoán\s*:/i, /\bchẩn\s*đoán\s*:/i]) {
    const x = stop.exec(s);
    if (x && x.index < end) end = x.index;
  }
  return oneLine(s.slice(0, end).replace(/^[\s:,-]+/, ""));
}

function extractVitals(text) {
  const labels = [
    ["Mạch", /mạch\s*:\s*([^,;]+?)(?=\s*[,;]?\s*-?\s*(?:nhiệt độ|huyết áp|nhịp thở|cân nặng|chiều cao|bmi)\s*:|$)/i],
    ["Nhiệt độ", /nhiệt độ\s*:\s*([^,;]+?)(?=\s*[,;]?\s*-?\s*(?:mạch|huyết áp|nhịp thở|cân nặng|chiều cao|bmi)\s*:|$)/i],
    ["Huyết áp", /huyết áp\s*:\s*([^,;]+?)(?=\s*[,;]?\s*-?\s*(?:mạch|nhiệt độ|nhịp thở|cân nặng|chiều cao|bmi)\s*:|$)/i],
    ["Nhịp thở", /nhịp thở\s*:\s*([^,;]+?)(?=\s*[,;]?\s*-?\s*(?:mạch|nhiệt độ|huyết áp|cân nặng|chiều cao|bmi)\s*:|$)/i],
    ["Cân nặng", /cân nặng\s*:\s*([^,;]+?)(?=\s*[,;]?\s*-?\s*(?:mạch|nhiệt độ|huyết áp|nhịp thở|chiều cao|bmi)\s*:|$)/i],
    ["Chiều cao", /chiều cao\s*:\s*([^,;]+?)(?=\s*[,;]?\s*-?\s*(?:mạch|nhiệt độ|huyết áp|nhịp thở|cân nặng|bmi)\s*:|$)/i]
  ];
  return labels.flatMap(([label, re]) => {
    const m = re.exec(text);
    return m ? [`- ${label}: ${oneLine(m[1])}`] : [];
  }).join(", ");
}

function extractDiagnosis(text) {
  const t = oneLine(text);
  if (!t) return "";

  // Ưu tiên 1: Nếu nhận diện được nhãn "Chẩn đoán:" thì lấy từ sau nhãn đến cuối diễn tiến bệnh
  const re = /-\s*chẩn\s*đoán\s*:/ig;
  let m, last = null;
  while ((m = re.exec(t)) !== null) last = m;
  if (!last) {
    const alt = /chẩn\s*đoán\s*:/ig;
    while ((m = alt.exec(t)) !== null) last = m;
  }
  if (last) {
    return stripDoctorNames(t.slice(last.index + last[0].length));
  }

  // Ưu tiên 2: Không nhận diện được từ "Chẩn đoán:" -> quét phần diễn tiến bệnh,
  // gặp mã ICD-10 đầu tiên (ưu tiên mã trong danh sách đang dùng hoặc mã chuẩn [A-Z]\d{2}(?:\.\d{1,2})?)
  // thì lấy từ mã ICD-10 đó đến hết phần diễn tiến bệnh
  const icdRegex = /\b([A-TV-Z][0-9]{2}(?:\.[0-9]{1,2})?)\b/g;
  let match;
  while ((match = icdRegex.exec(t)) !== null) {
    const code = match[1].toUpperCase();
    const baseCode = code.split(".")[0];
    if (COMMON_ICD10_CODES.has(code) || COMMON_ICD10_CODES.has(baseCode)) {
      return stripDoctorNames(t.slice(match.index).replace(/^[,;\s-]+/, ""));
    }
  }

  // Dự phòng: bất kỳ mã ICD-10 chuẩn nào trong diễn tiến bệnh -> lấy đến cuối phần diễn tiến bệnh
  const anyIcd = /\b([A-TV-Z][0-9]{2}(?:\.[0-9]{1,2})?)\b/.exec(t);
  if (anyIcd) {
    return stripDoctorNames(t.slice(anyIcd.index).replace(/^[,;\s-]+/, ""));
  }

  return "";
}

function buildColumnBands(img, x, width, yStart = 0.18, yEnd = 0.99, steps = 4) {
  const bands = [];
  const stepH = (yEnd - yStart) / steps;
  for (let i = 0; i < steps; i++) {
    const y0 = yStart + i * stepH;
    const h = i === steps - 1 ? (yEnd - y0) : stepH;
    bands.push(enhance(cropCanvas(img, x, y0, width, h)));
  }
  return bands;
}

function splitTextByColumns(img) {
  return {
    patient: enhance(cropCanvas(img, 0, 0, 1, 0.205)),
    progressBands: buildColumnBands(img, 0.112, 0.378, 0.18, 0.99, 4),
    ordersBands: buildColumnBands(img, 0.488, 0.505, 0.18, 0.99, 4)
  };
}

async function pdfFirstPageImage(pdfDoc) {
  const page = await pdfDoc.getPage(1);
  const viewport = page.getViewport({ scale: 2 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  const img = new Image();
  img.src = canvas.toDataURL("image/png");
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
  return img;
}

async function runOCR(fileToScan = currentFile, version = scanVersion) {
  if (!fileToScan) return;
  const btn = $("runOcr");
  btn.disabled = true;
  setProgress(0, "Đang chuẩn bị nhận diện tờ điều trị…");
  const isCurrent = () => version === scanVersion && fileToScan === currentFile;
  try {
    const w = await getWorker();
    if (!isCurrent()) return;
    let pageImg = null;
    if (fileToScan.type === "application/pdf" || /\.pdf$/i.test(fileToScan.name)) {
      if (!window.pdfjsLib) throw new Error("Không tải được PDF.js. Kiểm tra kết nối Internet.");
      const data = await fileToScan.arrayBuffer();
      if (!isCurrent()) return;
      const doc = await pdfjsLib.getDocument({ data }).promise;
      if (!isCurrent()) return;
      pageImg = await pdfFirstPageImage(doc);
    } else {
      pageImg = await fileToImage(fileToScan);
    }
    if (!isCurrent()) return;

    const crops = splitTextByColumns(pageImg);
    setProgress(0.1, "Đang quét thông tin bệnh nhân…");
    const rPatient = await w.recognize(crops.patient, { rotateAuto: true });
    if (!isCurrent()) return;
    $("ocrPatient").value = oneLine(rPatient.data.text);

    // Quét toàn bộ cột 2, từ trên xuống dưới.
    const col2Lines = [];
    for (let i = 0; i < crops.progressBands.length; i++) {
      if (!isCurrent()) return;
      setProgress(0.15 + (i / crops.progressBands.length) * 0.35, `Đang quét cột 2 (${i + 1}/${crops.progressBands.length})…`);
      const resBand = await w.recognize(crops.progressBands[i], { rotateAuto: true });
      if (!isCurrent()) return;
      const rawBand = String(resBand.data.text || "").replace(/\r\n?/g, "\n");
      for (const ln of rawBand.split("\n")) {
        const cleanLn = stripDoctorNames(ln);
        if (cleanLn && !col2Lines.some(prev => norm(prev) === norm(cleanLn))) col2Lines.push(cleanLn);
      }
      $("ocrProgress").value = col2Lines.join("\n");
    }

    // Quét toàn bộ cột 3, từ trên xuống dưới.
    const col3Parts = [];
    for (let i = 0; i < crops.ordersBands.length; i++) {
      if (!isCurrent()) return;
      setProgress(0.52 + (i / crops.ordersBands.length) * 0.42, `Đang quét cột 3 (${i + 1}/${crops.ordersBands.length})…`);
      const resBand = await w.recognize(crops.ordersBands[i], { rotateAuto: true });
      if (!isCurrent()) return;
      const cleanBand = stripDoctorNames(resBand.data.text);
      if (cleanBand) col3Parts.push(cleanBand);
      $("ocrOrders").value = oneLine(col3Parts.join(" "));
    }

    if (!isCurrent()) return;
    setProgress(1, "Hoàn tất nhận diện và phân tích tự động");
    analyze(false);
    toast("Đã tự động nhận diện tờ điều trị và phân tích 8 thông tin.");
  } catch (e) {
    if (isCurrent()) {
      console.error(e);
      toast("Lỗi OCR: " + (e.message || e));
    }
  } finally {
    if (isCurrent()) {
      btn.disabled = false;
      setTimeout(() => {
        if (isCurrent()) $("progressArea").classList.add("hidden");
      }, 1800);
    }
  }
}

function setDocument(file) {
  if (!file) return;
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isPdf && !file.type.startsWith("image/")) {
    toast("Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc PDF.");
    return;
  }

  // Mỗi tài liệu mới tạo một phiên quét; kết quả của phiên cũ sẽ bị bỏ qua.
  const version = ++scanVersion;
  currentFile = file;
  if (documentUrl) URL.revokeObjectURL(documentUrl);
  documentUrl = URL.createObjectURL(file);
  $("imageName").textContent = file.name || "Tờ điều trị đã dán";
  $("imageWrap").classList.remove("hidden");
  $("dropzone").classList.add("hidden");
  $("preview").classList.toggle("hidden", isPdf);
  $("pdfCanvas").classList.add("hidden");
  $("pdfFrame").classList.toggle("hidden", !isPdf);
  if (isPdf) {
    $("pdfFrame").src = documentUrl + "#page=1&view=FitH";
    $("pageInfo").textContent = "PDF · Trang 1";
  } else {
    $("pdfFrame").removeAttribute("src");
    $("preview").src = documentUrl;
    $("pageInfo").textContent = "Ảnh · 1 tờ";
  }

  // Xóa dữ liệu tờ trước để không trộn lẫn với tài liệu vừa thay thế.
  ids.concat(outputIds).forEach(id => { $(id).value = ""; });
  $("symptomReview").innerHTML = "";
  $("runOcr").disabled = true;
  setProgress(0, "Đã thêm tờ điều trị. Chuẩn bị tự động nhận diện…");
  toast("Đã thêm tờ điều trị. Bắt đầu nhận diện tự động…");
  // Chờ giao diện cập nhật xong rồi bắt đầu OCR; không cần nhấn nút.
  setTimeout(() => {
    if (version === scanVersion && file === currentFile) runOCR(file, version);
  }, 80);
}

function clearAll() {
  ++scanVersion;
  currentFile = null;
  if (documentUrl) URL.revokeObjectURL(documentUrl);
  documentUrl = null;
  $("fileInput").value = "";
  $("preview").removeAttribute("src");
  $("pdfFrame").removeAttribute("src");
  $("imageWrap").classList.add("hidden");
  $("dropzone").classList.remove("hidden");
  ids.concat(outputIds).forEach(id => $(id).value = "");
  $("symptomReview").innerHTML = "";
  $("progressArea").classList.add("hidden");
  $("runOcr").disabled = true;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("Đã sao chép.");
  } catch (e) {
    toast("Không thể sao chép tự động. Chọn văn bản và nhấn Ctrl+C.");
  }
}

function copyAll() {
  const labels = ["LDVV", "Tiền sử", "Sinh hiệu", "CĐHA", "BN", "Tóm tắt", "Chẩn đoán", "Điều trị"];
  const text = outputIds.map((id, i) => `${i + 1}) ${labels[i]}: ${i === 5 ? $(id).value.trim() : oneLine($(id).value)}`).join("\n");
  copyText(text);
}

function autoSizeResultFields() {
  outputIds.forEach(id => {
    const field = $(id);
    if (!field) return;
    field.style.height = "auto";
    field.style.height = Math.max(88, field.scrollHeight + 2) + "px";
  });
}

function analyze(showToast = false) {
  const rawP = $("ocrPatient").value;
  const rawD = $("ocrProgress").value;
  const rawO = $("ocrOrders").value;

  const p = oneLine(rawP);
  const d = String(rawD || "");
  const o = oneLine(rawO);

  const vals = [
    extractLDVV(d),
    extractHistory(d),
    extractVitals(d),
    extractImaging(o),
    extractPatient(p),
    extractExamination(rawD),
    extractDiagnosis(d),
    extractTreatment(o)
  ];
  vals.forEach((v, i) => $(outputIds[i]).value = i === 5 ? v : stripDoctorNames(v));
  requestAnimationFrame(autoSizeResultFields);
  if (showToast) toast("Đã phân tích 8 trường thông tin.");
}

let autoAnalyzeTimer = null;
function scheduleAutoAnalyze() {
  clearTimeout(autoAnalyzeTimer);
  autoAnalyzeTimer = setTimeout(() => analyze(false), 120);
}

/* ================= FAST LIBRARY (ONLY NORMAL, IMAGING, MEDICATIONS) ================= */
function uid() {
  return "lib-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function libraryDefaults() {
  return {
    version: 4,
    imaging: [
      { id: uid(), name: "Điện tim", aliases: ["điện tim", "điện tâm đồ", "điện tim thường"], abbreviations: ["ECG", "EKG"], notes: "" },
      { id: uid(), name: "X-quang ngực", aliases: ["x quang ngực", "xq ngực"], abbreviations: ["XQ ngực"], notes: "" },
      { id: uid(), name: "Siêu âm bụng", aliases: ["siêu âm ổ bụng"], abbreviations: ["SA bụng"], notes: "" }
    ],
    medications: [
      { id: uid(), original: "Ceftriaxon; Cefotaxim; Amoxicillin; Ciprofloxacin; Azithromycin; Levofloxacin", aliases: ["ceftriaxone", "cefotaxime", "amoxicilin", "ciprofloxacin", "azithromycin", "levofloxacin", "kháng sinh"], output: "Kháng sinh", rule: "Có >= 1 kháng sinh -> xuất Kháng sinh", notes: "" },
      { id: uid(), original: "Pantoprazol; Omeprazol; Esomeprazol; Rabeprazol; Lansoprazol", aliases: ["pantoprazole", "omeprazole", "esomeprazole", "vintolox", "ppi"], output: "PPI", rule: "Có >= 1 thuốc PPI -> xuất PPI", notes: "" },
      { id: uid(), original: "Atorvastatin; Rosuvastatin; Simvastatin", aliases: ["atorvastatin", "rosuvastatin", "simvastatin", "statin"], output: "Statin", rule: "Có >= 1 thuốc Statin -> xuất Statin", notes: "" },
      { id: uid(), original: "Natri clorid 0,9%; Glucose 5%; Ringer lactate", aliases: ["natri clorid", "sodium chloride injection", "nacl 0,9%", "dịch truyền"], output: "Dịch truyền", rule: "Có >= 1 dịch truyền -> xuất Dịch truyền", notes: "" }
    ]
  };
}

function dbOpen() {
  return new Promise((resolve, reject) => {
    if (!indexedDB) return reject(Error("IndexedDB không khả dụng"));
    const r = indexedDB.open("ToDieuTriLibraryDB", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("data");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function persistLibraries() {
  localStorage.setItem("ttd_library_v4", JSON.stringify(libraries));
  try {
    const db = await dbOpen();
    await new Promise((res, rej) => {
      const tx = db.transaction("data", "readwrite");
      tx.objectStore("data").put(libraries, "libraries");
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  } catch (e) {
    console.warn("Dùng localStorage dự phòng", e);
  }
}

async function initializeLibraries() {
  let d = null;
  try {
    const db = await dbOpen();
    d = await new Promise((res, rej) => {
      const r = db.transaction("data").objectStore("data").get("libraries");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    db.close();
  } catch (e) {}
  if (!d) {
    try { d = JSON.parse(localStorage.getItem("ttd_library_v4") || "null"); } catch (e) {}
  }
  if (!d) d = libraryDefaults();
  for (const g of LIB_GROUPS) {
    if (!Array.isArray(d[g])) d[g] = [];
  }
  libraries = d;
  renderLibraryManager();
}

const groupTitle = g => ({ imaging: "CĐHA", medications: "thuốc" }[g]);

function termsOf(x, g) {
  return g === "imaging"
      ? [x.name, ...(x.aliases || []), ...(x.abbreviations || [])]
      : [x.original, ...(x.aliases || []), x.output];
}

function updateTabCounts() {
  if (!libraries) return;
  for (const g of LIB_GROUPS) {
    const el = $("count-" + g);
    if (el) el.textContent = libraries[g].length;
  }
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escapeAttr(s) { return escapeHtml(s); }

function qInput(id, label, placeholder) {
  return `<label class="q-field"><span>${label}</span><input id="${id}" placeholder="${placeholder}"></label>`;
}

function renderEditorFields() {
  const g = $("libraryGroup").value;
  let fields = "";
  if (g === "imaging") {
    fields = qInput("fName", "Tên CĐHA chuẩn hóa *", "VD: Điện tim")
           + qInput("fAliases", "Từ khóa nhận diện (dấu ;)", "VD: điện tâm đồ; điện tim thường")
           + qInput("fAbbr", "Viết tắt (dấu ;)", "VD: ECG; EKG");
  } else if (g === "medications") {
    fields = qInput("fOutput", "Nhóm điều trị xuất ra *", "VD: Kháng sinh / PPI / Statin")
           + qInput("fName", "Danh sách thuốc thuộc nhóm (dấu ;)", "VD: Ceftriaxon; Cefotaxim; Amoxicillin")
           + qInput("fAliases", "Tên gọi khác / biệt dược (dấu ;)", "VD: ceftriaxone; cefotaxime");
  }
  $("libraryFields").innerHTML = fields;
  $("libraryFields").querySelectorAll("input").forEach(inp => {
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveLibraryItem();
      }
    });
  });
}

function renderLibraryManager() {
  if (!libraries) return;
  updateTabCounts();
  const g = $("libraryGroup").value;
  const q = norm($("librarySearch").value || "");
  const items = libraries[g].filter(x => !q || norm(JSON.stringify(x)).includes(q));

  if (!items.length) {
    $("libraryItems").innerHTML = '<p class="lib-empty">Chưa có mục nào khớp từ khóa. Nhập phía trên và nhấn <b>Enter</b> để thêm nhanh.</p>';
  } else {
    const isMed = g === "medications";
    const col1Header = g === "imaging" ? "Tên CĐHA" : "Nhóm điều trị (Đầu ra)";
    const col2Header = isMed ? "Danh sách thuốc thuộc nhóm" : "Từ khóa / Đồng nghĩa / Viết tắt";
    const col3Header = isMed ? "Tên gọi khác / Biệt dược" : "";

    const rows = items.map(x => {
      const mainVal = isMed ? x.output : x.name;
      const col2Val = isMed ? (x.original || "") : termsOf(x, g).slice(1).filter(Boolean).join("; ");
      const aliasesStr = (x.aliases || []).join("; ");
      const orderIndex = libraries[g].findIndex(a => a.id === x.id);
      return `<tr>
        <td class="lib-main-term">${isMed ? `<span class="lib-out-pill">${escapeHtml(mainVal)}</span>` : escapeHtml(mainVal)}</td>
        <td><span class="lib-sub-terms">${escapeHtml(col2Val || "—")}</span></td>
        ${isMed ? `<td class="lib-sub-terms">${escapeHtml(aliasesStr || "—")}</td>` : ""}
        <td class="lib-row-actions">
          ${isMed ? `<button type="button" class="text-btn" data-move-up="${x.id}" ${orderIndex === 0 ? "disabled" : ""} title="Ưu tiên hiển thị trước">↑</button>
          <button type="button" class="text-btn" data-move-down="${x.id}" ${orderIndex === libraries[g].length - 1 ? "disabled" : ""} title="Ưu tiên hiển thị sau">↓</button>` : ""}
          <button type="button" class="text-btn" data-edit="${x.id}">Sửa</button>
          <button type="button" class="text-btn danger" data-delete="${x.id}">Xóa</button>
        </td>
      </tr>`;
    }).join("");

    $("libraryItems").innerHTML = `<table class="lib-table">
      <thead><tr>
        <th>${col1Header}</th>
        <th>${col2Header}</th>
        ${isMed ? `<th>${col3Header}</th>` : ""}
        <th style="text-align:right">Thao tác</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  }

  $("libraryItems").querySelectorAll("[data-edit]").forEach(b => b.onclick = () => editLibraryItem(b.dataset.edit));
  $("libraryItems").querySelectorAll("[data-delete]").forEach(b => b.onclick = () => deleteLibraryItem(b.dataset.delete));
  $("libraryItems").querySelectorAll("[data-move-up]").forEach(b => b.onclick = () => moveMedicationPriority(b.dataset.moveUp, -1));
  $("libraryItems").querySelectorAll("[data-move-down]").forEach(b => b.onclick = () => moveMedicationPriority(b.dataset.moveDown, 1));
}

function moveMedicationPriority(id, direction) {
  const list = libraries?.medications || [];
  const index = list.findIndex(item => item.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return;
  [list[index], list[target]] = [list[target], list[index]];
  persistLibraries();
  renderLibraryManager();
  scheduleAutoAnalyze();
  toast("Đã cập nhật thứ tự ưu tiên nhóm điều trị.");
}

function splitList(v) {
  return String(v || "").split(";").map(x => x.trim()).filter(Boolean);
}

function selectLibraryGroup(g) {
  $("libraryGroup").value = g;
  document.querySelectorAll(".lib-tab").forEach(btn => btn.classList.toggle("active", btn.dataset.group === g));
  resetLibraryEditor();
  renderLibraryManager();
}

function editLibraryItem(id) {
  const g = $("libraryGroup").value, x = libraries[g].find(a => a.id === id);
  if (!x) return;
  $("libraryEditId").value = id;
  $("libraryEditorTitle").textContent = "✏️ Đang sửa mục thư viện";
  $("libraryCancelEdit").classList.remove("hidden");
  $("fName").value = g === "medications" ? x.original : x.name;
  $("fAliases").value = (x.aliases || []).join("; ");
  if ($("fAbbr")) $("fAbbr").value = (x.abbreviations || []).join("; ");
  if ($("fOutput")) $("fOutput").value = x.output || "";
  if (g === "medications" && $("fOutput")) $("fOutput").focus();
  else $("fName").focus();
}

function resetLibraryEditor() {
  $("libraryEditId").value = "";
  $("libraryEditorTitle").textContent = "+ Thêm nhanh vào thư viện";
  $("libraryCancelEdit").classList.add("hidden");
  renderEditorFields();
}

function saveLibraryItem() {
  const g = $("libraryGroup").value, id = $("libraryEditId").value;
  let name = $("fName").value.trim();
  if (g === "medications") {
    const outVal = $("fOutput").value.trim();
    if (!outVal) { toast("Vui lòng nhập nhóm điều trị xuất ra (VD: Kháng sinh, PPI, Statin)."); $("fOutput").focus(); return; }
    if (!name) name = outVal;
  } else if (!name) {
    toast("Vui lòng nhập nội dung cần lưu."); $("fName").focus(); return;
  }

  const aliases = splitList($("fAliases").value);
  const existing = id ? libraries[g].find(a => a.id === id) : null;
  let x = { id: id || uid(), aliases, notes: existing?.notes || "" };

  if (g === "imaging") Object.assign(x, { name, abbreviations: splitList($("fAbbr").value) });
  if (g === "medications") {
    Object.assign(x, { original: name, output: $("fOutput").value.trim(), rule: existing?.rule || "Chuẩn hóa nhóm điều trị" });
  }

  const dup = libraries[g].find(a => a.id !== id && termsOf(a, g).some(t => termsOf(x, g).some(u => norm(t) === norm(u))));
  if (dup && !confirm("Đã có mục tương đương: " + (dup.name || dup.text || dup.original || dup.output) + ". Vẫn lưu?")) return;

  if (id) libraries[g] = libraries[g].map(a => a.id === id ? x : a);
  else libraries[g].push(x);

  persistLibraries();
  resetLibraryEditor();
  scheduleAutoAnalyze();
  renderLibraryManager();
  toast(id ? "Đã cập nhật thư viện." : "Đã lưu vào thư viện.");
  if (g === "medications" && $("fOutput")) $("fOutput").focus();
  else if ($("fName")) $("fName").focus();
}

function deleteLibraryItem(id) {
  const g = $("libraryGroup").value, x = libraries[g].find(a => a.id === id);
  if (!x) return;
  libraries[g] = libraries[g].filter(a => a.id !== id);
  persistLibraries();
  scheduleAutoAnalyze();
  renderLibraryManager();
  toast("Đã xóa: " + (x.name || x.text || x.original || x.output));
}

// Tách toàn bộ phần thăm khám từ OCR2 (hỗ trợ cả văn bản nhiều dòng chưa chuẩn hóa 1 hàng và 1 hàng)
// Không kiểm tra bình thường/bất thường; in ra toàn bộ phần thăm khám
function extractExamination(rawText) {
  const raw = String(rawText || "").replace(/\r\n?/g, "\n");
  if (!raw.trim()) return "";

  const lines = raw.split("\n").map(l => oneLine(l)).filter(Boolean);
  const joined = oneLine(raw);

  // Tìm vị trí bắt đầu phần thăm khám:
  // Trường hợp A: có nhãn "Khám:" hoặc "Thăm khám:"
  let examStartIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^(?:thăm\s*khám|khám)\s*:/i.test(lines[i])) {
      examStartIdx = i;
      break;
    }
  }

  let examLines = [];
  if (examStartIdx >= 0) {
    // Lấy sau nhãn "Khám:" / "Thăm khám:" trên dòng đó (nếu có) và các dòng tiếp theo cho tới Tiền sử / Chẩn đoán / ICD-10
    const firstLineRest = lines[examStartIdx].replace(/^(?:thăm\s*khám|khám)\s*:\s*/i, "").trim();
    if (firstLineRest) examLines.push(firstLineRest);
    for (let i = examStartIdx + 1; i < lines.length; i++) {
      const ln = lines[i];
      if (/^(?:tiền\s*sử|ts)\s*:/i.test(ln) || /^(?:-\s*)?chẩn\s*đoán\s*:/i.test(ln) || /^[A-TV-Z][0-9]{2}(?:\.[0-9]{1,2})?\s*[-–—:]/i.test(ln)) {
        break;
      }
      examLines.push(ln);
    }
  } else {
    // Trường hợp B: tờ điều trị không ghi chữ "Khám:" mà đặt thăm khám ngay sau đoạn bệnh sử/nhập viện
    // và trước "ts:" / "tiền sử:" / "Chẩn đoán:" / mã ICD-10
    let startAfterLdvw = 0;
    for (let i = 0; i < lines.length; i++) {
      if (/nhập\s*viện\s*$/i.test(lines[i]) || /->\s*nhập\s*viện/i.test(lines[i])) {
        startAfterLdvw = i + 1;
      }
    }
    if (startAfterLdvw === 0) {
      // Bỏ qua các dòng sinh hiệu đầu trang nếu có
      while (startAfterLdvw < lines.length && /^-?\s*(?:mạch|nhiệt độ|huyết áp|nhịp thở|cân nặng|chiều cao|bmi)\s*:/i.test(lines[startAfterLdvw])) {
        startAfterLdvw++;
      }
      if (startAfterLdvw < lines.length && /^nội\s*th\s*nhận$/i.test(lines[startAfterLdvw])) {
        startAfterLdvw++;
        while (startAfterLdvw < lines.length && !/^(?:bệnh\s*tỉnh|da\s*niêm|chi\s*ấm|tim\s*đều|phổi|bụng)/i.test(lines[startAfterLdvw])) {
          startAfterLdvw++;
        }
      }
    }

    for (let i = startAfterLdvw; i < lines.length; i++) {
      const ln = lines[i];
      if (/^(?:tiền\s*sử|ts)\s*:/i.test(ln) || /^(?:-\s*)?chẩn\s*đoán\s*:/i.test(ln) || /^[A-TV-Z][0-9]{2}(?:\.[0-9]{1,2})?\s*[-–—:]/i.test(ln)) {
        break;
      }
      examLines.push(ln);
    }
  }

  // Gộp các dòng bị ngắt giữa câu (ví dụ "Đau thượng vị âm ĩ, ợ chua" + "nóng rát sau xương ức" hoặc "khi thay đổi tư" + "thế")
  const merged = [];
  for (const ln of examLines) {
    const cleanLn = ln.replace(/^[\s•\-]+/, "").trim();
    if (!cleanLn) continue;
    if (merged.length > 0 && /^[a-zàáạảãâầấậẩẫăằắặẳẵéèẻẽẹêềếệểễíìỉĩịóòỏõọôồốộổỗơờớợởỡúùủũụưừứựửữýỳỷỹỵđ]/.test(cleanLn)) {
      merged[merged.length - 1] = oneLine(merged[merged.length - 1] + " " + cleanLn);
    } else {
      merged.push(cleanLn);
    }
  }

  // Nếu người dùng dán sẵn 1 hàng (chỉ có 1 phần tử dài), tách các mệnh đề thăm khám nằm giữa sau "nhập viện" và trước "ts:"/"chẩn đoán:"
  if (merged.length === 1 && merged[0].length > 120) {
    let seg = joined;
    const afterNv = /nhập\s*viện\s+/i.exec(seg);
    if (afterNv) seg = seg.slice(afterNv.index + afterNv[0].length);
    const stopIdx = seg.search(/(?:\btiền\s*sử\b|\bts\s*:|-\s*chẩn\s*đoán\s*:|\bchẩn\s*đoán\s*:|\b[A-TV-Z][0-9]{2}(?:\.[0-9]{1,2})?\b)/i);
    if (stopIdx >= 0) seg = seg.slice(0, stopIdx);
    const parts = seg.split(/\s+(?=(?:bệnh\s+tỉnh|da\s+niêm|chi\s+ấm|chóng\s+mặt|đi\s+đứng|tê\s+bì|đau\s+thượng|buồn\s+nôn|tim\s+đều|phổi\s+không|bụng\s+mềm)\b)/i)
      .map(p => oneLine(p.replace(/^[\s,.;\-]+/, "")))
      .filter(Boolean);
    if (parts.length > 1) return parts.map(p => "- " + p).join("\n");
  }

  return merged.map(item => "- " + item).join("\n");
}

function extractImaging(text) {
  const t = oneLine(text), m = /chẩn\s*đoán\s*hình\s*ảnh|cận\s*lâm\s*sàng|chỉ\s*định/i.exec(t);
  let part = m ? t.slice(m.index + m[0].length) : t;
  const end = /thuốc\s*\/?\s*dịch\s*truyền/i.exec(part);
  if (end) part = part.slice(0, end.index);
  return [...new Set((libraries?.imaging || []).filter(x => termsOf(x, "imaging").some(k => norm(part).includes(norm(k)))).map(x => x.name))].join("; ");
}

function extractTreatment(text) {
  const t = oneLine(text);
  const m = /thuốc\s*\/?\s*dịch\s*truyền/i.exec(t);
  const s = m ? t.slice(m.index + m[0].length) : t;
  const nPart = norm(s);
  const found = [];

  for (const item of (libraries?.medications || [])) {
    const rawTerms = [item.original, ...(item.aliases || [])]
      .flatMap(v => String(v || "").split(/[;,]/))
      .map(x => norm(x))
      .filter(Boolean);
    const hasMatch = rawTerms.some(k => nPart.includes(k));
    const outGroup = oneLine(item.output);
    if (hasMatch && outGroup && !found.includes(outGroup)) {
      found.push(outGroup);
    }
  }

  const symptomTx = "Điều trị triệu chứng";
  const withoutTx = found.filter(x => norm(x) !== norm(symptomTx));
  withoutTx.push(symptomTx);
  return withoutTx.join("; ");
}

function libraryData() {
  return { format: "to-dieu-tri-libraries", version: 4, exportedAt: new Date().toISOString(), libraries };
}
function downloadJson(data, name) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportLibraries() { downloadJson(libraryData(), "thu-vien-to-dieu-tri-v4.json"); toast("Đã xuất toàn bộ thư viện JSON."); }
function exportCurrentGroup() {
  const g = $("libraryGroup").value;
  downloadJson({ format: "to-dieu-tri-libraries", version: 4, group: g, data: libraries[g] }, "thu-vien-" + g + "-v4.json");
  toast("Đã xuất nhóm " + groupTitle(g) + ".");
}

async function importLibraries(file) {
  try {
    const raw = JSON.parse(await file.text()), d = raw.libraries || raw;
    if (raw.group && Array.isArray(raw.data)) {
      if (!LIB_GROUPS.includes(raw.group)) throw Error("Tên nhóm thư viện không hợp lệ.");
      d = { ...libraries, [raw.group]: raw.data };
    }
    for (const g of LIB_GROUPS) {
      if (!Array.isArray(d[g])) d[g] = libraries[g] || [];
    }
    const mode = prompt("Gõ G để gộp (giữ dữ liệu cũ), hoặc T để thay thế toàn bộ. Nhấn Hủy để dừng.", "G");
    if (!mode) return;
    const replace = mode.toUpperCase() === "T";
    if (!replace && mode.toUpperCase() !== "G") throw Error("Lựa chọn không hợp lệ.");
    let added = 0, skipped = 0, updated = 0;
    for (const g of LIB_GROUPS) {
      if (replace) { libraries[g] = d[g].map(x => ({ ...x, id: x.id || uid() })); added += libraries[g].length; continue; }
      for (const item of d[g]) {
        const dupe = libraries[g].find(x => termsOf(x, g).some(a => termsOf(item, g).some(b => norm(a) === norm(b))));
        if (dupe) {
          if (confirm("Mục trùng trong " + groupTitle(g) + ": " + (item.name || item.text || item.original || item.output) + ". Cập nhật?")) {
            Object.assign(dupe, item, { id: dupe.id }); updated++;
          } else skipped++;
        } else {
          libraries[g].push({ ...item, id: item.id || uid() }); added++;
        }
      }
    }
    await persistLibraries();
    renderLibraryManager();
    toast(`Nhập xong: thêm ${added}, cập nhật ${updated}, bỏ qua ${skipped}.`);
  } catch (e) {
    toast("Không thể nhập: " + e.message);
  }
}

/* Tự điều chỉnh chiều cao 8 ô kết quả theo toàn bộ nội dung */
outputIds.forEach(id => {
  const field = $(id);
  field.addEventListener("input", autoSizeResultFields);
});
window.addEventListener("resize", autoSizeResultFields);

/* EVENT LISTENERS */
$("chooseBtn").addEventListener("click", () => $("fileInput").click());
$("dropzone").addEventListener("click", e => { if (e.target.id !== "chooseBtn") $("fileInput").click(); });
$("fileInput").addEventListener("change", e => { const f = e.target.files[0]; setDocument(f); e.target.value = ""; });
$("removeImage").addEventListener("click", clearAll);
$("runOcr").addEventListener("click", runOCR);
$("parseBtn").addEventListener("click", () => analyze(true));

$("clearAll").addEventListener("click", clearAll);
$("copyAll").addEventListener("click", copyAll);
$("copyAllTop").addEventListener("click", copyAll);
window.addEventListener("keydown", e => {
  if (e.key === "F9") {
    e.preventDefault();
    copyAll();
  }
});
document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => copyText($(b.dataset.copy).value)));

["dragenter", "dragover"].forEach(ev => $("dropzone").addEventListener(ev, e => { e.preventDefault(); $("dropzone").classList.add("drag"); }));
["dragleave", "drop"].forEach(ev => $("dropzone").addEventListener(ev, e => { e.preventDefault(); $("dropzone").classList.remove("drag"); }));
$("dropzone").addEventListener("drop", e => setDocument(e.dataTransfer.files[0]));
document.addEventListener("paste", e => {
  const items = [...(e.clipboardData?.items || [])], it = items.find(x => x.type.startsWith("image/"));
  if (it) { const f = it.getAsFile(); if (f) setDocument(f); }
});

["ocrPatient", "ocrOrders"].forEach(id => {
  $(id).addEventListener("paste", () => setTimeout(() => { $(id).value = oneLine($(id).value); scheduleAutoAnalyze(); }, 0));
  $(id).addEventListener("input", () => {
    const el = $(id), start = el.selectionStart, end = el.selectionEnd;
    if (/[\r\n\t]/.test(el.value)) {
      const normalized = oneLine(el.value);
      el.value = normalized;
      try { el.setSelectionRange(Math.min(start, normalized.length), Math.min(end, normalized.length)); } catch (_) {}
    }
    scheduleAutoAnalyze();
  });
});
$("ocrProgress").addEventListener("input", scheduleAutoAnalyze);
$("ocrProgress").addEventListener("paste", scheduleAutoAnalyze);

document.querySelectorAll(".lib-tab").forEach(btn => btn.addEventListener("click", () => selectLibraryGroup(btn.dataset.group)));
$("librarySearch").addEventListener("input", renderLibraryManager);
$("librarySaveItem").addEventListener("click", saveLibraryItem);
$("libraryCancelEdit").addEventListener("click", resetLibraryEditor);
$("exportLibraries").addEventListener("click", exportLibraries);
$("exportGroup").addEventListener("click", exportCurrentGroup);
$("importLibrariesBtn").addEventListener("click", () => $("importLibrariesFile").click());
$("importLibrariesFile").addEventListener("change", e => { if (e.target.files[0]) importLibraries(e.target.files[0]); e.target.value = ""; });

$("symptomReview").innerHTML = "";
libraries = libraryDefaults();
resetLibraryEditor();
initializeLibraries().catch(e => {
  console.error(e);
  libraries = libraryDefaults();
  renderLibraryManager();
  toast("Đang dùng thư viện mặc định.");
});

if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(() => {});
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); window.deferredPrompt = e; $("installBtn").classList.remove("hidden"); });
$("installBtn").addEventListener("click", async () => { if (window.deferredPrompt) { window.deferredPrompt.prompt(); window.deferredPrompt = null; } });
})();
