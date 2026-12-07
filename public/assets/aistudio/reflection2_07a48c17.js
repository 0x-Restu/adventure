"use strict";

const STORAGE_KEY = "fractionAdventure.episode2.reflection.v1";
const STEPS = [
  ["S21", "Reflection Orientation", "assets/overlays/OV_E02_REF_S21_A.png"],
  ["S22", "Concept Reflection", "assets/overlays/OV_E02_REF_S22_B.png"],
  ["S23", "Conflict Reflection", "assets/overlays/OV_E02_REF_S23_B.png"],
  ["S24", "Representation Reflection", "assets/overlays/OV_E02_REF_S24_B.png"],
  ["S25", "Algorithm Reflection", "assets/overlays/OV_E02_REF_S25_B.png"],
  ["S26", "Context Reflection", "assets/overlays/OV_E02_REF_S26_B.png"],
  ["S27", "Strategy Reflection", "assets/overlays/OV_E02_REF_S27_B.png"],
  ["S28", "Affective Reflection", "assets/overlays/OV_E02_REF_S28_B.png"],
  ["S29", "Confidence Check", "assets/overlays/OV_E02_REF_S29_A.png"],
  ["S30", "Episode Completion", "assets/overlays/OV_E02_REF_S30_A.png"]
].map(([id, title, overlay]) => ({
  id,
  title,
  overlay,
  background: `assets/backgrounds/BG_E02_REF_${id}.png`
}));

const DEFAULT_ANSWERS = {
  concept: "",
  conceptMeaning: "",
  conflict: "",
  conflictReason: "",
  representation: "",
  representationReason: "",
  reciprocal: "",
  algorithmReason: "",
  contexts: [],
  contextExample: "",
  strategy: "",
  strategyExample: "",
  emotion: "",
  affectiveNote: "",
  confidence: "",
  confidenceNote: "",
  completed: false
};

const elements = {
  background: document.querySelector("#scene-background"),
  overlay: document.querySelector("#scene-art"),
  interactions: document.querySelector("#scene-interactions"),
  status: document.querySelector("#reflection-status"),
  previous: document.querySelector("#previous-button"),
  next: document.querySelector("#next-button"),
  progressLabel: document.querySelector("#progress-label"),
  progressFill: document.querySelector("#progress-fill"),
  reset: document.querySelector("#reset-button")
};

let storageNotice = "";
let answers = readAnswers();
let stepIndex = 0;

function readAnswers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...DEFAULT_ANSWERS };
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new TypeError("Reflection data must be an object");
    }
    const restored = { ...DEFAULT_ANSWERS, ...parsed };
    if (!Array.isArray(restored.contexts)) restored.contexts = [];
    return restored;
  } catch (error) {
    storageNotice = "Jawaban tersimpan tidak dapat dibaca. Refleksi baru dimulai.";
    return { ...DEFAULT_ANSWERS };
  }
}

function saveAnswers() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    storageNotice = "";
  } catch (error) {
    storageNotice = "Penyimpanan tidak tersedia; jawaban hanya tersimpan selama halaman ini terbuka.";
  }
}

function currentStep() {
  return STEPS[stepIndex];
}

function addElement(tag, className, parent, text = "") {
  const element = document.createElement(tag);
  element.className = className;
  if (text) element.textContent = text;
  parent.append(element);
  return element;
}

function addInput(parent, key, label, placeholder) {
  const input = addElement("textarea", "scene-entry", parent);
  if (parent.classList.contains("scene-secondary")) parent.classList.add("with-entry");
  input.maxLength = 500;
  input.rows = 2;
  input.value = answers[key];
  input.placeholder = placeholder;
  input.setAttribute("aria-label", label);
  input.addEventListener("input", () => {
    answers[key] = input.value;
    saveAnswers();
    elements.status.textContent = storageNotice;
    updateNavigation();
  });
  return input;
}

function makeZone(className) {
  return addElement("div", className, elements.interactions);
}

function addChoiceGroup(parent, key, items, { multiple = false, compact = false, rating = false } = {}) {
  const list = addElement("div", `choice-list${compact ? " compact" : ""}${rating ? " rating" : ""}`, parent);
  for (const [label, value] of items) {
    const option = document.createElement("label");
    const input = document.createElement("input");
    input.type = multiple ? "checkbox" : "radio";
    input.name = key;
    input.value = value;
    input.checked = multiple ? answers[key].includes(value) : answers[key] === value;
    input.addEventListener("change", () => {
      if (multiple) {
        answers[key] = input.checked
          ? [...new Set([...answers[key], value])]
          : answers[key].filter((choice) => choice !== value);
      } else {
        answers[key] = value;
      }
      saveAnswers();
      updateNavigation();
    });
    option.append(input, document.createTextNode(label));
    list.append(option);
  }
  parent.append(list);
}

function renderStep() {
  const step = currentStep();
  elements.background.src = step.background;
  elements.background.alt = `${step.id}: ${step.title}`;
  elements.overlay.src = step.overlay;
  elements.overlay.alt = "";
  elements.interactions.replaceChildren();
  elements.interactions.classList.toggle("two-panels", step.overlay.endsWith("_B.png"));
  elements.status.textContent = storageNotice;

  const narration = addElement("div", "scene-narration", elements.interactions);
  narration.setAttribute("aria-live", "polite");
  narration.textContent = narrationFor(step.id);
  const main = makeZone("scene-main");
  const secondary = makeZone("scene-secondary");
  renderScene(step.id, main, secondary);
  updateNavigation();
}

function narrationFor(scene) {
  const narration = {
    S21: "Selamat datang kembali. Ingat perjalananmu memahami pembagian pecahan di Episode 2.",
    S22: "Ceritakan makna pembagian sebagai pengukuran dengan bahasamu sendiri.",
    S23: "Periksa ukuran unit pembagi. Unit yang lebih kecil dapat termuat lebih banyak kali.",
    S24: "Pilih representasi yang paling membantumu melihat banyaknya unit yang termuat.",
    S25: "Aturan kebalikan tetap perlu dijelaskan melalui hubungan antarunit.",
    S26: "Hubungkan pembagian pecahan dengan situasi nyata yang kamu pahami.",
    S27: "Pikirkan strategi yang paling membantumu menyelesaikan tantangan.",
    S28: "Refleksikan perasaanmu selama belajar; tidak ada jawaban perasaan yang salah.",
    S29: "Pilih tingkat keyakinanmu dengan jujur.",
    S30: "Perjalanan Episode 2 selesai. Lihat kembali hal penting yang sudah kamu pelajari."
  };
  return narration[scene];
}

function renderScene(scene, main, secondary) {
  if (scene === "S21") {
    addElement("p", "scene-intro", main, "Ruang Refleksi · Makna Pembagian Pecahan");
    addElement("p", "scene-summary", secondary, "Mari rangkum konsep, model, strategi, dan pengalamanmu dari Misi 1 sampai Misi 4.");
  } else if (scene === "S22") {
    addElement("p", "scene-summary", main, "Apa arti 3/4 ÷ 1/4? Pilih makna yang sesuai.");
    addChoiceGroup(main, "conceptMeaning", [
      ["Berapa banyak unit 1/4 termuat dalam 3/4.", "measurement"],
      ["Mengalikan 3/4 dengan 1/4.", "multiply"],
      ["Membagi 3/4 menjadi empat bagian sama besar.", "partition"]
    ]);
    addInput(secondary, "concept", "Jelaskan arti pembagian pecahan", "Jelaskan dengan kata-katamu sendiri...");
    const model = document.createElement("img");
    model.className = "inline-model";
    model.src = "assets/icons/MODEL_quarter_unit.png";
    model.alt = "Model unit berukuran satu per empat";
    main.append(model);
  } else if (scene === "S23") {
    addElement("p", "scene-summary", main, "Bandingkan 3/4 ÷ 1/4 = 3 dengan 3/4 ÷ 4 = 3/16.");
    addChoiceGroup(main, "conflict", [
      ["Unit 1/4 lebih kecil, jadi lebih banyak unit termuat dalam 3/4.", "smaller-unit"],
      ["Pembagian selalu membuat hasil lebih kecil.", "always-smaller"],
      ["Membagi dengan pecahan selalu membuat hasil lebih besar.", "always-larger"]
    ]);
    addElement("p", "scene-secondary-hint", secondary, "Pikirkan: berapa unit 1/4 yang membentuk 3/4?");
    addInput(secondary, "conflictReason", "Jelaskan mengapa hasilnya berbeda", "Mengapa ukuran pembagi mengubah banyaknya unit?");
  } else if (scene === "S24") {
    addElement("p", "scene-summary", main, "Representasi mana yang paling membantumu memahami pembagian sebagai pengukuran?");
    addChoiceGroup(main, "representation", [
      ["Strip atau model area", "area"],
      ["Garis bilangan", "numberline"],
      ["Kelompok unit pecahan", "groups"]
    ], { compact: true });
    addElement("p", "scene-secondary-hint", secondary, "Tunjukkan hubungan antara jumlah keseluruhan dan ukuran satu unit.");
    addInput(secondary, "representationReason", "Jelaskan bagaimana model membantu", "Apa yang terlihat pada model pilihanmu?");
  } else if (scene === "S25") {
    addElement("p", "scene-summary", main, "Lengkapi gagasan: 3/4 ÷ 1/2 = 3/4 × ...");
    addChoiceGroup(main, "reciprocal", [
      ["2/1", "2/1"],
      ["1/2", "1/2"],
      ["1/4", "1/4"]
    ], { compact: true });
    addElement("p", "scene-secondary-hint", secondary, "Perkalian dengan kebalikan menghasilkan 3/2; hubungkan aturan dengan ukuran unit.");
    addInput(secondary, "algorithmReason", "Jelaskan aturan perkalian dengan kebalikan", "Mengapa 1/2 menjadi 2/1?");
  } else if (scene === "S26") {
    addElement("p", "scene-summary", main, "Pilih konteks yang dapat dimodelkan sebagai mencari banyak unit pecahan.");
    addChoiceGroup(main, "contexts", [
      ["3 1/2 kg beras dibagi ke paket 1/2 kg.", "rice-packets"],
      ["Mengukur banyak unit 1/4 m dalam panjang 3/4 m.", "measure-length"],
      ["Membaca 3 halaman selama 4 menit.", "pages-time"]
    ], { multiple: true });
    addElement("p", "scene-secondary-hint", secondary, "Contoh dari Misi 4: 3 1/2 ÷ 1/2 = 7 paket.");
    addInput(secondary, "contextExample", "Tuliskan hubungan pembagian dalam konteks", "Apa yang dicari dan apa ukuran unitnya?");
  } else if (scene === "S27") {
    addElement("p", "scene-summary", main, "Strategi apa yang paling membantumu memahami atau memeriksa jawaban?");
    addChoiceGroup(main, "strategy", [
      ["Menggambar model pecahan", "model"],
      ["Menyamakan ukuran unit", "common-unit"],
      ["Menggunakan perkalian kebalikan", "reciprocal"],
      ["Menjelaskan dengan konteks", "context"]
    ], { compact: true });
    addElement("p", "scene-secondary-hint", secondary, "Kamu boleh menyebutkan lebih dari satu strategi pada penjelasanmu.");
    addInput(secondary, "strategyExample", "Ceritakan penggunaan strategimu", "Pada misi atau soal apa strategi ini membantumu?");
  } else if (scene === "S28") {
    addElement("p", "scene-summary", main, "Bagaimana perasaanmu ketika mempelajari pembagian pecahan?");
    addChoiceGroup(main, "emotion", [
      ["Senang", "happy"],
      ["Penasaran", "curious"],
      ["Biasa saja", "neutral"],
      ["Bingung", "confused"],
      ["Bangga", "proud"]
    ], { compact: true });
    addElement("p", "scene-secondary-hint", secondary, "Setiap perasaan adalah bagian dari proses belajar.");
    addInput(secondary, "affectiveNote", "Ceritakan alasan atau perubahan perasaanmu", "Apa yang membuatmu merasa demikian?");
  } else if (scene === "S29") {
    addElement("p", "scene-summary", main, "Seberapa yakin kamu dapat menjelaskan makna pembagian pecahan sekarang?");
    addChoiceGroup(main, "confidence", [
      ["1 · Belum yakin", "1"],
      ["2 · Sedikit yakin", "2"],
      ["3 · Cukup yakin", "3"],
      ["4 · Yakin", "4"],
      ["5 · Sangat yakin", "5"]
    ], { rating: true });
    addInput(main, "confidenceNote", "Catatan tentang keyakinanmu (opsional)", "Apa yang ingin kamu latih lagi?");
    secondary.textContent = "Pilih angka yang paling sesuai dengan perasaanmu saat ini.";
  } else {
    addElement("p", "scene-intro", main, "Episode 2 Selesai!");
    addElement("p", "scene-summary", main, "Kamu telah merefleksikan konsep, representasi, aturan, konteks, strategi, dan pengalaman belajarmu.");
    secondary.textContent = answers.completed
      ? "Refleksi selesai. Kamu dapat kembali ke peta Episode 2."
      : "Tekan tombol di bawah untuk menyelesaikan refleksi dan kembali ke peta.";
  }
}

function canContinue() {
  switch (currentStep().id) {
    case "S21": return true;
    case "S22": return answers.conceptMeaning === "measurement" && answers.concept.trim().length >= 12;
    case "S23": return answers.conflict === "smaller-unit" && answers.conflictReason.trim().length >= 12;
    case "S24": return Boolean(answers.representation) && answers.representationReason.trim().length >= 8;
    case "S25": return answers.reciprocal === "2/1" && answers.algorithmReason.trim().length >= 8;
    case "S26": return (answers.contexts.includes("rice-packets") || answers.contexts.includes("measure-length")) &&
      !answers.contexts.includes("pages-time") &&
      answers.contextExample.trim().length >= 8;
    case "S27": return Boolean(answers.strategy) && answers.strategyExample.trim().length >= 8;
    case "S28": return Boolean(answers.emotion) && answers.affectiveNote.trim().length >= 5;
    case "S29": return Boolean(answers.confidence);
    case "S30": return true;
    default: return false;
  }
}

function updateNavigation() {
  const step = currentStep();
  elements.previous.disabled = stepIndex === 0;
  elements.next.disabled = !canContinue();
  elements.status.textContent = step.id === "S26" && answers.contexts.includes("pages-time")
    ? "Konteks waktu dan halaman tidak menunjukkan banyaknya unit pecahan. Hapus pilihan itu untuk melanjutkan."
    : storageNotice;
  elements.progressLabel.textContent = `${step.id} · ${stepIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${((stepIndex + 1) / STEPS.length) * 100}%`;
  elements.next.textContent = stepIndex === 0
    ? "Mulai refleksi →"
    : step.id === "S30"
      ? answers.completed ? "Kembali ke peta →" : "Selesaikan refleksi →"
      : "Lanjut →";
}

function goNext() {
  if (!canContinue()) {
    elements.status.textContent = "Lengkapi pilihan dan refleksi pada layar ini untuk melanjutkan.";
    return;
  }
  if (currentStep().id === "S30") {
    if (!answers.completed) {
      answers.completed = true;
      saveAnswers();
      elements.status.textContent = "Refleksi Episode 2 selesai. Terima kasih sudah merenungkan perjalanan belajarmu!";
      const secondary = elements.interactions.querySelector(".scene-secondary");
      secondary.textContent = "Refleksi selesai. Kamu dapat kembali ke peta Episode 2.";
      updateNavigation();
      return;
    }
    window.location.href = "../E2_M1/index.html";
    return;
  }
  stepIndex += 1;
  renderStep();
}

function goPrevious() {
  if (stepIndex === 0) return;
  stepIndex -= 1;
  renderStep();
}

elements.previous.addEventListener("click", goPrevious);
elements.next.addEventListener("click", goNext);
elements.reset.addEventListener("click", () => {
  if (!window.confirm("Hapus semua jawaban refleksi dan mulai dari awal?")) return;
  answers = { ...DEFAULT_ANSWERS, contexts: [] };
  saveAnswers();
  stepIndex = 0;
  renderStep();
});

renderStep();
