const STORAGE_KEY = "fractionAdventure.episode1.reflection.v1";
const STEPS = [
  { id: "S21-1", title: "Welcome to the Reflection Chamber", image: "AM-1.png" },
  { id: "S21-2", title: "Conceptual Reflection", image: "AM-2.png" },
  { id: "S21-3", title: "Representation Reflection", image: "AM-3.png" },
  { id: "S21-4", title: "Algorithm Reflection", image: "AM-4.png" },
  { id: "S21-5", title: "Contextual Reflection", image: "AM-5.png" },
  { id: "S21-6", title: "Strategy Reflection", image: "AM-6.png" },
  { id: "S21-7", title: "Affective Reflection", image: "AM-7.png" },
  { id: "S21-8", title: "Confidence Check & Closing", image: "AM-8.png" }
];

const defaultAnswers = {
  concept: "",
  representation: [],
  representationOther: "",
  order: [2, 0, 1],
  contexts: [],
  contextExample: "",
  strategy: "",
  strategyNote: "",
  mission: "",
  emotion: "",
  affectiveNote: "",
  confidence: "",
  closingNote: "",
  completed: false
};

const elements = {
  art: document.querySelector("#scene-art"),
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
let draggedStep = null;
let orderChecked = false;

function readAnswers() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return { ...defaultAnswers };

  try {
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new TypeError("Reflection data must be an object");
    }
    return { ...defaultAnswers, ...parsed };
  } catch (error) {
    storageNotice = "Data refleksi tersimpan tidak dapat dibaca. Refleksi baru dimulai.";
    return { ...defaultAnswers };
  }
}

function saveAnswers() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    storageNotice = "";
  } catch (error) {
    storageNotice = "Jawaban tersimpan hanya selama halaman ini terbuka.";
  }
}

function position(element, [left, top, width, height]) {
  element.style.left = `${left}%`;
  element.style.top = `${top}%`;
  element.style.width = `${width}%`;
  element.style.height = `${height}%`;
}

function addHotspot(label, area, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "scene-hotspot";
  button.setAttribute("aria-label", label);
  position(button, area);
  button.addEventListener("click", action);
  elements.interactions.append(button);
  return button;
}

function addEntry(key, area, label, placeholder, rows = 2) {
  const entry = document.createElement(rows === 1 ? "input" : "textarea");
  entry.className = "scene-entry";
  if (rows === 1) entry.type = "text";
  entry.maxLength = 500;
  if (rows > 1) entry.rows = rows;
  entry.value = answers[key];
  entry.placeholder = placeholder;
  entry.setAttribute("aria-label", label);
  position(entry, area);
  entry.addEventListener("input", () => {
    answers[key] = entry.value;
    saveAnswers();
    updateNavigation();
  });
  elements.interactions.append(entry);
  return entry;
}

function addChoice(label, value, area, selected, onSelect, groupLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice-hitbox";
  button.setAttribute("aria-label", `${groupLabel}: ${label}`);
  button.setAttribute("aria-pressed", String(selected));
  button.title = label;
  position(button, area);
  button.addEventListener("click", () => onSelect(value));
  elements.interactions.append(button);
  return button;
}

function toggleListChoice(key, value, label, area) {
  addChoice(label, value, area, answers[key].includes(value), (choice) => {
    const selected = answers[key].includes(choice);
    answers[key] = selected
      ? answers[key].filter((item) => item !== choice)
      : [...answers[key], choice];
    saveAnswers();
    renderStep();
  }, "Pilihan");
}

function setSingleChoice(key, choices, groupLabel) {
  for (const [label, choice, area] of choices) {
    addChoice(label, choice, area, answers[key] === choice, (selected) => {
      answers[key] = selected;
      saveAnswers();
      renderStep();
    }, groupLabel);
  }
}

function renderWelcome() {
  addHotspot("Mulai refleksi", [21.2, 61.3, 22.5, 10.2], () => goNext());
}

function renderConcept() {
  addEntry("concept", [59.4, 33.3, 31.4, 17.5], "Jawaban refleksi konseptual", "Jelaskan dengan kalimatmu sendiri ...", 3);
  addHotspot("Kirim jawaban", [23.6, 70.7, 22.5, 9.2], () => goNext());
}

function renderRepresentation() {
  const choices = [
    ["Lebih mudah melihat bagian yang saling tumpang tindih (irisan).", 30.6, 60.9],
    ["Menunjukkan hubungan yang jelas antara berbagai representasi.", 30.6, 68.5],
    ["Membantu menghitung banyaknya bagian yang menjadi irisan.", 30.6, 76.2],
    ["Lainnya (tulis alasanmu sendiri).", 30.6, 83.8]
  ];
  choices.forEach(([label, left, top], index) => {
    toggleListChoice("representation", index, label, [left, top, 31.4, 7.1]);
  });
  if (answers.representation.includes(3)) {
    addEntry("representationOther", [37.4, 84.4, 23.8, 8.5], "Alasan lain", "Tulis alasanmu...", 1);
  }
}

function moveOrder(from, to) {
  const order = [...answers.order];
  const [item] = order.splice(from, 1);
  order.splice(to, 0, item);
  answers.order = order;
  saveAnswers();
  renderStep();
}

function renderAlgorithm() {
  const labels = [
    "Memahami pola bagian",
    "Menyusun aturan umum",
    "Menerapkan pada contoh baru"
  ];
  answers.order.forEach((value, positionIndex) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "step-card";
    card.draggable = true;
    card.setAttribute("aria-label", `${labels[value]}. Gunakan panah atas atau bawah untuk mengurutkan.`);
    card.setAttribute("aria-grabbed", String(draggedStep === positionIndex));
    position(card, [66.4, 36.7 + positionIndex * 10.3, 26.4, 9.1]);
    const grip = document.createElement("span");
    grip.className = "drag-mark";
    grip.setAttribute("aria-hidden", "true");
    grip.textContent = "⠿";
    const text = document.createElement("span");
    text.textContent = labels[value];
    card.append(grip, text);
    card.addEventListener("dragstart", (event) => {
      draggedStep = positionIndex;
      event.dataTransfer.setData("text/plain", String(positionIndex));
      event.dataTransfer.effectAllowed = "move";
    });
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    });
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      const from = Number(event.dataTransfer.getData("text/plain"));
      moveOrder(from, positionIndex);
      draggedStep = null;
    });
    card.addEventListener("dragend", () => {
      draggedStep = null;
    });
    card.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp" && positionIndex > 0) {
        event.preventDefault();
        moveOrder(positionIndex, positionIndex - 1);
      } else if (event.key === "ArrowDown" && positionIndex < answers.order.length - 1) {
        event.preventDefault();
        moveOrder(positionIndex, positionIndex + 1);
      }
    });
    elements.interactions.append(card);
  });
  addHotspot("Periksa urutan", [61.6, 78.4, 17.1, 8.5], () => {
    orderChecked = true;
    updateNavigation();
    elements.status.textContent = answers.order.join(",") === "0,1,2"
      ? "Urutannya tepat: pahami pola, susun aturan, lalu terapkan pada contoh baru."
      : "Urutan belum tepat. Atur kembali langkah-langkahnya.";
  });
}

function renderContextual() {
  const cards = [
    ["Berbagi makanan", 23.2],
    ["Mengukur bahan", 40.9],
    ["Waktu minum", 58.6],
    ["Waktu belajar", 76.4]
  ];
  cards.forEach(([label, left], index) => {
    toggleListChoice("contexts", index, label, [left, 37, 17.2, 34.8]);
  });
  addEntry("contextExample", [39.6, 75.6, 37.8, 10.4], "Contoh lain", "Tuliskan contohmu di sini...", 2);
}

function renderStrategy() {
  const choices = [
    ["Membuat gambar (area model)", "model", [24.3, 37.1, 15.4, 32.2]],
    ["Mencoba contoh berkali-kali", "examples", [40.3, 37.1, 15.4, 32.2]],
    ["Mencari pola", "patterns", [56.4, 37.1, 15.4, 32.2]],
    ["Menjelaskan dengan kata-kata", "words", [72.1, 37.1, 15.4, 32.2]]
  ];
  setSingleChoice("strategy", choices, "Strategi");
  addEntry("strategyNote", [23.5, 72.1, 40.7, 11.4], "Ceritakan strategimu", "Ceritakan caramu...", 2);
  addHotspot("Bagikan refleksimu", [64.7, 72.5, 19.2, 10.5], () => goNext());
}

function renderAffective() {
  const missions = [
    ["Misi 1: The Lost Garden", "mission-1", 25.2],
    ["Misi 2: Crystal Mosaic", "mission-2", 37.1],
    ["Misi 3: Ancient Pattern", "mission-3", 49.1],
    ["Misi 4: Harvest Festival", "mission-4", 61.1]
  ];
  setSingleChoice("mission", missions.map(([label, value, left]) => [
    label, value, [left, 28.5, 10.8, 17.3]
  ]), "Misi yang paling diragukan");

  const emotions = [
    ["Sangat percaya diri", "very-confident"],
    ["Cukup percaya diri", "confident"],
    ["Biasa saja", "neutral"],
    ["Agak ragu", "unsure"],
    ["Sangat ragu", "very-unsure"]
  ];
  setSingleChoice("emotion", emotions.map(([label, value], index) => [
    label, value, [28.5 + index * 8.7, 55.4, 7.7, 15.3]
  ]), "Tingkat keyakinan");
  addEntry("affectiveNote", [25.7, 72.2, 43.8, 9.1], "Alasan merasa ragu", "Tuliskan alasannya di sini ...", 2);
}

function renderClosing() {
  const levels = [
    ["1 · Masih ragu", "1"],
    ["2 · Kurang yakin", "2"],
    ["3 · Cukup yakin", "3"],
    ["4 · Yakin", "4"],
    ["5 · Sangat yakin", "5"]
  ];
  setSingleChoice("confidence", levels.map(([label, value], index) => [
    label, value, [37.7 + index * 9.2, 38.3, 7, 15.4]
  ]), "Keyakinanmu");
  addEntry("closingNote", [35.3, 61.8, 43.4, 8.3], "Catatan penutup (opsional)", "Apa hal penting yang kamu pelajari?", 2);
  addHotspot("Tutup refleksi", [42, 72.6, 26.8, 9.3], () => goNext());
}

const renderers = [
  renderWelcome,
  renderConcept,
  renderRepresentation,
  renderAlgorithm,
  renderContextual,
  renderStrategy,
  renderAffective,
  renderClosing
];

function canContinue() {
  switch (stepIndex) {
    case 0:
      return true;
    case 1:
      return answers.concept.trim().length >= 3;
    case 2:
      return answers.representation.length > 0;
    case 3:
      return orderChecked && answers.order.join(",") === "0,1,2";
    case 4:
      return answers.contexts.length > 0;
    case 5:
      return Boolean(answers.strategy);
    case 6:
      return Boolean(answers.mission && answers.emotion);
    case 7:
      return Boolean(answers.confidence);
    default:
      return false;
  }
}

function updateNavigation() {
  const step = STEPS[stepIndex];
  elements.previous.disabled = stepIndex === 0;
  elements.next.disabled = !canContinue();
  elements.progressLabel.textContent = `${step.id} · ${stepIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${((stepIndex + 1) / STEPS.length) * 100}%`;
  elements.next.textContent = stepIndex === 0
    ? "Mulai refleksi →"
    : stepIndex === STEPS.length - 1
      ? answers.completed ? "Kembali ke peta →" : "Tutup refleksi →"
      : "Lanjut →";
}

function renderStep() {
  const step = STEPS[stepIndex];
  elements.art.src = step.image;
  elements.art.alt = `${step.id}: ${step.title}`;
  elements.interactions.replaceChildren();
  elements.status.textContent = storageNotice;
  orderChecked = false;
  renderers[stepIndex]();
  updateNavigation();
}

function goNext() {
  if (!canContinue()) {
    elements.status.textContent = "Lengkapi pilihan atau jawaban pada layar ini untuk melanjutkan.";
    return;
  }
  if (stepIndex === STEPS.length - 1) {
    if (!answers.completed) {
      answers.completed = true;
      saveAnswers();
      elements.status.textContent = "Refleksi Episode 1 selesai. Terima kasih sudah merenungkan perjalanan belajarmu!";
      updateNavigation();
      return;
    }
    window.location.href = "../E01_M01_S02-S05_8_Alternatif/index.html#mission-map";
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
  answers = { ...defaultAnswers };
  saveAnswers();
  stepIndex = 0;
  renderStep();
});

renderStep();
