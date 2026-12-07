"use strict";

const STEPS = [
  {
    id: "S16",
    label: "Exploring the Expedition Problem",
    title: "Menjelajahi masalah ekspedisi",
    instruction: "Baca masalah persediaan beras. Tandai jumlah beras, ukuran satu paket, dan hal yang ditanyakan.",
    image: "PM-1.png",
    action: "Periksa informasi"
  },
  {
    id: "S17",
    label: "Identifying the Measurement Structure",
    title: "Mengenali struktur pengukuran",
    instruction: "Pisahkan kuantitas total, ukuran setiap paket, dan banyak paket yang dicari.",
    image: "PM-3.png",
    action: "Periksa struktur"
  },
  {
    id: "S18",
    label: "Building the Model",
    title: "Membangun model",
    instruction: "Pilih representasi yang dapat menunjukkan banyak unit 1/2 kg di dalam 3 1/2 kg, lalu tempatkan unitnya.",
    image: "PM-5.png",
    action: "Periksa model"
  },
  {
    id: "S19",
    label: "Solving and Allocating",
    title: "Menyelesaikan dan mengalokasikan",
    instruction: "Hitung jumlah paket dan hubungkan hasil perhitungan dengan paket bantuan yang dapat dibuat.",
    image: "PM-9.png",
    action: "Periksa perhitungan"
  },
  {
    id: "S20",
    label: "Explaining the Expedition Decision",
    title: "Menjelaskan keputusan",
    instruction: "Jelaskan mengapa masalah ini merupakan pembagian pecahan dan apa arti hasilnya dalam konteks ekspedisi.",
    image: "PM-10.png",
    action: "Selesaikan misi"
  }
];

const EVENT_NAMES = {
  S16: { highlight: "OnTextHighlight", complete: "SetInfo_F16" },
  S17: { input: "OnInputStructure", attempt: "CheckStructure", hint: "ShowHint(S17)", complete: "SetStructure_F17" },
  S18: { mode: "OnSelectMode", place: "OnPlaceUnit", count: "CountUnit", hint: "ShowHint(S18)", complete: "SetModel_F18" },
  S19: { answer: "OnSubmitAnswer", attempt: "CheckAnswer", hint: "ShowHint(S19)", complete: "SetAnswer_F19" },
  S20: { submit: "OnTextSubmit", complete: "SetGate_M4_Complete" }
};

const elements = {
  image: document.querySelector("#scene-image"),
  stepLabel: document.querySelector("#step-label"),
  progressLabel: document.querySelector("#progress-label"),
  progressFill: document.querySelector("#progress-fill"),
  gardenTip: document.querySelector("#garden-tip"),
  sceneCaption: document.querySelector("#scene-caption"),
  sceneIcon: document.querySelector("#scene-icon"),
  kicker: document.querySelector("#step-kicker"),
  title: document.querySelector("#step-title"),
  instruction: document.querySelector("#step-instruction"),
  interaction: document.querySelector("#mission-interaction"),
  selectionBox: document.querySelector("#selection-box"),
  selectionTitle: document.querySelector("#selection-title"),
  selectionCount: document.querySelector("#selection-count"),
  selectionFill: document.querySelector("#selection-fill"),
  selectionHint: document.querySelector("#selection-hint"),
  feedback: document.querySelector("#feedback"),
  actionButton: document.querySelector("#action-button"),
  actionLabel: document.querySelector("#action-label"),
  tinyNote: document.querySelector("#tiny-note"),
  footerStep: document.querySelector("#footer-step")
};

let stepIndex = 0;
let completed = new Set();
let attempts = {};
let events = [];
let selectedModel = "";
let unitCount = 0;
let modelLocked = false;
let feedbackMessage = "";
let feedbackSuccess = false;

function currentStep() {
  return STEPS[stepIndex];
}

function record(type, details = {}) {
  const event = EVENT_NAMES[currentStep().id][type];
  if (event) events.push({ scene: currentStep().id, event, ...details });
}

function setFeedback(message, success = false) {
  feedbackMessage = message;
  feedbackSuccess = success;
  elements.feedback.textContent = message;
  elements.feedback.hidden = !message;
  elements.feedback.classList.toggle("success", success);
}

function labelSelect(id, label, options) {
  return `<label class="answer-label" for="${id}">${label}<select class="answer-select" id="${id}">${options}</select></label>`;
}

function renderS16() {
  return `
    <p class="interaction-prompt">Pilih informasi pada soal yang menjadi bagian dari masalah pengukuran.</p>
    <div class="answer-stack">
      ${labelSelect("totalAmount", "Kuantitas total yang dibagi", '<option value="">Pilih informasi…</option><option value="total">3 1/2 kg beras</option><option value="unit">1/2 kg beras</option><option value="unknown">Banyak paket</option>')}
      ${labelSelect("unitSize", "Ukuran satu paket (unit pengukuran)", '<option value="">Pilih informasi…</option><option value="total">3 1/2 kg beras</option><option value="unit">1/2 kg beras</option><option value="unknown">Banyak paket</option>')}
      ${labelSelect("unknownValue", "Yang ditanyakan", '<option value="">Pilih informasi…</option><option value="total">Jumlah seluruh beras</option><option value="unit">Isi setiap paket</option><option value="unknown">Banyak paket yang dapat dibuat</option>')}
    </div>`;
}

function renderS17() {
  return `
    <p class="interaction-prompt">Lengkapi tiga bagian struktur masalah dengan informasi yang tepat.</p>
    <div class="answer-stack">
      ${labelSelect("structureTotal", "Total beras (kuantitas yang dibagi)", '<option value="">Pilih…</option><option value="3.5">3 1/2 kg</option><option value="0.5">1/2 kg</option><option value="7">7 paket</option>')}
      ${labelSelect("structureUnit", "Isi tiap paket (unit pengukuran)", '<option value="">Pilih…</option><option value="3.5">3 1/2 kg</option><option value="0.5">1/2 kg</option><option value="7">7 paket</option>')}
      ${labelSelect("structureAsked", "Yang dicari (banyak unit)", '<option value="">Pilih…</option><option value="3.5">3 1/2 kg</option><option value="0.5">1/2 kg</option><option value="7">Banyak paket</option>')}
    </div>
    <div class="step-equation">3 1/2 kg ÷ 1/2 kg per paket = ? paket</div>`;
}

function renderModel() {
  const selected = (value) => selectedModel === value ? "checked" : "";
  const countCells = Array.from({ length: 7 }, (_, index) =>
    `<span class="package-unit ${index < unitCount ? "filled" : ""}" aria-label="Unit paket ${index + 1}">${index < unitCount ? "✓" : index + 1}</span>`
  ).join("");
  return `
    <p class="interaction-prompt">Ketiga jenis model dapat menunjukkan kuantitas yang sama. Pilih satu, lalu hitung setiap unit 1/2 kg.</p>
    <div class="model-choice-list">
      <label class="model-choice"><input type="radio" name="modelType" value="area" ${selected("area")} ${modelLocked ? "disabled" : ""}> Model area: bagi strip 3 1/2 kg menjadi bagian-bagian 1/2 kg.</label>
      <label class="model-choice"><input type="radio" name="modelType" value="numberline" ${selected("numberline")} ${modelLocked ? "disabled" : ""}> Garis bilangan: hitung lompatan 1/2 kg sampai 3 1/2 kg.</label>
      <label class="model-choice"><input type="radio" name="modelType" value="groups" ${selected("groups")} ${modelLocked ? "disabled" : ""}> Model kelompok: hitung kelompok berisi 1/2 kg.</label>
    </div>
    <div class="package-row" aria-label="${unitCount} unit paket dari 7">${countCells}</div>
    <div class="model-actions">
      <button id="addUnit" type="button" ${!selectedModel || unitCount >= 7 || modelLocked ? "disabled" : ""}>Tambahkan 1 unit</button>
      <button id="resetUnits" type="button" ${unitCount === 0 || modelLocked ? "disabled" : ""}>Ulangi hitungan</button>
      <p class="model-count">${unitCount} dari 7 unit 1/2 kg</p>
    </div>
    ${modelLocked ? '<div class="result-banner">Model menunjukkan 7 paket bantuan.</div>' : ""}`;
}

function renderS19() {
  return `
    <p class="interaction-prompt">Pilih hasil setiap langkah. Hubungkan perhitungan dengan tujuh paket berisi 1/2 kg.</p>
    <div class="answer-stack">
      ${labelSelect("convertMixed", "1 · Ubah 3 1/2 menjadi pecahan biasa", '<option value="">Pilih…</option><option value="5/2">5/2</option><option value="7/2">7/2</option><option value="7/3">7/3</option>')}
      ${labelSelect("divideFractions", "2 · Hitung 7/2 ÷ 1/2", '<option value="">Pilih…</option><option value="7/4">7/4</option><option value="7">7</option><option value="14">14</option>')}
      ${labelSelect("packageAnswer", "3 · Banyak paket bantuan", '<option value="">Pilih…</option><option value="3">3 paket</option><option value="7">7 paket</option><option value="14">14 paket</option>')}
    </div>
    <div class="selection-scaffold" id="calculationHint" hidden>
      <strong>Petunjuk langkah hitung</strong>
      <ol><li>Ubah pecahan campuran: 3 1/2 = 7/2.</li><li>Membagi dengan 1/2 sama dengan mengalikan dengan 2/1.</li><li>7/2 × 2/1 = 7 paket.</li></ol>
    </div>
    ${modelLocked ? '<div class="result-banner">🛍️ 7 paket bantuan, masing-masing berisi 1/2 kg beras.</div>' : ""}`;
}

function renderS20() {
  return `
    <p class="interaction-prompt">Tuliskan alasanmu dengan runtut. Jelaskan hubungan cerita, operasi, dan makna jawaban.</p>
    <div class="reflection-fields">
      <label class="answer-label" for="explainDivision">Mengapa masalah ini merupakan pembagian pecahan?
        <textarea class="answer-textarea" id="explainDivision" maxlength="500" placeholder="Apa yang dibagi? Seberapa besar tiap paket? Apa yang dicari?"></textarea>
      </label>
      <label class="answer-label" for="explainResult">Apa arti hasil 7 dalam konteks masalah?
        <textarea class="answer-textarea" id="explainResult" maxlength="500" placeholder="Jelaskan arti 7 paket dan isi tiap paket."></textarea>
      </label>
    </div>
    <div class="selection-scaffold" id="explanationHint" hidden>
      <strong>Awal kalimat untuk membantumu</strong>
      <ol><li>“Ini pembagian karena saya mencari berapa banyak unit … kg yang termuat dalam … kg.”</li><li>“Hasil 7 berarti ada … paket, masing-masing berisi … kg.”</li></ol>
    </div>`;
}

function renderInteraction() {
  const sceneRenderers = [renderS16, renderS17, renderModel, renderS19, renderS20];
  elements.interaction.innerHTML = sceneRenderers[stepIndex]();

  if (stepIndex === 2) {
    elements.interaction.querySelectorAll('input[name="modelType"]').forEach((input) => {
      input.addEventListener("change", () => {
        selectedModel = input.value;
        modelLocked = false;
        record("mode", { model: selectedModel });
        renderInteraction();
        updateProgress();
      });
    });
    const addUnit = document.querySelector("#addUnit");
    if (addUnit) addUnit.addEventListener("click", () => {
      if (!selectedModel || unitCount >= 7) return;
      unitCount += 1;
      record("place", { count: unitCount });
      if (unitCount === 7) record("count", { units: unitCount });
      renderInteraction();
      updateProgress();
    });
    const resetUnits = document.querySelector("#resetUnits");
    if (resetUnits) resetUnits.addEventListener("click", () => {
      unitCount = 0;
      modelLocked = false;
      renderInteraction();
      updateProgress();
    });
  }

  if (stepIndex === 0) {
    ["totalAmount", "unitSize", "unknownValue"].forEach((id) => {
      document.querySelector(`#${id}`).addEventListener("change", () => record("highlight", { field: id }));
    });
  }
  if (stepIndex === 1) {
    ["structureTotal", "structureUnit", "structureAsked"].forEach((id) => {
      document.querySelector(`#${id}`).addEventListener("change", () => record("input", { field: id }));
    });
  }
  if (stepIndex === 3) {
    ["convertMixed", "divideFractions", "packageAnswer"].forEach((id) => {
      document.querySelector(`#${id}`).addEventListener("change", () => record("answer", { field: id }));
    });
  }
}

function progressCount() {
  if (stepIndex === 0) {
    return ["totalAmount", "unitSize", "unknownValue"].filter((id) => {
      const field = document.querySelector(`#${id}`);
      return field && field.value !== "";
    }).length;
  }
  if (stepIndex === 1) {
    return ["structureTotal", "structureUnit", "structureAsked"].filter((id) => {
      const field = document.querySelector(`#${id}`);
      return field && field.value !== "";
    }).length;
  }
  if (stepIndex === 2) return Number(Boolean(selectedModel)) + Number(unitCount === 7);
  if (stepIndex === 3) {
    return ["convertMixed", "divideFractions", "packageAnswer"].filter((id) => {
      const field = document.querySelector(`#${id}`);
      return field && field.value !== "";
    }).length;
  }
  return ["explainDivision", "explainResult"].filter((id) => {
    const field = document.querySelector(`#${id}`);
    return field && field.value.trim().length >= 5;
  }).length;
}

function updateProgress() {
  const progress = progressCount();
  const total = stepIndex === 2 ? 2 : stepIndex === 4 ? 2 : 3;
  elements.selectionCount.innerHTML = `${progress} <small>/ ${total}</small>`;
  elements.selectionFill.style.width = `${Math.min(100, (progress / total) * 100)}%`;
  elements.selectionHint.textContent = stepIndex === 2
    ? "Pilih model dan hitung semua unit berukuran 1/2 kg."
    : stepIndex === 4
      ? "Jelaskan makna pembagian dan arti hasil dalam cerita."
      : `Lengkapi ${total} informasi sebelum melanjutkan.`;
}

function render() {
  const step = currentStep();
  elements.image.src = step.image;
  elements.image.alt = `${step.id}: ${step.label}`;
  elements.stepLabel.textContent = `${step.id} · ${step.label.toUpperCase()}`;
  elements.progressLabel.textContent = `${stepIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${((stepIndex + 1) / STEPS.length) * 100}%`;
  elements.gardenTip.textContent = completed.has(step.id) ? "Tahap selesai" : step.instruction;
  elements.sceneCaption.textContent = `${step.id} · ${step.label}`;
  elements.sceneIcon.textContent = ["🔎", "⚖️", "📐", "🧮", "💬"][stepIndex];
  elements.kicker.textContent = `MISI 4 · ${step.label.toUpperCase()}`;
  elements.title.textContent = step.title;
  elements.instruction.textContent = step.instruction;
  elements.actionLabel.textContent = stepIndex === 4 && completed.has(step.id) ? "Lanjut ke refleksi Episode 2" : step.action;
  elements.actionButton.dataset.mode = completed.has(step.id) ? "continue" : "check";
  elements.tinyNote.textContent = completed.has(step.id)
    ? "Tahap ini selesai. Kamu dapat melanjutkan atau mengunjungi tahap sebelumnya."
    : "Kamu bisa mengubah pilihan sebelum memeriksa jawaban.";
  elements.footerStep.textContent = `Misi 4 · ${step.label}`;
  elements.selectionBox.hidden = stepIndex === 4;
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.hidden = !feedbackMessage;
  elements.feedback.classList.toggle("success", feedbackSuccess);
  renderInteraction();
  updateProgress();
}

function finishStep(message) {
  completed.add(currentStep().id);
  record("complete");
  if (currentStep().id === "S18") modelLocked = true;
  setFeedback(message, true);
  elements.gardenTip.textContent = "Tahap selesai";
  elements.actionLabel.textContent = stepIndex === STEPS.length - 1 ? "Lanjut ke refleksi Episode 2" : "Lanjutkan misi";
  elements.actionButton.dataset.mode = "continue";
  elements.tinyNote.textContent = "Tahap ini selesai. Kamu dapat melanjutkan atau mengunjungi tahap sebelumnya.";
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.hidden = false;
  elements.feedback.classList.add("success");
  updateProgress();
}

function checkS16() {
  const correct = document.querySelector("#totalAmount").value === "total" &&
    document.querySelector("#unitSize").value === "unit" &&
    document.querySelector("#unknownValue").value === "unknown";
  if (correct) finishStep("Tepat! Kamu menemukan jumlah total, ukuran unit tiap paket, dan banyak paket yang dicari.");
  else setFeedback("Baca kembali cerita: 3 1/2 kg adalah jumlah total, 1/2 kg isi setiap paket, dan banyak paket belum diketahui.");
}

function checkS17() {
  attempts.S17 = (attempts.S17 || 0) + 1;
  record("attempt", { attempt: attempts.S17 });
  const correct = document.querySelector("#structureTotal").value === "3.5" &&
    document.querySelector("#structureUnit").value === "0.5" &&
    document.querySelector("#structureAsked").value === "7";
  if (correct) finishStep("Struktur masalah tepat: total 3 1/2 kg dibagi unit 1/2 kg, untuk mencari banyak paket.");
  else {
    record("hint");
    setFeedback("Petunjuk: yang diketahui sebagai total adalah 3 1/2 kg. Satu paket memakai 1/2 kg, dan pertanyaannya meminta jumlah paket.");
  }
}

function checkS18() {
  attempts.S18 = (attempts.S18 || 0) + 1;
  if (selectedModel && unitCount === 7) {
    finishStep(`Model ${selectedModel === "area" ? "area" : selectedModel === "numberline" ? "garis bilangan" : "kelompok"} menunjukkan tujuh unit 1/2 kg di dalam 3 1/2 kg.`);
  } else {
    record("hint");
    setFeedback("Model harus menunjukkan berapa banyak unit 1/2 kg yang termuat. Pilih representasi, lalu hitung tujuh unit satu per satu.");
  }
}

function checkS19() {
  attempts.S19 = (attempts.S19 || 0) + 1;
  record("attempt", { attempt: attempts.S19 });
  const correct = document.querySelector("#convertMixed").value === "7/2" &&
    document.querySelector("#divideFractions").value === "7" &&
    document.querySelector("#packageAnswer").value === "7";
  if (correct) finishStep("Benar! 3 1/2 = 7/2 dan 7/2 ÷ 1/2 = 7, jadi dapat dibuat tujuh paket.");
  else {
    document.querySelector("#calculationHint").hidden = false;
    record("hint");
    setFeedback("Periksa konversi pecahan campuran, lalu hitung berapa unit 1/2 yang termuat. Petunjuk langkah hitung ditampilkan.");
  }
}

function checkS20() {
  attempts.S20 = (attempts.S20 || 0) + 1;
  record("submit", { attempt: attempts.S20 });
  const divisionReason = document.querySelector("#explainDivision").value.trim();
  const resultMeaning = document.querySelector("#explainResult").value.trim();
  const explainsMeasurement = divisionReason.length >= 20 &&
    /bagi|pembagi|banyak|berapa|unit|ukuran|setengah|paket/i.test(divisionReason) &&
    /3\s*1\/2|3½|3,5|3.5|tiga setengah/i.test(divisionReason) &&
    /1\/2|½|0,5|0.5/i.test(divisionReason);
  const explainsContext = resultMeaning.length >= 15 &&
    /7|tujuh/i.test(resultMeaning) &&
    /paket/i.test(resultMeaning) &&
    /1\/2|½|setengah/i.test(resultMeaning);
  if (explainsMeasurement && explainsContext) {
    finishStep("Penjelasanmu menghubungkan struktur pembagian dan arti 7 paket dalam konteks ekspedisi. Misi selesai!");
  } else {
    document.querySelector("#explanationHint").hidden = false;
    setFeedback("Tambahkan alasan bahwa kamu mencari banyak unit 1/2 kg dalam 3 1/2 kg, lalu jelaskan bahwa hasil 7 berarti tujuh paket. Kamu boleh merevisi tanpa penalti.");
  }
}

function checkStep() {
  if (completed.has(currentStep().id)) {
    if (stepIndex === STEPS.length - 1) window.location.href = "../reflection2/index.html";
    else {
      stepIndex += 1;
      feedbackMessage = "";
      render();
    }
    return;
  }
  if (stepIndex === 0) checkS16();
  else if (stepIndex === 1) checkS17();
  else if (stepIndex === 2) checkS18();
  else if (stepIndex === 3) checkS19();
  else checkS20();
  updateProgress();
}

function startMission() {
  stepIndex = 0;
  completed = new Set();
  attempts = {};
  events = [];
  selectedModel = "";
  unitCount = 0;
  modelLocked = false;
  feedbackMessage = "";
  feedbackSuccess = false;
  render();
}

function showMap() {
  window.location.href = "../E2_M1/index.html";
}

elements.actionButton.addEventListener("click", checkStep);
document.querySelector("#restart-mission").addEventListener("click", startMission);
document.querySelector("#back-to-map").addEventListener("click", showMap);
for (const id of ["totalAmount", "unitSize", "unknownValue", "structureTotal", "structureUnit", "structureAsked", "convertMixed", "divideFractions", "packageAnswer"]) {
  document.addEventListener("change", (event) => {
    if (event.target.id === id) updateProgress();
  });
}

render();
