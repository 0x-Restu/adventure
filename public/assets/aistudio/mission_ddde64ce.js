const STEPS = [
  {
    id: "S06",
    label: "Observing the Representations",
    title: "Mengamati representasi",
    instruction: "Amati model area, ekspresi simbolik, dan makna verbal. Ketiganya menyatakan situasi pembagian yang sama.",
    image: "PM-1.png"
  },
  {
    id: "S07",
    label: "Matching the Representations",
    title: "Mencocokkan representasi",
    instruction: "Pilih satu model, ekspresi, dan kalimat yang menyatakan situasi sama. Cocokkan ketiga kelompok.",
    image: "PM-3.png"
  },
  {
    id: "S08",
    label: "Identifying the Roles",
    title: "Mengenali peran bilangan",
    instruction: "Tempatkan 3/4 sebagai kuantitas yang diukur dan 1/4 sebagai ukuran satu unit.",
    image: "PM-4.png"
  },
  {
    id: "S09",
    label: "Different Forms, Same Meaning",
    title: "Berbagai bentuk, makna yang sama",
    instruction: "Pilih semua representasi yang menyatakan 3/4 ÷ 1/8.",
    image: "PM-7.png"
  },
  {
    id: "S10",
    label: "Mission 2 Reflection",
    title: "Refleksi Misi 2",
    instruction: "Ceritakan kembali peran bilangan dalam pembagian pecahan dan bagaimana model gambar membantu.",
    image: "PM-8.png"
  }
];

const MATCH_VALUES = ["1/4", "3/4", "2/4"];
const VERBAL_VALUES = ["3/4", "2/4", "1/4"];
const ANSWER_LABELS = [
  "Bentuk simbolik: 3/4 dibagi 1/8 sama dengan 6",
  "Model area: enam potongan 1/8 membentuk 3/4",
  "Garis bilangan: enam lompatan 1/8 mencapai 3/4",
  "Makna verbal: ada enam unit 1/8 dalam 3/4"
];

const elements = {
  image: document.querySelector("#scene-image"),
  interactions: document.querySelector("#scene-interactions"),
  stepLabel: document.querySelector("#step-label"),
  progressLabel: document.querySelector("#progress-label"),
  progressFill: document.querySelector("#progress-fill"),
  gardenTip: document.querySelector("#garden-tip"),
  sceneCaption: document.querySelector("#scene-caption"),
  sceneIcon: document.querySelector("#scene-icon"),
  kicker: document.querySelector("#step-kicker"),
  title: document.querySelector("#step-title"),
  instruction: document.querySelector("#step-instruction"),
  selectionBox: document.querySelector("#selection-box"),
  selectionTitle: document.querySelector("#selection-title"),
  selectionCount: document.querySelector("#selection-count"),
  selectionFill: document.querySelector("#selection-fill"),
  selectionHint: document.querySelector("#selection-hint"),
  reflectionForm: document.querySelector("#reflection-form"),
  reflections: [
    document.querySelector("#reflection-one"),
    document.querySelector("#reflection-two")
  ],
  feedback: document.querySelector("#feedback"),
  actionButton: document.querySelector("#action-button"),
  actionLabel: document.querySelector("#action-label"),
  tinyNote: document.querySelector("#tiny-note"),
  footerStep: document.querySelector("#footer-step")
};

let stepIndex = 0;
let locked = false;
let feedbackMessage = "";
let feedbackIsSuccess = false;
let matchSelections = { model: null, expression: null, verbal: null };
let matchedValues = new Set();
let activeRoleCard = "";
let rolePlacements = { dividend: "", divisor: "" };
let selectedForms = new Set();

function currentStep() {
  return STEPS[stepIndex];
}

function createHit(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `scene-hit ${className}`;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

function clearFeedback() {
  feedbackMessage = "";
  feedbackIsSuccess = false;
}

function setFeedback(message, success = false) {
  feedbackMessage = message;
  feedbackIsSuccess = success;
}

function clearStepChoices() {
  matchSelections = { model: null, expression: null, verbal: null };
  matchedValues = new Set();
  activeRoleCard = "";
  rolePlacements = { dividend: "", divisor: "" };
  selectedForms = new Set();
  for (const field of elements.reflections) field.value = "";
}

function startMission() {
  stepIndex = 0;
  locked = false;
  clearFeedback();
  clearStepChoices();
  render();
}

function chooseMatch(column, index, value) {
  if (locked || matchedValues.has(value)) return;
  matchSelections[column] = { index, value };
  clearFeedback();
  render();
}

function addMatchChoices(column, values, className, labels) {
  values.forEach((value, index) => {
    const button = createHit(labels[index], `${className} match-row-${index}`, () => {
      chooseMatch(column, index, value);
    });
    button.dataset.matchColumn = column;
    button.dataset.matchIndex = String(index);
    const isMatched = matchedValues.has(value);
    button.classList.toggle("is-picked", matchSelections[column]?.index === index);
    button.classList.toggle("is-correct", isMatched);
    button.disabled = locked || isMatched;
    elements.interactions.append(button);
  });
}

function addMatchingInteractions() {
  const modelLabels = ["Model area: 1/4", "Model area: 3/4", "Model area: 2/4"];
  const expressionLabels = ["Ekspresi: 1/4 dibagi 1/4", "Ekspresi: 3/4 dibagi 1/4", "Ekspresi: 2/4 dibagi 1/4"];
  const verbalLabels = [
    "Makna verbal: banyak unit 1/4 dalam 3/4",
    "Makna verbal: banyak unit 1/4 dalam 2/4",
    "Makna verbal: banyak unit 1/4 dalam 1/4"
  ];
  addMatchChoices("model", MATCH_VALUES, "s07-model", modelLabels);
  addMatchChoices("expression", MATCH_VALUES, "s07-expression", expressionLabels);
  addMatchChoices("verbal", VERBAL_VALUES, "s07-verbal", verbalLabels);
}

function selectRoleCard(value) {
  if (locked) return;
  activeRoleCard = activeRoleCard === value ? "" : value;
  clearFeedback();
  render();
}

function placeRole(role) {
  if (locked || !activeRoleCard) return;
  rolePlacements[role] = activeRoleCard;
  activeRoleCard = "";
  clearFeedback();
  render();
}

function createRoleCard(value, className, label) {
  const card = createHit(label, className, () => selectRoleCard(value));
  card.draggable = !locked;
  card.classList.toggle("is-picked", activeRoleCard === value);
  card.addEventListener("dragstart", (event) => {
    if (locked) {
      event.preventDefault();
      return;
    }
    activeRoleCard = value;
    event.dataTransfer.setData("text/plain", value);
    event.dataTransfer.effectAllowed = "move";
  });
  elements.interactions.append(card);
}

function createRoleTarget(role, className, label) {
  const target = createHit(label, className, () => placeRole(role));
  const value = rolePlacements[role];
  target.textContent = value;
  target.classList.toggle("has-value", Boolean(value));
  target.addEventListener("dragover", (event) => {
    if (!locked) event.preventDefault();
  });
  target.addEventListener("drop", (event) => {
    event.preventDefault();
    const draggedValue = event.dataTransfer.getData("text/plain");
    if (draggedValue === "3/4" || draggedValue === "1/4") {
      rolePlacements[role] = draggedValue;
      activeRoleCard = "";
      clearFeedback();
      render();
    }
  });
  elements.interactions.append(target);
}

function addRoleInteractions() {
  createRoleCard("3/4", "s08-card-34", "Kartu pecahan 3/4");
  createRoleCard("1/4", "s08-card-14", "Kartu pecahan 1/4");
  createRoleTarget("dividend", "s08-drop-dividend", "Area kuantitas yang diukur, pembilang 3/4");
  createRoleTarget("divisor", "s08-drop-divisor", "Area ukuran satu unit, pembagi 1/4");
}

function addFormChoices() {
  const classes = ["s09-option-a", "s09-option-b", "s09-option-c", "s09-option-d"];
  ANSWER_LABELS.forEach((label, index) => {
    const value = String(index);
    const option = createHit(label, classes[index], () => {
      if (locked) return;
      if (selectedForms.has(value)) selectedForms.delete(value);
      else selectedForms.add(value);
      clearFeedback();
      render();
    });
    option.classList.toggle("is-picked", selectedForms.has(value));
    if (locked) option.classList.add("is-correct");
    option.setAttribute("aria-pressed", String(selectedForms.has(value)));
    elements.interactions.append(option);
  });
}

function addReflectionInputs() {
  elements.reflections.forEach((field, index) => {
    const overlay = document.createElement("textarea");
    overlay.className = "s10-reflection";
    overlay.id = `reflection-overlay-${index}`;
    overlay.value = field.value;
    overlay.disabled = locked;
    overlay.setAttribute("aria-label", index === 0
      ? "Jawaban refleksi: peran bilangan pertama dalam pembagian pecahan"
      : "Jawaban refleksi: bagaimana model gambar membantu memahami pembagian");
    overlay.addEventListener("input", () => {
      field.value = overlay.value;
      clearFeedback();
    });
    elements.interactions.append(overlay);
  });
}

function renderInteractions() {
  elements.interactions.replaceChildren();
  if (stepIndex === 1) addMatchingInteractions();
  if (stepIndex === 2) addRoleInteractions();
  if (stepIndex === 3) addFormChoices();
  if (stepIndex === 4) addReflectionInputs();
}

function stepProgress() {
  if (stepIndex === 0) return { count: Number(locked), total: 1 };
  if (stepIndex === 1) return { count: matchedValues.size, total: 3 };
  if (stepIndex === 2) {
    return {
      count: Number(Boolean(rolePlacements.dividend)) + Number(Boolean(rolePlacements.divisor)),
      total: 2
    };
  }
  if (stepIndex === 3) return { count: selectedForms.size, total: 4 };
  return {
    count: elements.reflections.filter((field) => field.value.trim().length >= 5).length,
    total: 2
  };
}

function render() {
  const step = currentStep();
  const progress = stepProgress();
  elements.image.src = step.image;
  elements.image.alt = `${step.id}: ${step.label}`;
  elements.stepLabel.textContent = `${step.id} · ${step.label.toUpperCase()}`;
  elements.progressLabel.textContent = `${stepIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${((stepIndex + 1) / STEPS.length) * 100}%`;
  elements.gardenTip.textContent = locked ? "Jawaban benar" : step.instruction;
  elements.sceneCaption.textContent = `${step.id} · ${step.label}`;
  elements.sceneIcon.textContent = ["🔎", "🧩", "⚖️", "🔷", "🌟"][stepIndex];
  elements.kicker.textContent = `MISI 2 · ${step.label.toUpperCase()}`;
  elements.title.textContent = step.title;
  elements.instruction.textContent = step.instruction;
  elements.reflectionForm.hidden = stepIndex !== 4;
  for (const field of elements.reflections) field.disabled = locked;
  elements.selectionBox.hidden = stepIndex === 4;
  elements.selectionCount.innerHTML = `${progress.count} <small>/ ${progress.total}</small>`;
  elements.selectionFill.style.width = `${Math.min(100, (progress.count / progress.total) * 100)}%`;
  elements.selectionHint.textContent = locked
    ? "Jawaban benar. Lanjut ke tahap berikutnya."
    : stepIndex === 0
      ? "Amati model area, ekspresi simbolik, dan makna verbal."
      : stepIndex === 1
        ? matchedValues.size === 3
          ? "Semua representasi sudah terhubung."
          : `Pilih tiga kartu yang cocok untuk memasangkan ${matchedValues.size + 1} dari 3 situasi.`
        : stepIndex === 2
          ? "Tempatkan 3/4 pada kuantitas yang diukur dan 1/4 pada ukuran satu unit."
          : "Pilih semua kartu yang setara dengan ekspresi pembagian.";
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.classList.toggle("success", feedbackIsSuccess);
  elements.feedback.hidden = !feedbackMessage;
  elements.actionLabel.textContent = locked
    ? stepIndex === STEPS.length - 1 ? "Kembali ke peta episode" : "Lanjutkan misi"
    : stepIndex === 0 ? "Saya sudah mengamati"
      : stepIndex === 4 ? "Selesaikan refleksi" : "Periksa pilihan";
  elements.actionButton.dataset.mode = locked ? "continue" : "check";
  elements.tinyNote.textContent = locked
    ? "Lanjutkan petualangan untuk membuka tahap berikutnya."
    : "Kamu bisa mengubah pilihan sebelum memeriksa jawaban.";
  elements.footerStep.textContent = `Misi 2 · ${step.label}`;
  renderInteractions();
}

function completeStep(message) {
  locked = true;
  setFeedback(message, true);
  render();
}

function checkMatching() {
  if (matchedValues.size === 3) {
    completeStep("Bagus! Model, ekspresi, dan makna verbal kini terhubung dengan tepat.");
    return;
  }
  const { model, expression, verbal } = matchSelections;
  if (!model || !expression || !verbal) {
    setFeedback("Pilih satu kartu dari setiap kolom: model, ekspresi, dan makna verbal.");
    render();
    return;
  }
  if (model.value === expression.value && expression.value === verbal.value) {
    matchedValues.add(model.value);
    matchSelections = { model: null, expression: null, verbal: null };
    if (matchedValues.size === 3) {
      completeStep("Bagus! Ketiga representasi sudah menunjukkan situasi pembagian yang sama.");
      return;
    }
    setFeedback("Pasangan tepat! Lanjutkan mencocokkan situasi berikutnya.", true);
    render();
    return;
  }
  setFeedback("Belum cocok. Periksa kembali jumlah bagian pada model, ekspresi, dan kalimatnya.");
  render();
}

function checkStep() {
  if (locked) {
    if (stepIndex === STEPS.length - 1) {
      window.location.href = "../E2_M1/index.html";
      return;
    }
    stepIndex += 1;
    locked = false;
    clearFeedback();
    render();
    return;
  }

  if (stepIndex === 0) {
    completeStep("Tepat! Ketiga representasi menjelaskan pembagian sebagai pengukuran.");
    return;
  }

  if (stepIndex === 1) {
    checkMatching();
    return;
  }

  if (stepIndex === 2) {
    if (rolePlacements.dividend === "3/4" && rolePlacements.divisor === "1/4") {
      completeStep("Tepat! 3/4 adalah kuantitas yang diukur, sedangkan 1/4 adalah ukuran satu unit.");
    } else {
      setFeedback("Perhatikan peran bilangan: 3/4 menunjukkan kuantitas yang diukur, sedangkan 1/4 menentukan ukuran satu unit.");
      render();
    }
    return;
  }

  if (stepIndex === 3) {
    if (selectedForms.size === 4) {
      completeStep("Tepat! Model area, garis bilangan, makna verbal, dan ekspresi simbolik menyatakan 3/4 ÷ 1/8 = 6.");
    } else {
      setFeedback(`Pilih semua bentuk yang menyatakan 3/4 ÷ 1/8. Periksa model, garis bilangan, kalimat, dan simbol (${selectedForms.size} dari 4).`);
      render();
    }
    return;
  }

  if (elements.reflections.every((field) => field.value.trim().length >= 5)) {
    completeStep("Refleksi tersimpan. Kamu berhasil menghubungkan berbagai representasi pembagian pecahan.");
  } else {
    setFeedback("Lengkapi kedua jawaban refleksi dengan satu kalimat singkat.");
    render();
  }
}

document.querySelector("#action-button").addEventListener("click", checkStep);
document.querySelector("#restart-mission").addEventListener("click", startMission);
document.querySelector("#back-to-map").addEventListener("click", () => {
  window.location.href = "../E2_M1/index.html";
});
for (const field of elements.reflections) {
  field.addEventListener("input", () => {
    const overlay = document.querySelector(`#reflection-overlay-${elements.reflections.indexOf(field)}`);
    if (overlay) overlay.value = field.value;
    clearFeedback();
  });
}

render();
