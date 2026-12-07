const STEPS = [
  {
    id: "S01",
    label: "Discovering the Quantity",
    title: "Menemukan panjang sungai",
    instruction: "Pilih tiga bagian berwarna pada jalur sungai, lalu periksa pilihanmu.",
    image: "PM-1.png"
  },
  {
    id: "S02",
    label: "Choosing a Measuring Unit",
    title: "Memilih satuan ukur",
    instruction: "Gunakan potongan 1/4 sebagai satuan ukur. Seret kartu ke petak kosong, atau ketuk kartu lalu petaknya.",
    image: "PM-2.png"
  },
  {
    id: "S03",
    label: "How Many Units Fit?",
    title: "Menghitung banyak satuan",
    instruction: "Berapa banyak unit 1/4 yang muat di dalam 3/4? Pilih jawaban yang tepat.",
    image: "PM-3-GANTI.png"
  },
  {
    id: "S04",
    label: "When Division Becomes Larger",
    title: "Membagi dengan satuan pecahan",
    instruction: "Hitung potongan 1/4 pada dua unit. Pilih setiap potongan, lalu periksa hasilnya.",
    image: "PM-4.png"
  },
  {
    id: "S05",
    label: "Mission 1 Reflection",
    title: "Refleksi Misi 1",
    instruction: "Jawab pertanyaan refleksi berdasarkan pengalamanmu mengukur dengan pecahan.",
    image: "PM-5.png"
  }
];

const elements = {
  map: document.querySelector("#episode-map"),
  mission: document.querySelector("#mission-screen"),
  mapNotice: document.querySelector("#map-notice"),
  frame: document.querySelector("#scene-frame"),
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
  selectionCount: document.querySelector("#selection-count"),
  selectionFill: document.querySelector("#selection-fill"),
  selectionHint: document.querySelector("#selection-hint"),
  feedback: document.querySelector("#feedback"),
  actionButton: document.querySelector("#action-button"),
  actionLabel: document.querySelector("#action-label"),
  tinyNote: document.querySelector("#tiny-note"),
  footerStep: document.querySelector("#footer-step"),
  reflectionForm: document.querySelector("#reflection-form"),
  reflections: [
    document.querySelector("#reflection-one"),
    document.querySelector("#reflection-two"),
    document.querySelector("#reflection-three")
  ]
};

let stepIndex = 0;
let selectedSegments = new Set();
let selectedAnswer = "";
let selectedQuarters = new Set();
let sourceArmed = false;
let unitPlaced = false;
let locked = false;
let feedbackMessage = "";
let feedbackIsSuccess = false;

function currentStep() {
  return STEPS[stepIndex];
}

function createHitButton(label, className, onClick) {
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

function setFeedback(message, isSuccess = false) {
  feedbackMessage = message;
  feedbackIsSuccess = isSuccess;
}

function chooseSegment(index) {
  if (locked) return;
  if (selectedSegments.has(index)) selectedSegments.delete(index);
  else selectedSegments.add(index);
  clearFeedback();
  render();
}

function placeUnit() {
  if (locked) return;
  if (!sourceArmed) {
    sourceArmed = true;
    clearFeedback();
    render();
    return;
  }
  unitPlaced = true;
  sourceArmed = false;
  clearFeedback();
  render();
}

function addStepOneInteractions() {
  for (let index = 0; index < 4; index += 1) {
    const segment = createHitButton(
      `Bagian sungai ${index + 1}`,
      "segment-choice",
      () => chooseSegment(index)
    );
    segment.classList.toggle("is-picked", selectedSegments.has(index));
    if (locked && index < 3) segment.classList.add("is-correct");
    elements.interactions.append(segment);
  }
}

function addStepTwoInteractions() {
  const source = createHitButton("Kartu satuan 1/4; ketuk lalu letakkan di petak kosong", "unit-source", () => {
    if (locked) return;
    sourceArmed = !sourceArmed;
    clearFeedback();
    render();
  });
  source.classList.toggle("is-picked", sourceArmed);
  source.draggable = !locked;
  source.addEventListener("dragstart", (event) => {
    if (locked) {
      event.preventDefault();
      return;
    }
    sourceArmed = true;
    event.dataTransfer.setData("text/plain", "quarter-unit");
    event.dataTransfer.effectAllowed = "move";
  });
  elements.interactions.append(source);

  const target = createHitButton("Petak kosong untuk menempatkan satuan 1/4", "unit-drop", placeUnit);
  target.textContent = unitPlaced ? "1/4" : "";
  target.classList.toggle("has-unit", unitPlaced);
  target.addEventListener("dragover", (event) => {
    if (!locked) event.preventDefault();
  });
  target.addEventListener("drop", (event) => {
    event.preventDefault();
    if (event.dataTransfer.getData("text/plain") === "quarter-unit") placeUnit();
  });
  elements.interactions.append(target);
}

function addStepThreeInteractions() {
  const answers = ["A", "B", "C", "D"];
  for (const [index, answer] of answers.entries()) {
    const option = createHitButton(
      `Pilihan ${answer}: ${["3 unit 1/4", "4 unit 1/4", "2 unit 1/4", "1 unit 1/4"][index]}`,
      "answer-choice",
      () => {
        if (locked) return;
        selectedAnswer = answer;
        clearFeedback();
        render();
      }
    );
    option.classList.toggle("is-picked", selectedAnswer === answer);
    if (locked && answer === "A") option.classList.add("is-correct");
    if (locked && selectedAnswer === answer && answer !== "A") option.classList.add("is-wrong");
    elements.interactions.append(option);
  }
}

function addStepFourInteractions() {
  const totalMask = document.createElement("div");
  totalMask.className = "answer-mask total-mask";
  totalMask.textContent = "?";
  totalMask.hidden = locked;
  totalMask.setAttribute("aria-hidden", "true");
  elements.interactions.append(totalMask);

  const resultMask = document.createElement("div");
  resultMask.className = "answer-mask result-mask";
  resultMask.textContent = "?";
  resultMask.hidden = locked;
  resultMask.setAttribute("aria-hidden", "true");
  elements.interactions.append(resultMask);

  for (let index = 0; index < 8; index += 1) {
    const quarter = createHitButton(
      `Potongan 1/4 nomor ${index + 1}`,
      "quarter-choice",
      () => {
        if (locked) return;
        if (selectedQuarters.has(index)) selectedQuarters.delete(index);
        else selectedQuarters.add(index);
        clearFeedback();
        render();
      }
    );
    quarter.classList.toggle("is-picked", selectedQuarters.has(index));
    if (locked) quarter.classList.add("is-correct");
    elements.interactions.append(quarter);
  }
}

function renderInteractions() {
  const step = currentStep();
  elements.interactions.replaceChildren();

  if (stepIndex === 0) addStepOneInteractions();
  if (stepIndex === 1) addStepTwoInteractions();
  if (stepIndex === 2) addStepThreeInteractions();
  if (stepIndex === 3) addStepFourInteractions();
}

function render() {
  const step = currentStep();
  elements.map.hidden = true;
  elements.mission.hidden = false;
  elements.image.src = step.image;
  elements.image.alt = `${step.id}: ${step.label}`;
  elements.stepLabel.textContent = `${step.id} · ${step.label.toUpperCase()}`;
  elements.progressLabel.textContent = `${stepIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${((stepIndex + 1) / STEPS.length) * 100}%`;
  elements.gardenTip.textContent = locked ? "Jawaban benar" : step.instruction;
  elements.sceneCaption.textContent = `${step.id} · ${step.label}`;
  elements.sceneIcon.textContent = ["🔎", "📏", "🧩", "✨", "🌟"][stepIndex];
  elements.kicker.textContent = `MISI 1 · ${step.label.toUpperCase()}`;
  elements.title.textContent = step.title;
  elements.instruction.textContent = step.instruction;
  elements.reflectionForm.hidden = stepIndex !== 4;
  elements.selectionBox.hidden = stepIndex === 4;
  const choiceCount = stepIndex === 0
    ? selectedSegments.size
    : stepIndex === 1
      ? Number(unitPlaced)
      : stepIndex === 2
        ? Number(Boolean(selectedAnswer))
        : selectedQuarters.size;
  const choiceTotal = [3, 1, 1, 8, 0][stepIndex];
  if (stepIndex < 4) {
    elements.selectionCount.innerHTML = `${choiceCount} <small>/ ${choiceTotal}</small>`;
    elements.selectionFill.style.width = `${Math.min(100, (choiceCount / choiceTotal) * 100)}%`;
  }
  elements.selectionHint.textContent = locked
    ? "Jawaban benar. Lanjut ke tahap berikutnya."
    : stepIndex === 0
      ? "Pilih tiga bagian sungai yang terisi air."
      : stepIndex === 1
        ? unitPlaced ? "Satuan 1/4 sudah ditempatkan." : "Pilih kartu 1/4, lalu letakkan di petak kosong."
        : stepIndex === 2
          ? selectedAnswer ? "Pilihanmu siap diperiksa." : "Tandai jawaban yang menurutmu tepat."
          : `${choiceCount} dari 8 potongan 1/4 dipilih.`;
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.classList.toggle("success", feedbackIsSuccess);
  elements.feedback.hidden = !feedbackMessage;
  elements.actionLabel.textContent = locked
    ? stepIndex === STEPS.length - 1 ? "Kembali ke peta Episode 2" : "Lanjutkan"
    : stepIndex === 4 ? "Simpan refleksi" : "Periksa pilihan";
  elements.tinyNote.textContent = locked
    ? "Pilih lanjutkan untuk meneruskan petualangan."
    : "Kamu bisa mengubah pilihan sebelum memeriksa jawaban.";
  elements.footerStep.textContent = `Misi 1 · ${step.label}`;
  renderInteractions();
}

function completeStep() {
  locked = true;
  setFeedback(
    [
      "Benar! Tiga dari empat bagian sungai menunjukkan panjang 3/4 unit.",
      "Tepat! Potongan 1/4 menjadi satuan ukur untuk sungai.",
      "Benar! Ada 3 unit 1/4 di dalam 3/4.",
      "Tepat! Dua unit memuat delapan potongan 1/4.",
      "Refleksimu tersimpan. Kamu berhasil mengukur dengan pecahan!"
    ][stepIndex],
    true
  );
  render();
}

function checkStep() {
  if (locked) {
    if (stepIndex === STEPS.length - 1) {
      showMap();
      return;
    }
    stepIndex += 1;
    selectedSegments = new Set();
    selectedAnswer = "";
    selectedQuarters = new Set();
    sourceArmed = false;
    unitPlaced = false;
    locked = false;
    clearFeedback();
    render();
    return;
  }

  if (stepIndex === 0) {
    if (selectedSegments.size === 3 && [0, 1, 2].every((index) => selectedSegments.has(index))) {
      completeStep();
    } else {
      setFeedback("Amati empat bagian yang sama besar. Bagian mana saja yang terisi air?", false);
      render();
    }
    return;
  }

  if (stepIndex === 1) {
    if (unitPlaced) completeStep();
    else {
      setFeedback("Gunakan satu potongan 1/4 untuk mengisi satu petak panjang sungai.", false);
      render();
    }
    return;
  }

  if (stepIndex === 2) {
    if (selectedAnswer === "A") completeStep();
    else {
      setFeedback(selectedAnswer
        ? "Hitung berapa potongan 1/4 yang sudah ditandai pada jalur."
        : "Pilih salah satu jawaban, lalu hitung potongan 1/4 pada gambar.", false);
      render();
    }
    return;
  }

  if (stepIndex === 3) {
    if (selectedQuarters.size === 8) completeStep();
    else {
      setFeedback(`Hitung setiap potongan 1/4 pada kedua baris. Periksa lagi pilihanmu (${selectedQuarters.size} dari 8).`, false);
      render();
    }
    return;
  }

  const hasAllReflections = elements.reflections.every((field) => field.value.trim().length >= 3);
  if (hasAllReflections) completeStep();
  else {
    setFeedback("Isi ketiga jawaban refleksi dengan satu kalimat singkat.", false);
    render();
  }
}

function startMission() {
  stepIndex = 0;
  selectedSegments = new Set();
  selectedAnswer = "";
  selectedQuarters = new Set();
  sourceArmed = false;
  unitPlaced = false;
  locked = false;
  clearFeedback();
  for (const field of elements.reflections) field.value = "";
  render();
}

function showMap() {
  elements.mission.hidden = true;
  elements.map.hidden = false;
  elements.mapNotice.hidden = true;
}

document.querySelector("#mission-one").addEventListener("click", startMission);
document.querySelector("#mission-two").addEventListener("click", () => {
  window.location.href = "../E2_M2/index.html";
});
document.querySelector("#mission-three").addEventListener("click", () => {
  window.location.href = "../E2_M3/index.html";
});
document.querySelector("#mission-four").addEventListener("click", () => {
  window.location.href = "../E2_M4/index.html";
});
document.querySelector("#episode-reflection").addEventListener("click", () => {
  window.location.href = "../reflection2/index.html";
});
document.querySelector("#start-episode").addEventListener("click", startMission);
document.querySelector("#back-to-map").addEventListener("click", showMap);
document.querySelector("#restart-mission").addEventListener("click", startMission);
document.querySelector("#episode-list").addEventListener("click", () => {
  window.location.href = "../E01_M01_S02-S05_8_Alternatif/index.html#episodes";
});
document.querySelector("#action-button").addEventListener("click", checkStep);

for (const button of document.querySelectorAll(".map-hotspot[data-unavailable]")) {
  button.addEventListener("click", () => {
    elements.mapNotice.textContent = `${button.dataset.unavailable} belum tersedia. Misi 1 sudah bisa dimainkan.`;
    elements.mapNotice.hidden = false;
  });
}
