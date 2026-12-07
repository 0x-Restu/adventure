const SCENES = [
  {
    id: "S17",
    variant: "A",
    label: "RELASI BAGIAN",
    title: "Apa urutan dalam cerita?",
    description: "Warga memiliki 120 kg beras. Mula-mula digunakan 3/5 dari seluruh beras, lalu 2/3 dari bagian pertama itu untuk membuat kue.",
    prompt: "Amati hubungan seluruh beras, bagian pertama, dan bagian kedua.",
    image: "PREVIEW_E01_M04_S17_A_Relasi_Bagian.jpg",
    type: "observe",
    action: "Bandingkan dua hubungan"
  },
  {
    id: "S17",
    variant: "B",
    label: "PILIH HUBUNGAN BAGIANNYA",
    title: "Pilih hubungan yang sesuai cerita",
    description: "Apakah 2/3 bagian kedua diambil dari hasil tahap pertama, atau kedua pecahan dihitung terpisah dari seluruh beras?",
    prompt: "Pilih model hubungan pada gambar.",
    image: "PREVIEW_E01_M04_S17_B_Bandingkan_Relasi.jpg",
    type: "choice",
    choices: [
      { label: "A. Bagian dari bagian: 2/3 dari hasil 3/5", value: "part-of-part", position: [13.3, 32.5, 33.9, 41.3] },
      { label: "B. Dua bagian terpisah dari keseluruhan", value: "separate-parts", position: [53.9, 32.5, 33.9, 41.3] }
    ],
    correct: "part-of-part",
    action: "Periksa hubungan",
    success: "Benar. Bagian kedua, 2/3, diambil dari bagian pertama 3/5."
  },
  {
    id: "S18",
    variant: "A",
    label: "BANGUN MODEL MATEMATIKA",
    title: "Tandai petak irisan",
    description: "Pada model 5 × 3, tandai 6 petak irisan yang mewakili 3/5 dari kolom dan 2/3 dari baris. Hasilnya 6/15 atau 2/5 dari seluruh beras.",
    prompt: "Pilih enam petak irisan pada kisi.",
    image: "PREVIEW_E01_M04_S18_A_Model_Area.jpg",
    type: "grid",
    grid: { left: 15.35, top: 37.5, width: 25.55, height: 30.5, rows: 3, columns: 5, correct: [0, 1, 2, 5, 6, 7] },
    action: "Periksa model",
    success: "Tepat! Enam dari 15 petak adalah 2/5 dari seluruh model."
  },
  {
    id: "S18",
    variant: "B",
    label: "BANDINGKAN MODEL",
    title: "Hubungkan dua tahap pewarnaan",
    description: "Model pertama menandai 3 dari 5 kolom. Model kedua membagi hasil itu menjadi 3 baris dan memilih 2 baris. Irisannya 6 dari 15 petak.",
    prompt: "Amati dua tahap pewarnaan dan hasil irisannya.",
    image: "PREVIEW_E01_M04_S18_B_Model_Bertahap.jpg",
    type: "observe",
    action: "Hitung jumlah beras"
  },
  {
    id: "S19",
    variant: "A",
    label: "HITUNG DAN AMBIL KEPUTUSAN",
    title: "Berapa kilogram beras untuk kue?",
    description: "Hitung 3/5 dari 120 kg, lalu ambil 2/3 dari hasil tahap pertama. Pilih jumlah beras yang tepat.",
    prompt: "Pilih hasil perhitungan pada panel kanan.",
    image: "PREVIEW_E01_M04_S19_A_Perhitungan_Keputusan.jpg",
    type: "choice",
    choices: [
      { label: "A. Buat 48 kg kue", value: "48-kg", position: [56.8, 39.8, 28.5, 8.5] },
      { label: "B. Buat 72 kg kue", value: "72-kg", position: [56.8, 49.8, 28.5, 8.5] },
      { label: "C. Buat 20 kg kue", value: "20-kg", position: [56.8, 60, 28.5, 8.5] }
    ],
    correct: "48-kg",
    action: "Periksa perhitungan",
    success: "Benar. 3/5 dari 120 kg adalah 72 kg, lalu 2/3 dari 72 kg adalah 48 kg."
  },
  {
    id: "S19",
    variant: "B",
    label: "PILIH KEPUTUSAN",
    title: "Tentukan persediaan untuk kue",
    description: "Gunakan hasil 2/3 dari 3/5 × 120 kg untuk memilih jumlah beras yang akan digunakan.",
    prompt: "Pilih satu keputusan pada gambar.",
    image: "PREVIEW_E01_M04_S19_B_Pilihan_Keputusan.jpg",
    type: "choice",
    choices: [
      { label: "A. 48 kg kue", value: "48-kg", position: [13.8, 37.5, 21.9, 32.5] },
      { label: "B. 72 kg kue", value: "72-kg", position: [38.8, 37.5, 21.9, 32.5] },
      { label: "C. 20 kg kue", value: "20-kg", position: [63.8, 37.5, 21.9, 32.5] }
    ],
    correct: "48-kg",
    action: "Periksa keputusan",
    success: "Keputusan tepat. Persediaan yang digunakan untuk kue adalah 48 kg beras."
  },
  {
    id: "S20",
    variant: "A",
    label: "JELASKAN KEPUTUSANMU",
    title: "Mengapa dibutuhkan 48 kg?",
    description: "Jelaskan hubungan 3/5 dan 2/3 serta tunjukkan langkah yang menghasilkan 48 kg beras.",
    prompt: "Tuliskan alasan dan langkah perhitunganmu.",
    image: "PREVIEW_E01_M04_S20_A_Penjelasan_Tertulis.jpg",
    type: "text",
    field: {
      key: "decisionReason",
      label: "Jelaskan alasan dan langkah perhitungan untuk mendapatkan 48 kg beras",
      position: [12.8, 30.6, 74.4, 38.9]
    },
    action: "Simpan penjelasan",
    success: "Penjelasan tersimpan. Akhiri misi dengan refleksi strategi."
  },
  {
    id: "S20",
    variant: "B",
    label: "CERITAKAN STRATEGIMU",
    title: "Lengkapi refleksi strategi",
    description: "Jelaskan hubungan bagian dari bagian dengan perhitunganmu. Checklist bantuan bersifat opsional.",
    prompt: "Tuliskan refleksi singkat dan pilih bantuan jika berguna.",
    image: "PREVIEW_E01_M04_S20_B_Refleksi_dengan_Bantuan.jpg",
    type: "reflection",
    field: { key: "strategyReflection", label: "Tuliskan refleksi strategi tentang hubungan bagian, langkah hitung, dan makna 48 kg" },
    supports: [
      { label: "Hubungan bagian", position: [71.4, 42.4, 2.2, 4] },
      { label: "Langkah hitung", position: [71.4, 50.6, 2.2, 4] },
      { label: "Makna 48 kg", position: [71.4, 58.8, 2.2, 4] }
    ],
    action: "Selesaikan misi",
    final: true
  }
];

const elements = {
  image: document.querySelector("#scene-art"),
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
let selectedCells = new Set();
let locked = false;
let finished = false;
let feedbackMessage = "";
let feedbackIsSuccess = false;

function currentScene() {
  return SCENES[sceneIndex];
}

function positionElement(element, position) {
  const [left, top, width, height] = position;
  element.style.left = `${left}%`;
  element.style.top = `${top}%`;
  element.style.width = `${width}%`;
  element.style.height = `${height}%`;
}

function createEntry(field, value = "") {
  const entry = document.createElement("textarea");
  entry.className = "mission-panel-entry";
  entry.maxLength = 500;
  entry.value = value;
  entry.placeholder = field.label;
  entry.setAttribute("aria-label", field.label);
  entry.addEventListener("input", () => {
    answers.set(field.key, entry.value);
    updateActionState();
  });
  return entry;
}

function addChoice(scene, choice) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "mission-choice";
  button.setAttribute("aria-label", choice.label);
  button.setAttribute("aria-pressed", String(selectedChoice === choice.value));
  button.classList.toggle("is-selected", selectedChoice === choice.value);
  button.disabled = locked;
  positionElement(button, choice.position);
  button.addEventListener("click", () => {
    selectedChoice = choice.value;
    feedbackMessage = "";
    feedbackIsSuccess = false;
    render();
  });
  return button;
}

function renderGrid(scene) {
  const { left, top, width, height, rows, columns } = scene.grid;
  const cellWidth = width / columns;
  const cellHeight = height / rows;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "grid-cell";
      button.setAttribute("aria-label", `Petak baris ${row + 1}, kolom ${column + 1}`);
      button.setAttribute("aria-pressed", String(selectedCells.has(index)));
      button.classList.toggle("is-selected", selectedCells.has(index));
      button.disabled = locked;
      positionElement(button, [
        left + column * cellWidth,
        top + row * cellHeight,
        cellWidth,
        cellHeight
      ]);
      button.addEventListener("click", () => {
        if (selectedCells.has(index)) {
          selectedCells.delete(index);
        } else if (selectedCells.size < scene.grid.correct.length) {
          selectedCells.add(index);
        }
        feedbackMessage = "";
        feedbackIsSuccess = false;
        render();
      });
      elements.interactions.append(button);
    }
  }
}

function renderInteractions(scene) {
  elements.interactions.replaceChildren();
  elements.interactions.hidden = finished || (locked && scene.type !== "grid");
  if (elements.interactions.hidden) return;

  if (scene.type === "choice") {
    for (const choice of scene.choices) {
      elements.interactions.append(addChoice(scene, choice));
    }
    return;
  }

  if (scene.type === "grid") {
    if (locked) {
      const result = document.createElement("span");
      result.className = "mission-result";
      result.textContent = "2/5";
      result.setAttribute("aria-label", "Irisan 6 dari 15 petak, setara dengan 2/5");
      positionElement(result, [76.1, 44.4, 6.5, 10.8]);
      elements.interactions.append(result);
      return;
    }
    renderGrid(scene);
    return;
  }

  if (scene.type === "text") {
    const entry = document.createElement("textarea");
    entry.className = "mission-entry";
    entry.maxLength = 500;
    entry.value = answers.get(scene.field.key) || "";
    entry.setAttribute("aria-label", scene.field.label);
    positionElement(entry, scene.field.position);
    entry.addEventListener("input", () => {
      answers.set(scene.field.key, entry.value);
      updateActionState();
    });
    elements.interactions.append(entry);
    return;
  }

  if (scene.type === "reflection") {
    const [left, top, width, height] = [12, 29.5, 55.2, 41];
    const entry = document.createElement("textarea");
    entry.className = "mission-entry";
    entry.maxLength = 500;
    entry.value = answers.get(scene.field.key) || "";
    entry.setAttribute("aria-label", scene.field.label);
    positionElement(entry, [left, top, width, height]);
    entry.addEventListener("input", () => {
      answers.set(scene.field.key, entry.value);
      updateActionState();
    });
    elements.interactions.append(entry);

    for (const [index, support] of scene.supports.entries()) {
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "mission-check";
      checkbox.id = `reflection-support-${index}`;
      checkbox.checked = Boolean(answers.get(`support-${index}`));
      checkbox.setAttribute("aria-label", support.label);
      checkbox.disabled = locked;
      positionElement(checkbox, support.position);
      checkbox.addEventListener("change", () => {
        answers.set(`support-${index}`, checkbox.checked);
      });
      elements.interactions.append(checkbox);
    }
  }
}

function requiredAnswerProvided(scene) {
  if (scene.type === "choice") return Boolean(selectedChoice);
  if (scene.type === "grid") return selectedCells.size === scene.grid.correct.length;
  if (scene.type === "text" || scene.type === "panel-text" || scene.type === "reflection") {
    return (answers.get(scene.field.key) || "").trim().length >= 5;
  }
  return true;
}

function renderPanelEntry(scene) {
  elements.panelAnswerArea.replaceChildren();
  if (finished || locked || scene.type !== "panel-text") return;
  const entry = createEntry(scene.field, answers.get(scene.field.key) || "");
  elements.panelAnswerArea.append(entry);
}

function updateActionState() {
  if (finished || locked || currentScene().type === "observe") {
    elements.actionButton.disabled = false;
    return;
  }
  elements.actionButton.disabled = !requiredAnswerProvided(currentScene());
}

function render() {
  const scene = currentScene();
  elements.sceneLabel.textContent = `${scene.id} · ${scene.label}`;
  elements.progressLabel.textContent = finished ? "Selesai" : `${sceneIndex + 1} dari ${SCENES.length}`;
  elements.progressFill.style.width = `${finished ? 100 : ((sceneIndex + 1) / SCENES.length) * 100}%`;
  elements.gardenTip.textContent = finished ? "Misi berhasil diselesaikan" : scene.prompt;
  elements.image.src = `02_Preview_With_Backgrounds/${scene.image}`;
  elements.image.alt = `${scene.id} — ${scene.label}`;
  elements.sceneIcon.textContent = finished ? "🏆" : scene.id === "S20" ? "🌟" : scene.id === "S17" ? "🔎" : "🧩";
  elements.kicker.textContent = finished ? "MISI SELESAI" : `MISI 4 · ${scene.id} ${scene.variant}`;
  elements.title.textContent = finished ? "Pahlawan panen desa!" : scene.title;
  elements.description.textContent = finished
    ? "Kamu telah menghubungkan cerita dengan model pecahan dan menghitung jumlah beras untuk kue festival."
    : scene.description;
  renderPanelEntry(scene);
  elements.selectionBox.hidden = scene.type === "observe" || finished;
  elements.selectionTitle.textContent = scene.type === "grid" ? "Petak irisan dipilih" : "Jawaban";
  elements.selectionCount.textContent = scene.type === "grid"
    ? `${selectedCells.size} / ${scene.grid.correct.length}`
    : scene.type === "choice"
      ? scene.choices.find((choice) => choice.value === selectedChoice)?.label || "Belum dipilih"
      : locked ? "✓" : "";
  elements.selectionFill.style.width = scene.type === "grid"
    ? `${(selectedCells.size / scene.grid.correct.length) * 100}%`
    : scene.type === "choice" && selectedChoice ? "100%" : locked ? "100%" : "0%";
  elements.selectionHint.textContent = locked
    ? "Jawaban tepat. Lanjutkan ke tahap berikutnya."
    : scene.type === "choice"
      ? "Pilih jawaban pada gambar."
      : scene.type === "grid"
        ? "Pilih enam petak yang merupakan irisan kedua pecahan."
        : scene.type === "panel-text" || scene.type === "reflection"
          ? "Tuliskan jawaban singkat pada gambar."
          : "Amati gambar sebelum melanjutkan.";
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.classList.toggle("success", feedbackIsSuccess);
  elements.feedback.hidden = !feedbackMessage;
  elements.tinyNote.textContent = finished
    ? "Kembali ke peta untuk memilih misi lainnya."
    : locked
      ? "Jawaban tersimpan. Lanjutkan jika sudah siap."
      : "Kamu bisa mencoba kembali jika jawaban belum tepat.";
  elements.footerTip.textContent = finished
    ? "Misi 4 selesai."
    : "Kamu bisa mencoba kembali jika jawaban belum tepat.";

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
  selectedCells = new Set();
  locked = false;
  feedbackMessage = "";
  feedbackIsSuccess = false;
  render();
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
  if (scene.type === "observe") {
    advance();
    return;
  }
  if (!requiredAnswerProvided(scene)) return;

  if (scene.type === "choice" && selectedChoice !== scene.correct) {
    feedbackMessage = "Belum tepat. Perhatikan apakah bagian kedua diambil dari seluruh beras atau dari bagian pertama.";
    feedbackIsSuccess = false;
    render();
    return;
  }

  if (scene.type === "grid") {
    const correct = scene.grid.correct.every((cell) => selectedCells.has(cell));
    if (!correct) {
      feedbackMessage = "Belum tepat. Tandai enam petak yang berada pada irisan dua tahap pewarnaan.";
      feedbackIsSuccess = false;
      render();
      return;
    }
  }

  locked = true;
  feedbackMessage = scene.success || "Jawaban tersimpan. Kamu berhasil menyelesaikan Misi 4!";
  feedbackIsSuccess = true;
  render();
}

function restart() {
  sceneIndex = 0;
  selectedChoice = "";
  selectedCells = new Set();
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
