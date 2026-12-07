"use strict";

const STEPS = [
  {
    id: "S11",
    label: "Observing Measurement Patterns",
    title: "Mengamati pola pengukuran",
    instruction: "Bandingkan banyaknya unit yang termuat saat ukuran unit berubah.",
    image: "BG_E02_M03_S11.png",
    overlay: "Pola Pengukuran",
    icon: "🔎"
  },
  {
    id: "S12",
    label: "Rescaling the Units",
    title: "Menyamakan ukuran unit",
    instruction: "Ubah kuantitas ke unit bersama sebelum menghitung banyaknya unit yang termuat.",
    image: "BG_E02_M03_S12.png",
    overlay: "Penyamaan Unit",
    icon: "⚖️"
  },
  {
    id: "S13",
    label: "Building the Reciprocal Hypothesis",
    title: "Membangun hipotesis kebalikan",
    instruction: "Gunakan makna pengukuran untuk menjelaskan dugaan aturan pembagian pecahan.",
    image: "BG_E02_M03_S13.png",
    overlay: "Hipotesis Kebalikan",
    icon: "💡"
  },
  {
    id: "S14",
    label: "Testing and Explaining the Rule",
    title: "Menguji dan menjelaskan aturan",
    instruction: "Uji aturan pada contoh baru dan jelaskan hasilnya menggunakan unit bersama.",
    image: "BG_E02_M03_S14.png",
    overlay: "Pengujian Aturan",
    icon: "🧮"
  },
  {
    id: "S15",
    label: "Mission 3 Reflection",
    title: "Refleksi Misi 3",
    instruction: "Refleksikan aturan yang ditemukan, strategi yang membantu, dan bagian yang masih ingin dipahami.",
    image: "BG_E02_M03_S15.png",
    overlay: "Refleksi Misi",
    icon: "✍️"
  }
];

const EVENT_NAMES = {
  S11: { attempt: "ObservePattern", complete: "LogObservation(S11)" },
  S12: { attempt: "CheckUnitEquiv", rescale: "OnRescaleUnit", complete: "LogScaffold(S12)" },
  S13: { attempt: "OnSetOperation", hint: "ShowHint(S13)", complete: "SaveHypothesis(S13)" },
  S14: { attempt: "OnSubmitCalculation", reason: "CheckReason", complete: "LogExplanation(S14)" },
  S15: { attempt: "OnTextSubmit", complete: "SaveReflection(S15)" }
};

const elements = {
  image: document.querySelector("#scene-image"),
  overlay: document.querySelector("#scene-overlay"),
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
let feedbackMessage = "";
let feedbackSuccess = false;
let scaffoldVisible = false;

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

function selectField(id, label, options) {
  return `<label class="answer-label" for="${id}">${label}<select class="answer-select" id="${id}">${options}</select></label>`;
}

function strip(parts, filled) {
  return `<div class="strip" role="img" aria-label="${filled} dari ${parts} unit terisi">${Array.from({ length: parts }, (_, index) => `<span class="${index < filled ? "filled" : ""}"></span>`).join("")}</div>`;
}

function renderS11() {
  return `
    <p class="interaction-prompt">Perhatikan model. Apa yang berubah ketika unit pengukuran mengecil?</p>
    <div class="model-pair">
      <div class="model-card"><strong>3/4 ÷ 1/4 = 3</strong>${strip(4, 3)}3 unit 1/4</div>
      <div class="model-card"><strong>3/4 ÷ 1/8 = 6</strong>${strip(8, 6)}6 unit 1/8</div>
    </div>
    <div class="answer-stack">
      ${selectField("s11pattern", "Pilih pola yang kamu amati", '<option value="">Pilih kesimpulan…</option><option value="same">Unit lebih kecil tidak mengubah banyak unit.</option><option value="more">Unit lebih kecil membuat lebih banyak unit muat.</option><option value="less">Unit lebih kecil membuat lebih sedikit unit muat.</option>')}
    </div>`;
}

function renderS12() {
  const scaffold = `
    <div class="unit-steps">
      <div class="unit-step"><strong>1 · Unit bersama:</strong> gunakan 1/4 sebagai satuan.</div>
      <div class="unit-step"><strong>2 · Samakan kuantitas:</strong> 1/2 = 2/4, maka 3/2 = 6/4.</div>
      <div class="unit-step"><strong>3 · Hitung unit:</strong> ada 6 unit 1/4 di dalam 3/2.</div>
    </div>`;
  return `
    <p class="interaction-prompt">Samakan unit terlebih dahulu, lalu hitung banyaknya unit 1/4.</p>
    ${scaffoldVisible ? scaffold : ""}
    <div class="formula">3/2 = <select class="answer-select" id="s12equiv" aria-label="Pilih pecahan setara"><option value="">?</option><option value="3/4">3/4</option><option value="6/4">6/4</option><option value="6/2">6/2</option></select></div>
    ${selectField("s12count", "Banyak unit 1/4 yang termuat", '<option value="">Pilih…</option><option>3</option><option>4</option><option>6</option>')}
    <button class="choice-button" id="scaffoldBtn" type="button">${scaffoldVisible ? "Sembunyikan langkah bantuan" : "Tampilkan langkah bantuan"}</button>`;
}

function renderS13() {
  return `
    <p class="formula">a/b ÷ c/d = a/b × ?</p>
    <div class="answer-stack">
      ${selectField("s13factor", "Operasi pengganti pembagian", '<option value="">Pilih faktor…</option><option value="c/d">c/d</option><option value="d/c">d/c</option><option value="b/a">b/a</option>')}
      ${selectField("s13reason", "Alasan yang menghubungkan dugaan dengan model", '<option value="">Pilih alasan…</option><option value="memorize">Karena aturan ini hanya perlu dihafal.</option><option value="unit">Penyamaan unit menjelaskan mengapa ukuran pembagi dibalik menjadi faktor pengali.</option>')}
    </div>
    <p class="interaction-prompt">Syarat: b, c, dan d tidak nol. Tunjukkan alasan dari unit pengukuran, bukan dari hafalan.</p>`;
}

function renderS14() {
  return `
    <p class="interaction-prompt">Uji hipotesis pada contoh baru. Hasil benar perlu didukung alasan dari model.</p>
    <div class="answer-stack">
      ${selectField("s14first", "3/4 ÷ 2/5", '<option value="">Pilih hasil…</option><option>6/20</option><option>15/8</option><option>8/15</option>')}
      ${selectField("s14second", "7/6 ÷ 1/3", '<option value="">Pilih hasil…</option><option>7/18</option><option>7/2</option><option>7/6</option>')}
      ${selectField("s14reason", "Mengapa hasilnya masuk akal?", '<option value="">Pilih alasan…</option><option value="guess">Karena hasil pembagian selalu lebih kecil.</option><option value="unit">Unit bersama menunjukkan berapa banyak ukuran pembagi yang termuat.</option>')}
    </div>
    <div class="selection-scaffold" id="s14scaffold" hidden>
      <strong>Petunjuk model</strong>
      <p>3/4 = 15/20 dan 2/5 = 8/20. Jadi, 15/8 unit 2/5 termuat di dalam 3/4.</p>
    </div>`;
}

function renderS15() {
  return `
    <p class="interaction-prompt">Ceritakan aturan yang kamu temukan dan strategi yang membantumu memahaminya.</p>
    <div class="answer-stack reflection-fields">
      <label class="answer-label" for="reflectionConcept">Apa aturan pembagian pecahan dan mengapa aturan itu masuk akal?
        <textarea class="answer-textarea" id="reflectionConcept" maxlength="500" placeholder="Jelaskan dengan kata-katamu sendiri."></textarea>
      </label>
      <label class="answer-label" for="reflectionStrategy">Contoh, model, atau strategi apa yang membantumu?
        <textarea class="answer-textarea" id="reflectionStrategy" maxlength="500" placeholder="Ceritakan bagian yang membantu atau yang masih membingungkan."></textarea>
      </label>
    </div>
    <div class="selection-scaffold" id="s15scaffold" hidden>
      <strong>Contoh kalimat bantu</strong>
      <p>“Pembagian pecahan mencari berapa unit pembagi yang termuat. Menyamakan unit membantu saya memahami mengapa ...”</p>
      <p>“Model yang paling membantu saya adalah ... karena ...”</p>
    </div>`;
}

function renderInteraction() {
  const renderers = [renderS11, renderS12, renderS13, renderS14, renderS15];
  elements.interaction.innerHTML = renderers[stepIndex]();

  const scaffoldButton = document.querySelector("#scaffoldBtn");
  if (scaffoldButton) scaffoldButton.addEventListener("click", () => {
    scaffoldVisible = !scaffoldVisible;
    renderInteraction();
  });
  if (stepIndex === 3) {
    ["s14first", "s14second", "s14reason"].forEach((id) => {
      document.querySelector(`#${id}`).addEventListener("change", () => {
        record("reason", { field: id });
      });
    });
  }
  if (stepIndex === 4) {
    ["reflectionConcept", "reflectionStrategy"].forEach((id) => {
      document.querySelector(`#${id}`).addEventListener("input", updateProgress);
    });
  }
  elements.interaction.querySelectorAll("select").forEach((field) => {
    field.addEventListener("change", updateProgress);
  });
}

function progressCount() {
  if (stepIndex === 4) {
    return ["reflectionConcept", "reflectionStrategy"].filter((id) => {
      const field = document.querySelector(`#${id}`);
      return field && field.value.trim().length >= 5;
    }).length;
  }
  return Array.from(elements.interaction.querySelectorAll("select")).filter((field) => field.value).length;
}

function updateProgress() {
  const total = stepIndex === 0 ? 1 : stepIndex === 1 ? 2 : stepIndex === 2 ? 2 : stepIndex === 3 ? 3 : 2;
  const count = progressCount();
  elements.selectionCount.innerHTML = `${count} <small>/ ${total}</small>`;
  elements.selectionFill.style.width = `${Math.min(100, (count / total) * 100)}%`;
  elements.selectionHint.textContent = currentStep().id === "S15"
    ? "Jelaskan pemahaman konsep dan strategi yang membantumu."
    : completed.has(currentStep().id)
      ? "Tahap ini sudah selesai."
      : "Kamu boleh mencoba lagi tanpa penalti.";
}

function render() {
  const step = currentStep();
  elements.image.src = `assets/backgrounds/${step.image}`;
  elements.image.alt = `Observatorium: ${step.label}`;
  elements.overlay.src = `assets/overlays/OV_E02_M03_${step.id}_${step.id === "S11" ? "A" : "A"}.png`;
  elements.stepLabel.textContent = `${step.id} · ${step.label.toUpperCase()}`;
  elements.progressLabel.textContent = `${stepIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${((stepIndex + 1) / STEPS.length) * 100}%`;
  elements.stepLabel.textContent = `${step.id} · ${step.label.toUpperCase()}`;
  elements.progressLabel.textContent = `${stepIndex + 1} dari ${STEPS.length}`;
  elements.progressFill.style.width = `${((stepIndex + 1) / STEPS.length) * 100}%`;
  elements.gardenTip.textContent = step.overlay;
  elements.sceneCaption.textContent = `${step.id} · ${step.label}`;
  elements.sceneIcon.textContent = step.icon;
  elements.kicker.textContent = `MISI 3 · ${step.label.toUpperCase()}`;
  elements.title.textContent = step.title;
  elements.instruction.textContent = step.instruction;
  elements.actionLabel.textContent = completed.has(step.id)
    ? stepIndex === STEPS.length - 1 ? "Kembali ke peta episode" : "Lanjutkan misi"
    : stepIndex === 4 ? "Selesaikan refleksi" : "Periksa jawaban";
  elements.actionButton.dataset.mode = completed.has(step.id) ? "continue" : "check";
  elements.tinyNote.textContent = completed.has(step.id)
    ? "Tahap ini selesai. Kamu dapat meninjau tahap sebelumnya atau melanjutkan."
    : "Coba lagi tanpa penalti; petunjuk tersedia di panel aktivitas.";
  elements.footerStep.textContent = `Misi 3 · ${step.label}`;
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.hidden = !feedbackMessage;
  elements.feedback.classList.toggle("success", feedbackSuccess);
  elements.selectionBox.hidden = stepIndex === 4;
  renderInteraction();
  updateProgress();
}

function completeStep(message) {
  if (completed.has(currentStep().id)) return;
  completed.add(currentStep().id);
  const event = EVENT_NAMES[currentStep().id].complete;
  events.push({ scene: currentStep().id, event });
  if (currentStep().id === "S15") events.push({ scene: "S15", event: "SetGate_M3_Complete" });
  setFeedback(message, true);
  elements.gardenTip.textContent = "Tahap selesai";
  elements.actionLabel.textContent = stepIndex === STEPS.length - 1 ? "Kembali ke peta episode" : "Lanjutkan misi";
  elements.actionButton.dataset.mode = "continue";
  elements.tinyNote.textContent = "Tahap ini selesai. Kamu dapat meninjau tahap sebelumnya atau melanjutkan.";
  elements.feedback.textContent = feedbackMessage;
  elements.feedback.hidden = false;
  elements.feedback.classList.add("success");
  updateProgress();
}

function checkS11() {
  attempts.S11 = (attempts.S11 || 0) + 1;
  record("attempt", { attempt: attempts.S11 });
  if (document.querySelector("#s11pattern").value === "more") {
    completeStep("Benar. Untuk kuantitas yang sama, unit yang lebih kecil membuat lebih banyak unit termuat.");
  } else setFeedback("Amati kembali strip: 3 unit 1/4 dan 6 unit 1/8 sama-sama membentuk 3/4. Saat unit mengecil, unit yang termuat bertambah.");
}

function checkS12() {
  attempts.S12 = (attempts.S12 || 0) + 1;
  record("rescale", { step: "common-unit" });
  record("attempt", { attempt: attempts.S12 });
  if (document.querySelector("#s12equiv").value === "6/4" && document.querySelector("#s12count").value === "6") {
    completeStep("Tepat. 3/2 = 6/4, jadi ada enam unit 1/4 di dalam 3/2.");
  } else setFeedback("Gunakan unit bersama 1/4. Karena 1/2 = 2/4, maka 3/2 = 6/4.");
}

function checkS13() {
  attempts.S13 = (attempts.S13 || 0) + 1;
  record("attempt", { attempt: attempts.S13 });
  const correct = document.querySelector("#s13factor").value === "d/c" &&
    document.querySelector("#s13reason").value === "unit";
  if (correct) completeStep("Hipotesismu menghubungkan pembagi sebagai ukuran unit dengan perkalian oleh kebalikannya.");
  else {
    record("hint");
    setFeedback("c/d adalah ukuran unit. Pikirkan bagaimana penyamaan unit mengubah ukuran itu sebelum menghitung banyaknya unit.");
  }
}

function checkS14() {
  attempts.S14 = (attempts.S14 || 0) + 1;
  record("attempt", { attempt: attempts.S14 });
  const correct = document.querySelector("#s14first").value === "15/8" &&
    document.querySelector("#s14second").value === "7/2" &&
    document.querySelector("#s14reason").value === "unit";
  if (correct) completeStep("Perhitungan dan alasan tepat: hasilnya cocok dengan makna banyak unit yang termuat.");
  else {
    document.querySelector("#s14scaffold").hidden = false;
    record("hint");
    setFeedback("Periksa kembali perkalian dengan kebalikan dan jelaskan hasil menggunakan unit bersama. Petunjuk model ditampilkan.");
  }
}

function checkS15() {
  attempts.S15 = (attempts.S15 || 0) + 1;
  record("attempt", { attempt: attempts.S15 });
  const concept = document.querySelector("#reflectionConcept").value.trim();
  const strategy = document.querySelector("#reflectionStrategy").value.trim();
  const conceptSpecific = concept.length >= 18 && /bagi|pembagi|unit|ukuran|kebalikan|pecahan/i.test(concept);
  const strategySpecific = strategy.length >= 12 && /model|strip|unit|penyamaan|contoh|gambar|strategi/i.test(strategy);
  if (conceptSpecific && strategySpecific) {
    completeStep("Refleksi tersimpan di sesi ini. Misi 3 selesai!");
  } else {
    document.querySelector("#s15scaffold").hidden = false;
    setFeedback("Tambahkan aturan yang kamu pahami dan strategi/model yang membantumu. Kamu boleh merevisi tanpa penalti.");
  }
}

function checkStep() {
  if (completed.has(currentStep().id)) {
    if (stepIndex === STEPS.length - 1) window.location.href = "../E2_M1/index.html";
    else {
      stepIndex += 1;
      feedbackMessage = "";
      feedbackSuccess = false;
      scaffoldVisible = false;
      render();
    }
    return;
  }
  if (stepIndex === 0) checkS11();
  else if (stepIndex === 1) checkS12();
  else if (stepIndex === 2) checkS13();
  else if (stepIndex === 3) checkS14();
  else checkS15();
  updateProgress();
}

function startMission() {
  stepIndex = 0;
  completed = new Set();
  attempts = {};
  events = [];
  feedbackMessage = "";
  feedbackSuccess = false;
  scaffoldVisible = false;
  render();
}

document.querySelector("#action-button").addEventListener("click", checkStep);
document.querySelector("#restart-mission").addEventListener("click", startMission);
document.querySelector("#back-to-map").addEventListener("click", () => {
  window.location.href = "../E2_M1/index.html";
});

render();
