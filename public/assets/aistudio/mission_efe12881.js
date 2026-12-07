const STEPS = [
  {
    id: "S06",
    label: "MENGAMATI REPRESENTASI",
    kicker: "MISI 2 · MENGAMATI REPRESENTASI",
    icon: "🔎",
    title: "Amati tiga representasi pecahan",
    description: "Perhatikan kartu visual, simbolik, dan verbal pada mosaik. Belum perlu memasangkan—kenali dahulu pola dan hubungan yang ditunjukkan.",
    prompt: "Amati gambar, lalu tandai pengamatanmu di panel misi.",
    image: "PM-1.png",
    solvedImage: "PM-2.png",
    type: "observe",
    success: "Pengamatan selesai. Kamu sudah melihat representasi visual, simbolik, dan verbal. Sekarang lanjutkan ke pencocokan."
  },
  {
    id: "S07",
    label: "MENCOCOKKAN VISUAL DAN SIMBOL",
    kicker: "MISI 2 · MENCOCOKKAN REPRESENTASI",
    icon: "🧩",
    title: "Temukan simbol yang cocok",
    description: "Cocokkan mosaik yang menunjukkan setengah bagian dengan simbol pecahan yang sesuai.",
    prompt: "Seret kartu pecahan yang cocok ke area kosong.",
    image: "PM-3.png",
    solvedImage: "PM-4.png",
    type: "drag-drop",
    layout: "cards",
    options: [
      { label: "1/2", imageLabel: "1/2", value: "1/2", position: [48, 18, 11.5, 20.5], correct: true },
      { label: "2/3", imageLabel: "2/3", value: "2/3", position: [60.5, 18, 12, 20.5] },
      { label: "1/3", imageLabel: "1/3", value: "1/3", position: [73.5, 18, 12, 20.5] }
    ],
    dropTarget: [58.3, 46, 16.9, 20.5],
    answerPosition: [56, 58.5, 5.5, 13],
    success: "Benar! Bagian ungu pada mosaik menunjukkan 1/2."
  },
  {
    id: "S08",
    label: "MENJELASKAN KECOCOKAN",
    kicker: "MISI 2 · JELASKAN HUBUNGANNYA",
    icon: "💬",
    title: "Mengapa model ini cocok?",
    description: "Hubungkan irisan pada mosaik dengan perkalian pecahan 1/2 × 2/3.",
    prompt: "Pilih penjelasan yang paling sesuai pada gambar.",
    image: "PM-5.png",
    solvedImage: "PM-6.png",
    type: "single",
    layout: "tray",
    tray: { left: 20, top: 74, width: 60, height: 13 },
    options: [
      { label: "Irisannya 2 dari 6 bagian, jadi 2/6 = 1/3.", imageLabel: "2/6 = 1/3", value: "overlap", correct: true },
      { label: "Semua 6 bagian terpilih, jadi nilainya 6/6.", imageLabel: "6/6", value: "whole" },
      { label: "Hanya menghitung 2 bagian tanpa melihat keseluruhan.", imageLabel: "2 bagian", value: "count" }
    ],
    success: "Tepat. Irisan adalah 2 dari 6 bagian sama besar, setara dengan 1/3."
  },
  {
    id: "S09",
    label: "TANTANGAN REPRESENTASI",
    kicker: "MISI 2 · BEBERAPA REPRESENTASI",
    icon: "🔷",
    title: "Pilih semua bentuk yang setara",
    description: "Pilih dua model atau simbol yang sama nilainya dengan hasil perkalian.",
    prompt: "Pilih dua kartu pada gambar.",
    image: "PM-7.png",
    solvedImage: "PM-8.png",
    type: "multiple",
    layout: "cards",
    options: [
      { label: "Model area 2 dari 6 bagian (2/6)", imageLabel: "Model area", value: "2/6", position: [12, 26, 23, 34], correct: true },
      { label: "Pecahan 1/3", imageLabel: "1/3", value: "1/3", position: [34, 68, 33, 19], correct: true },
      { label: "Pecahan 1/2", imageLabel: "1/2", value: "1/2", position: [67, 26, 24, 34] },
      { label: "Pecahan 2/3", imageLabel: "2/3", value: "2/3", position: [36, 26, 28, 34] }
    ],
    success: "Tepat! Model 2/6 dan simbol 1/3 sama-sama mewakili hasil perkalian tersebut."
  },
  {
    id: "S10",
    label: "REFLEKSI MISI 2",
    kicker: "MISI 2 · REFLEKSI",
    icon: "🌟",
    title: "Strategi apa yang membantumu?",
    description: "Ceritakan hubungan antara bagian kristal yang terlihat dan simbol perkaliannya.",
    prompt: "Tuliskan refleksimu langsung pada buku di gambar.",
    image: "PM-9.png",
    solvedImage: "PM-10.png",
    type: "reflection",
    success: "Refleksimu tersimpan. Kamu berhasil menghubungkan model visual, simbolik, dan penjelasan pecahan!"
  }
];

const elements = {
  image: document.querySelector("#scene-art"),
  imageInteractions: document.querySelector("#image-interactions"),
  sceneLabel: document.querySelector("#scene-label"),
  progressLabel: document.querySelector("#progress-label"),
  progressFill: document.querySelector("#progress-fill"),
  gardenTip: document.querySelector("#garden-tip"),
  kicker: document.querySelector("#mission-kicker"),
  title: document.querySelector("#mission-title"),
  description: document.querySelector("#mission-description"),
  selectionBox: document.querySelector("#selection-box"),
  selectionTitle: document.querySelector("#selection-title"),
  selectionCount: document.querySelector("#selection-count"),
  selectionFill: document.querySelector("#selection-fill"),
  selectionHint: document.querySelector("#selection-hint"),
  reflectionAnswer: null,
  feedback: document.querySelector("#feedback"),
  actionButton: document.querySelector("#action-button"),
  actionLabel: document.querySelector("#action-label"),
  tinyNote: document.querySelector("#tiny-note"),
  sceneIcon: document.querySelector("#scene-icon")
};

let sceneIndex = 0;
let selected = new Set();
let locked = false;
let finished = false;
let feedbackMessage = "";
let feedbackIsSuccess = false;
let reflectionText = "";
let pendingDrop = null;

function currentStep() {
  return STEPS[sceneIndex];
}

function positionElement(element, position) {
  const [left, top, width, height] = position;
  element.style.left = `${left}%`;
  element.style.top = `${top}%`;
  element.style.width = `${width}%`;
  element.style.height = `${height}%`;
}

function addImageChoice(step, option, index) {
  const button = document.createElement("button");
  button.className = `image-choice${step.type === "drag-drop" ? " image-drag-choice" : step.layout === "cards" ? " image-choice-card" : ""}`;
  button.type = "button";
  button.textContent = step.type === "drag-drop" || step.layout !== "cards" ? option.imageLabel : "";
  button.setAttribute("aria-label", option.label);
  button.setAttribute("aria-pressed", String(selected.has(option.value)));
  button.disabled = locked;
  button.classList.toggle("is-picked", selected.has(option.value));
  button.classList.toggle("is-armed", pendingDrop === option.value);
  button.classList.toggle("is-correct", locked && option.correct);
  if (step.type === "drag-drop") {
    positionElement(button, option.position);
    button.addEventListener("pointerdown", (event) => startDrag(event, button, option));
    button.addEventListener("click", () => {
      if (dragMoved) {
        dragMoved = false;
        return;
      }
      pendingDrop = option.value;
      renderImageInteractions(step);
      elements.selectionHint.textContent = "Kartu dipilih. Klik area garis putus-putus untuk meletakkannya.";
    });
  } else if (step.layout === "cards") {
    positionElement(button, option.position);
  } else {
    button.addEventListener("click", () => toggleOption(option.value, step.type));
    return button;
  }
  button.addEventListener("click", () => toggleOption(option.value, step.type));
  return button;
}

let activeDrag = null;
let dragMoved = false;

function startDrag(event, button, option) {
  if (locked || event.button !== 0) return;
  event.preventDefault();
  dragMoved = false;
  const bounds = button.getBoundingClientRect();
  const ghost = document.createElement("div");
  ghost.className = "drag-ghost";
  ghost.textContent = option.imageLabel;
  ghost.style.width = `${bounds.width}px`;
  ghost.style.height = `${bounds.height}px`;
  document.body.append(ghost);
  activeDrag = {
    pointerId: event.pointerId,
    option,
    button,
    ghost
  };
  button.classList.add("is-dragging");
  button.setPointerCapture(event.pointerId);
  moveDrag(event);
  button.addEventListener("pointermove", moveDrag);
  button.addEventListener("pointerup", finishDrag, { once: true });
  button.addEventListener("pointercancel", cancelDrag, { once: true });
}

function moveDrag(event) {
  if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
  dragMoved = true;
  activeDrag.ghost.style.left = `${event.clientX}px`;
  activeDrag.ghost.style.top = `${event.clientY}px`;
}

function finishDrag(event) {
  if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
  const target = elements.imageInteractions.querySelector(".image-drop-zone");
  const targetBounds = target.getBoundingClientRect();
  const droppedInside = event.clientX >= targetBounds.left
    && event.clientX <= targetBounds.right
    && event.clientY >= targetBounds.top
    && event.clientY <= targetBounds.bottom;
  const option = activeDrag.option;
  clearDrag();
  if (droppedInside) {
    acceptDrop(option.value);
  }
}

function cancelDrag() {
  clearDrag();
}

function clearDrag() {
  if (!activeDrag) return;
  activeDrag.button.classList.remove("is-dragging");
  activeDrag.button.removeEventListener("pointermove", moveDrag);
  activeDrag.ghost.remove();
  activeDrag = null;
  window.setTimeout(() => {
    dragMoved = false;
  }, 0);
}

function acceptDrop(value) {
  if (locked) return;
  selected = new Set([value]);
  pendingDrop = null;
  feedbackMessage = "";
  feedbackIsSuccess = false;
  render();
}

function renderImageInteractions(step) {
  elements.imageInteractions.replaceChildren();
  elements.imageInteractions.hidden = finished;
  elements.imageInteractions.setAttribute(
    "aria-label",
    step.type === "observe" || finished
      ? "Ilustrasi tanpa pilihan jawaban"
      : step.type === "drag-drop"
        ? "Seret kartu simbol ke area pasangan pada gambar"
        : "Pilih jawaban langsung pada gambar"
  );

  if (finished || step.type === "observe") return;
  if (locked && step.type === "multiple") return;

  if (step.type === "drag-drop") {
    if (locked) {
      const answer = document.createElement("div");
      answer.className = "image-answer-fraction";
      answer.setAttribute("role", "img");
      answer.setAttribute("aria-label", `Jawaban benar: ${selected.values().next().value}`);
      const [numerator, denominator] = selected.values().next().value.split("/");
      const numeratorPart = document.createElement("span");
      numeratorPart.textContent = numerator;
      answer.append(numeratorPart);
      const fractionBar = document.createElement("span");
      fractionBar.className = "fraction-bar";
      fractionBar.setAttribute("aria-hidden", "true");
      answer.append(fractionBar);
      const denominatorPart = document.createElement("span");
      denominatorPart.textContent = denominator;
      answer.append(denominatorPart);
      positionElement(answer, step.answerPosition);
      elements.imageInteractions.append(answer);
      return;
    }

    const [left, top, width, height] = step.dropTarget;
    const target = document.createElement("button");
    target.type = "button";
    target.className = "image-drop-zone";
    target.setAttribute("aria-label", selected.size
      ? `Kartu diletakkan: ${step.options.find((option) => option.value === [...selected][0]).label}. Klik untuk mengganti kartu.`
      : "Area lepas kartu simbol");
    target.textContent = selected.size
      ? step.options.find((option) => option.value === [...selected][0]).imageLabel
      : "";
    target.classList.toggle("has-card", selected.size > 0);
    target.classList.toggle("is-armed", Boolean(pendingDrop));
    target.classList.toggle("is-wrong", Boolean(feedbackMessage) && !feedbackIsSuccess);
    target.disabled = locked;
    positionElement(target, [left, top, width, height]);
    target.addEventListener("click", () => {
      if (pendingDrop) {
        acceptDrop(pendingDrop);
      } else if (selected.size > 0) {
        pendingDrop = [...selected][0];
        selected.clear();
        feedbackMessage = "";
        render();
      }
    });
    elements.imageInteractions.append(target);
    for (const [index, option] of step.options.entries()) {
      elements.imageInteractions.append(addImageChoice(step, option, index));
    }
    return;
  }

  if (step.type === "reflection") {
    if (locked) return;

    const label = document.createElement("label");
    label.className = "image-reflection-label";
    label.htmlFor = "image-reflection-answer";
    label.textContent = "Tuliskan strategimu";
    elements.imageInteractions.append(label);

    const textarea = document.createElement("textarea");
    textarea.className = "image-reflection-input";
    textarea.id = "image-reflection-answer";
    textarea.maxLength = 280;
    textarea.placeholder = "Ceritakan cara kamu mencocokkan mosaik dan pecahannya…";
    textarea.value = reflectionText;
    textarea.setAttribute("aria-label", "Tuliskan refleksi langsung pada gambar buku");
    textarea.addEventListener("input", () => {
      reflectionText = textarea.value;
      elements.actionButton.disabled = reflectionText.trim().length < 5;
    });
    elements.imageInteractions.append(textarea);

    elements.reflectionAnswer = textarea;
    return;
  }

  const tray = step.layout === "tray" ? document.createElement("div") : null;
  if (tray) {
    tray.className = "image-choice-tray";
    positionElement(tray, [step.tray.left, step.tray.top, step.tray.width, step.tray.height]);
    elements.imageInteractions.append(tray);
  }

  for (const [index, option] of step.options.entries()) {
    const button = addImageChoice(step, option, index);
    if (tray) tray.append(button);
    else elements.imageInteractions.append(button);
  }
}

function render() {
  const step = currentStep();
  elements.sceneLabel.textContent = `${step.id} · ${step.label}`;
  elements.progressLabel.textContent = finished ? "Selesai" : `${sceneIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${finished ? 100 : ((sceneIndex + 1) / STEPS.length) * 100}%`;
  elements.gardenTip.textContent = finished ? "Misi berhasil diselesaikan" : step.prompt;
  elements.image.src = finished || locked ? step.solvedImage : step.image;
  elements.image.alt = `${step.id} — ${step.label}`;
  elements.sceneIcon.textContent = step.icon;
  elements.kicker.textContent = finished ? "MISI SELESAI" : step.kicker;
  elements.title.textContent = finished ? "Penjelajah mosaik kristal!" : step.title;
  elements.description.textContent = finished
    ? "Kamu telah menyelesaikan seluruh tahapan Misi 2 dan menghubungkan model visual dengan simbol pecahan."
    : step.description;
  elements.selectionBox.hidden = step.type === "reflection" || step.type === "observe" || finished;
  elements.selectionTitle.textContent = "Jawaban terpilih";
  elements.selectionCount.innerHTML = `${selected.size} <small>/ ${step.type === "multiple" ? 2 : 1}</small>`;
  elements.selectionFill.style.width = `${Math.min(100, (selected.size / (step.type === "multiple" ? 2 : 1)) * 100)}%`;
  elements.selectionHint.textContent = locked
    ? "Jawaban benar. Lanjut ke tahap berikutnya."
    : step.type === "drag-drop"
      ? selected.size
        ? "Kartu sudah diletakkan. Periksa kecocokannya."
        : "Seret kartu simbol ke area garis putus-putus pada gambar."
      : step.type === "multiple"
      ? "Pilih dua representasi langsung pada gambar."
      : step.type === "reflection"
        ? "Tulis sedikitnya satu kalimat pada buku."
        : "Pilih jawaban langsung pada gambar.";
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.classList.toggle("success", feedbackIsSuccess);
  elements.feedback.hidden = !feedbackMessage;
  elements.tinyNote.textContent = finished
    ? "Kembali ke peta untuk memilih misi lainnya."
    : "Kamu bisa mengubah pilihan sebelum memeriksa jawaban.";

  if (finished) {
    elements.actionLabel.textContent = "Kembali ke peta misi";
    elements.actionButton.disabled = false;
  } else if (locked) {
    elements.actionLabel.textContent = sceneIndex === STEPS.length - 1 ? "Selesaikan misi" : "Lanjutkan misi";
    elements.actionButton.disabled = false;
  } else if (step.type === "observe") {
    elements.actionLabel.textContent = "Saya sudah mengamati";
    elements.actionButton.disabled = false;
  } else if (step.type === "reflection") {
    elements.actionLabel.textContent = "Selesaikan refleksi";
    elements.actionButton.disabled = reflectionText.trim().length < 5;
  } else {
    elements.actionLabel.textContent = selected.size
      ? "Periksa pilihan"
      : "Pilih jawaban dulu";
    elements.actionButton.disabled = selected.size === 0;
  }

  renderImageInteractions(step);
}

function toggleOption(value, type) {
  if (locked) return;
  if (type === "multiple") {
    if (selected.has(value)) {
      selected.delete(value);
    } else if (selected.size < 2) {
      selected.add(value);
    }
  } else {
    selected = new Set([value]);
  }
  feedbackMessage = "";
  feedbackIsSuccess = false;
  render();
}

function isCorrect() {
  const correctAnswers = currentStep().options
    .filter((option) => option.correct)
    .map((option) => option.value);
  return selected.size === correctAnswers.length
    && correctAnswers.every((answer) => selected.has(answer));
}

function showResult() {
  if (isCorrect()) {
    locked = true;
    feedbackMessage = currentStep().success;
    feedbackIsSuccess = true;
  } else {
    feedbackMessage = currentStep().type === "multiple"
      ? "Belum tepat. Pilih tepat dua representasi yang setara dengan hasil perkalian."
      : "Belum tepat. Coba amati kembali warna, jumlah bagian, dan bentuk pecahannya.";
    feedbackIsSuccess = false;
  }
  render();
}

function advance() {
  if (sceneIndex === STEPS.length - 1) {
    finished = true;
  } else {
    sceneIndex += 1;
  }
  selected = new Set();
  pendingDrop = null;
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

  if (locked) {
    advance();
    return;
  }

  if (currentStep().type === "reflection") {
    if (reflectionText.trim().length < 5) return;
    locked = true;
    feedbackMessage = currentStep().success;
    feedbackIsSuccess = true;
    render();
    return;
  }

  if (currentStep().type === "observe") {
    locked = true;
    feedbackMessage = currentStep().success;
    feedbackIsSuccess = true;
    render();
    return;
  }

  showResult();
}

function restart() {
  sceneIndex = 0;
  selected = new Set();
  locked = false;
  finished = false;
  feedbackMessage = "";
  feedbackIsSuccess = false;
  reflectionText = "";
  pendingDrop = null;
  elements.reflectionAnswer = null;
  render();
}

elements.actionButton.addEventListener("click", handleAction);
document.querySelector("#restart-button").addEventListener("click", restart);
document.querySelector("#home-button").addEventListener("click", () => {
  window.location.href = "../E01_M01_S02-S05_8_Alternatif/index.html#mission-map";
});

render();
