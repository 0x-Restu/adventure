const SCENES = [
  {
    id: "S11",
    variant: "A",
    label: "AMATI TIGA POLA",
    title: "Apa yang kamu temukan?",
    description: "Amati Pola A, B, dan C. Perhatikan jumlah seluruh petak, dua bagian berwarna, dan bagian yang menjadi irisan.",
    prompt: "Amati seluruh bagian, dua pilihan, dan irisan.",
    background: "BG_E01_M03_S11_A_Tiga_Pola_A_B_C.png",
    overlay: "OV_E01_M03_S11_A_Tiga_Pola_A_B_C.png",
    type: "observe",
    action: "Amati Pola B lebih dekat"
  },
  {
    id: "S11",
    variant: "B",
    label: "FOKUS POLA B",
    title: "Bagaimana Pola B terbentuk?",
    description: "Hitung semua petak pada kisi. Lalu hitung petak kuning, petak ungu, dan petak yang merupakan irisan kedua warna.",
    prompt: "Periksa jumlah petak dan irisan pada Pola B.",
    background: "BG_E01_M03_S11_B_Zoom_Pola.png",
    overlay: "OV_E01_M03_S11_B_Zoom_Pola.png",
    type: "observe",
    action: "Lanjut ke hipotesis"
  },
  {
    id: "S12",
    variant: "A",
    label: "BANGUN HIPOTESIS",
    title: "Pilih dugaan yang paling sesuai",
    description: "Pilih aturan yang menurutmu dapat menjelaskan hubungan pembilang, penyebut, dan hasil perkalian pecahan.",
    prompt: "Pilih satu dugaan pada gambar.",
    background: "BG_E01_M03_S12_A_Pilihan_Hipotesis.png",
    overlay: "OV_E01_M03_S12_A_Pilihan_Hipotesis.png",
    type: "choice",
    choices: [
      { label: "A. Pembilang dikalikan pembilang", value: "numerators", position: [19, 32.2, 31.2, 6.2] },
      { label: "B. Penyebut selalu dijumlahkan", value: "denominators-added", position: [19, 41.5, 31.2, 6.2] },
      { label: "C. Hasil selalu lebih besar", value: "product-larger", position: [19, 50.7, 31.2, 6.2] }
    ],
    correct: "numerators",
    action: "Periksa dugaan",
    success: "Dugaan A paling sesuai. Pada hipotesis lengkap, pembilang dikalikan dengan pembilang dan penyebut dengan penyebut."
  },
  {
    id: "S12",
    variant: "B",
    label: "JURNAL HIPOTESIS",
    title: "Tuliskan hipotesismu",
    description: "Rumuskan dengan kata-katamu sendiri aturan perkalian pembilang dan penyebut berdasarkan pola yang diamati.",
    prompt: "Lengkapi jurnal hipotesis pada gambar.",
    background: "BG_E01_M03_S12_B_Jurnal_Hipotesis.png",
    overlay: "OV_E01_M03_S12_B_Jurnal_Hipotesis.png",
    type: "text",
    fields: [
      { key: "hypothesis", label: "Tuliskan hipotesismu", position: [45.5, 32.5, 32, 31] }
    ],
    action: "Simpan hipotesis",
    success: "Hipotesismu tersimpan. Sekarang uji aturan itu dengan pola baru."
  },
  {
    id: "S13",
    variant: "A",
    label: "UJI ATURAN BARU",
    title: "Prediksi hasil perkalian",
    description: "Gunakan model petak untuk memprediksi hasil 3/4 × 1/2. Masukkan pecahan hasilnya dalam bentuk pembilang/penyebut.",
    prompt: "Masukkan prediksi hasil pada kotak ungu.",
    background: "BG_E01_M03_S13_A_Uji_Pola_Baru.png",
    overlay: "OV_E01_M03_S13_A_Uji_Pola_Baru.png",
    type: "answer",
    field: { key: "prediction", label: "Prediksi hasil 3/4 dikali 1/2", position: [71.8, 35, 7.4, 7.4] },
    correct: "3/8",
    action: "Periksa prediksi",
    success: "Prediksi tepat. Model menunjukkan 3 petak irisan dari 8 petak yang sama besar."
  },
  {
    id: "S13",
    variant: "B",
    label: "PREDIKSI DAN VERIFIKASI",
    title: "Cocokkan prediksi dengan model",
    description: "Periksa hasil prediksimu dengan model setelah diuji. Tiga dari delapan petak menjadi irisan.",
    prompt: "Amati model verifikasi untuk 3/4 × 1/2.",
    background: "BG_E01_M03_S13_B_Prediksi_Verifikasi.png",
    overlay: "OV_E01_M03_S13_B_Prediksi_Verifikasi.png",
    type: "verify",
    action: "Lanjut ke alasan"
  },
  {
    id: "S14",
    variant: "A",
    label: "MENGAPA ALGORITMA BEKERJA?",
    title: "Hubungkan model dengan simbol",
    description: "Pada model, tiga dari empat kolom dan satu dari dua baris membentuk irisan 3 dari 8 petak. Jelaskan hubungan pola itu dengan perkalian pecahan.",
    prompt: "Tuliskan hubungan model dan simbol dengan kata-katamu.",
    background: "BG_E01_M03_S14_A_Alasan_Model_Simbol.png",
    overlay: "OV_E01_M03_S14_A_Alasan_Model_Simbol.png",
    type: "panel-text",
    field: { key: "modelReason", label: "Jelaskan hubungan model visual dan simbol perkalian" },
    action: "Simpan penjelasan",
    success: "Penjelasan tersimpan. Lanjutkan untuk memeriksa peran penyebut."
  },
  {
    id: "S14",
    variant: "B",
    label: "BANGUN ALASAN",
    title: "Mengapa penyebut dikalikan?",
    description: "Perhatikan tahap bagian pertama, bagian kedua, lalu hasil irisan. Jelaskan mengapa jumlah seluruh petak pada model adalah hasil perkalian penyebut.",
    prompt: "Jelaskan alasanmu pada gambar.",
    background: "BG_E01_M03_S14_B_Tiga_Tahap_Representasi.png",
    overlay: "OV_E01_M03_S14_B_Tiga_Tahap_Representasi.png",
    type: "panel-text",
    field: { key: "denominatorReason", label: "Mengapa penyebut pecahan dikalikan?" },
    action: "Simpan alasan",
    success: "Alasan tersimpan. Saatnya merefleksikan aturan yang kamu temukan."
  },
  {
    id: "S15",
    variant: "A",
    label: "REFLEKSI MISI 3",
    title: "Apa yang kamu pelajari?",
    description: "Refleksikan aturan yang ditemukan, alasan aturan itu berlaku, dan perasaanmu saat belajar.",
    prompt: "Isi tiga bagian refleksi pada gambar.",
    background: "BG_E01_M03_S15_A_Tiga_Panel_Refleksi.png",
    overlay: "OV_E01_M03_S15_A_Tiga_Panel_Refleksi.png",
    type: "text",
    fields: [
      { key: "ruleReflection", label: "Aturan perkalian pecahan yang ditemukan", position: [20, 49, 15.5, 14] },
      { key: "reasonReflection", label: "Mengapa aturan itu berlaku", position: [41.5, 49, 15.5, 14] },
      { key: "feelingReflection", label: "Perasaan saat belajar", position: [63.5, 49, 15.5, 14] }
    ],
    action: "Simpan refleksi"
  },
  {
    id: "S15",
    variant: "B",
    label: "JURNAL PEMAHAMAN",
    title: "Selesaikan jurnal pemahaman",
    description: "Tuliskan penjelasan singkat tentang aturan yang dipahami, bantuan yang berguna, dan pertanyaan yang masih kamu miliki.",
    prompt: "Lengkapi jurnal pemahaman pada gambar.",
    background: "BG_E01_M03_S15_B_Jurnal_Terbuka.png",
    overlay: "OV_E01_M03_S15_B_Jurnal_Terbuka.png",
    type: "text",
    fields: [
      { key: "understandingJournal", label: "Tuliskan penjelasanmu", position: [21.5, 32.5, 27, 32] },
      { key: "patternJournal", label: "Pola yang dipahami", position: [55, 42.8, 24.5, 4.5], singleLine: true },
      { key: "helpJournal", label: "Bantuan yang berguna", position: [55, 52.3, 24.5, 4.5], singleLine: true },
      { key: "questionJournal", label: "Pertanyaan berikutnya", position: [55, 61.8, 24.5, 4.5], singleLine: true }
    ],
    action: "Selesaikan misi",
    final: true
  }
];

const elements = {
  image: document.querySelector("#scene-art"),
  overlay: document.querySelector("#scene-overlay"),
  interactions: document.querySelector("#mission-interactions"),
  sceneLabel: document.querySelector("#scene-label"),
  progressLabel: document.querySelector("#progress-label"),
  progressFill: document.querySelector("#progress-fill"),
  gardenTip: document.querySelector("#garden-tip"),
  kicker: document.querySelector("#mission-kicker"),
  title: document.querySelector("#mission-title"),
  description: document.querySelector("#mission-description"),
  panelAnswerArea: document.querySelector("#panel-answer-area"),
  selectionBox: document.querySelector("#selection-box"),
  selectionTitle: document.querySelector("#selection-title"),
  selectionCount: document.querySelector("#selection-count"),
  selectionFill: document.querySelector("#selection-fill"),
  selectionHint: document.querySelector("#selection-hint"),
  feedback: document.querySelector("#feedback"),
  actionButton: document.querySelector("#action-button"),
  actionLabel: document.querySelector("#action-label"),
  tinyNote: document.querySelector("#tiny-note"),
  sceneIcon: document.querySelector("#scene-icon"),
  footerTip: document.querySelector("#footer-tip")
};

const answers = new Map();
let sceneIndex = 0;
let selectedChoice = "";
let locked = false;
let finished = false;
let feedbackMessage = "";
let feedbackIsSuccess = false;

function currentScene() {
  return SCENES[sceneIndex];
}

function setPosition(element, [left, top, width, height]) {
  element.style.left = `${left}%`;
  element.style.top = `${top}%`;
  element.style.width = `${width}%`;
  element.style.height = `${height}%`;
}

function createEntry(field, value = "") {
  const isSingleLine = field.key === "prediction" || field.singleLine;
  const entry = document.createElement(isSingleLine ? "input" : "textarea");
  entry.className = field.key === "prediction" ? "mission-answer" : "mission-entry";
  if (isSingleLine) {
    entry.type = "text";
    entry.autocomplete = "off";
    entry.maxLength = field.key === "prediction" ? 12 : 280;
  } else {
    entry.maxLength = 280;
  }
  entry.value = value;
  entry.setAttribute("aria-label", field.label);
  entry.disabled = locked;
  if (field.position) setPosition(entry, field.position);
  entry.addEventListener("input", () => {
    answers.set(field.key, entry.value);
    updateActionState();
  });
  return entry;
}

function renderInteractions(scene) {
  elements.interactions.replaceChildren();
  elements.interactions.hidden = finished || (locked && scene.type !== "verify");
  if (elements.interactions.hidden) return;

  if (scene.type === "choice") {
    for (const choice of scene.choices) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mission-choice";
      button.textContent = "";
      button.setAttribute("aria-label", choice.label);
      button.setAttribute("aria-pressed", String(selectedChoice === choice.value));
      button.disabled = locked;
      button.classList.toggle("is-selected", selectedChoice === choice.value);
      setPosition(button, choice.position);
      button.addEventListener("click", () => {
        selectedChoice = choice.value;
        feedbackMessage = "";
        feedbackIsSuccess = false;
        render();
      });
      elements.interactions.append(button);
    }
    return;
  }

  if (scene.type === "text") {
    for (const field of scene.fields) {
      elements.interactions.append(createEntry(field, answers.get(field.key) || ""));
    }
    return;
  }

  if (scene.type === "answer") {
    elements.interactions.append(createEntry(scene.field, answers.get(scene.field.key) || ""));
    return;
  }

  if (scene.type === "verify") {
    const result = document.createElement("span");
    result.className = "mission-revealed-answer";
    result.textContent = "3/8";
    result.setAttribute("aria-label", "Hasil perkalian adalah 3/8");
    setPosition(result, [38.8, 38, 8.5, 7]);
    elements.interactions.append(result);
  }
}

function requiredFieldsComplete(scene) {
  if (scene.type === "choice") return Boolean(selectedChoice);
  if (scene.type === "answer") return Boolean((answers.get(scene.field.key) || "").trim());
  if (scene.type === "panel-text") return (answers.get(scene.field.key) || "").trim().length >= 3;
  if (scene.type !== "text") return true;
  return scene.fields.every((field) => (answers.get(field.key) || "").trim().length >= 3);
}

function renderPanelAnswer(scene) {
  elements.panelAnswerArea.replaceChildren();
  if (finished || locked || scene.type !== "panel-text") return;
  const entry = createEntry(scene.field, answers.get(scene.field.key) || "");
  entry.className = "mission-panel-entry";
  elements.panelAnswerArea.append(entry);
}

function updateActionState() {
  if (finished || locked || currentScene().type === "observe" || currentScene().type === "verify") {
    elements.actionButton.disabled = false;
    return;
  }
  elements.actionButton.disabled = !requiredFieldsComplete(currentScene());
}

function render() {
  const scene = currentScene();
  elements.sceneLabel.textContent = `${scene.id} · ${scene.label}`;
  elements.progressLabel.textContent = finished ? "Selesai" : `${sceneIndex + 1} dari ${SCENES.length}`;
  elements.progressFill.style.width = `${finished ? 100 : ((sceneIndex + 1) / SCENES.length) * 100}%`;
  elements.gardenTip.textContent = finished ? "Misi berhasil diselesaikan" : scene.prompt;
  elements.image.src = `01_Background_Individual/${scene.background}`;
  elements.image.alt = `${scene.id} — ${scene.label}`;
  elements.overlay.src = `02_Overlay_Transparan/${scene.overlay}`;
  elements.sceneIcon.textContent = finished ? "🏆" : scene.id === "S11" ? "🔎" : scene.id === "S15" ? "🌟" : "🧩";
  elements.kicker.textContent = finished ? "MISI SELESAI" : `MISI 3 · ${scene.id} ${scene.variant}`;
  elements.title.textContent = finished ? "Penjaga pola pecahan!" : scene.title;
  elements.description.textContent = finished
    ? "Kamu telah mengamati pola, menyusun hipotesis, menguji perkalian pecahan, dan menjelaskan alasanmu."
    : scene.description;
  renderPanelAnswer(scene);
  elements.selectionBox.hidden = scene.type === "observe" || scene.type === "verify" || finished;
  elements.selectionTitle.textContent = scene.type === "choice" ? "Dugaanmu" : "Jawaban tersimpan";
  elements.selectionCount.textContent = scene.type === "choice"
    ? scene.choices.find((choice) => choice.value === selectedChoice)?.label || "Belum dipilih"
    : locked ? "✓" : "";
  elements.selectionFill.style.width = locked ? "100%" : scene.type === "choice" && selectedChoice ? "55%" : "0%";
  elements.selectionHint.textContent = locked
    ? "Jawaban tersimpan. Lanjutkan ke tahap berikutnya."
    : scene.type === "choice"
      ? "Pilih satu dugaan pada gambar."
      : scene.type === "answer"
        ? "Masukkan hasil sebagai pecahan, misalnya 3/8."
        : "Isi bagian yang diminta pada gambar.";
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.classList.toggle("success", feedbackIsSuccess);
  elements.feedback.hidden = !feedbackMessage;
  elements.tinyNote.textContent = finished
    ? "Kembali ke peta untuk memilih misi lainnya."
    : locked
      ? "Periksa jawaban dan lanjutkan jika sudah siap."
      : scene.type === "observe" || scene.type === "verify"
        ? "Lanjutkan saat kamu siap."
        : "Jawaban bisa diperbaiki jika belum tepat.";
  elements.footerTip.textContent = finished
    ? "Misi 3 selesai."
    : "Jawaban bisa diperbaiki jika belum tepat.";

  if (finished) {
    elements.actionLabel.textContent = "Kembali ke peta misi";
    elements.actionButton.disabled = false;
  } else if (locked) {
    elements.actionLabel.textContent = scene.final ? "Selesaikan misi" : "Lanjutkan";
    elements.actionButton.disabled = false;
  } else {
    elements.actionLabel.textContent = scene.action;
    updateActionState();
  }

  renderInteractions(scene);
}

function advance() {
  if (sceneIndex === SCENES.length - 1) {
    finished = true;
  } else {
    sceneIndex += 1;
  }
  selectedChoice = "";
  locked = false;
  feedbackMessage = "";
  feedbackIsSuccess = false;
  render();
}

function normalizeFraction(value) {
  return value.replace(/\s+/g, "").replace(":", "/");
}

function handleAction() {
  if (finished) {
    window.location.href = "../E01_M01_S02-S05_8_Alternatif/index.html#mission-map";
    return;
  }
  const scene = currentScene();
  if (locked) {
    advance();
    return;
  }
  if (scene.type === "observe" || scene.type === "verify") {
    advance();
    return;
  }
  if (!requiredFieldsComplete(scene)) return;
  if (scene.type === "choice" && selectedChoice !== scene.correct) {
    feedbackMessage = "Belum tepat. Pilih dugaan yang menjelaskan cara mengalikan pembilang.";
    feedbackIsSuccess = false;
    render();
    return;
  }
  if (scene.type === "answer" && normalizeFraction(answers.get(scene.field.key) || "") !== scene.correct) {
    feedbackMessage = "Prediksi belum tepat. Hitung hasil perkalian pembilang dan penyebut pada model.";
    feedbackIsSuccess = false;
    render();
    return;
  }
  locked = true;
  feedbackMessage = scene.success || "Refleksi tersimpan. Kamu berhasil menyelesaikan Misi 3!";
  feedbackIsSuccess = true;
  render();
}

function restart() {
  sceneIndex = 0;
  selectedChoice = "";
  locked = false;
  finished = false;
  feedbackMessage = "";
  feedbackIsSuccess = false;
  answers.clear();
  render();
}

elements.actionButton.addEventListener("click", handleAction);
document.querySelector("#restart-button").addEventListener("click", restart);
document.querySelector("#home-button").addEventListener("click", () => {
  window.location.href = "../E01_M01_S02-S05_8_Alternatif/index.html#mission-map";
});

render();
