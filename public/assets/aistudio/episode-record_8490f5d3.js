(() => {
  "use strict";

  const PROFILE_KEY = "fractionAdventure.participant.v1";
  const RESULTS_KEY = "fractionAdventure.results.v1";

  function showError(message, error) {
    console.error(message, error);
    let status = document.querySelector("#episode-record-status");
    if (!status) {
      status = document.createElement("p");
      status.id = "episode-record-status";
      status.setAttribute("role", "status");
      Object.assign(status.style, {
        position: "fixed", zIndex: "100", right: "16px", bottom: "16px",
        maxWidth: "min(420px, calc(100% - 32px))", margin: "0", padding: "12px 16px",
        borderRadius: "12px", color: "#fff", background: "#9c342d"
      });
      document.body.append(status);
    }
    status.textContent = message;
    status.hidden = false;
  }

  function readJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      showError("Data lokal tidak dapat dibaca. Coba muat ulang halaman.", error);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      showError("Data tidak dapat disimpan di browser ini.", error);
      return false;
    }
  }

  function installStartDialog() {
    const startButton = document.querySelector("#open-episodes-button");
    if (!startButton) return;

    const dialog = document.createElement("dialog");
    dialog.className = "participant-dialog";
    dialog.setAttribute("aria-labelledby", "participant-dialog-title");
    dialog.innerHTML = `
      <form class="participant-form">
        <p class="eyebrow">CATAT HASIL BELAJARMU</p>
        <h2 id="participant-dialog-title">Sebelum mulai petualangan</h2>
        <p>Masukan nama dan kelas sebagai opsional. Percobaan salah dan hasil misi tersimpan.</p>
        <label for="participant-name">Nama peserta</label>
        <input id="participant-name" name="name" autocomplete="name" required maxlength="80">
        <label for="participant-class">Kelas (opsional)</label>
        <input id="participant-class" name="className" autocomplete="organization-title" maxlength="80">
        <p class="record-error" role="status" hidden></p>
        <button class="record-primary" type="submit">Simpan dan mulai</button>
      </form>`;
    document.body.append(dialog);

    const form = dialog.querySelector("form");
    const nameInput = dialog.querySelector("#participant-name");
    const classInput = dialog.querySelector("#participant-class");
    const error = dialog.querySelector(".record-error");
    let continueStart = false;

    document.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target.closest("#open-episodes-button") : null;
      if (target !== startButton) return;
      if (continueStart) {
        continueStart = false;
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      const profile = readJSON(PROFILE_KEY, {});
      nameInput.value = profile.name || "";
      classInput.value = profile.className || "";
      error.hidden = true;
      dialog.showModal();
      nameInput.focus();
    }, true);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = nameInput.value.trim();
      if (!name) {
        error.textContent = "Masukkan nama peserta untuk melanjutkan.";
        error.hidden = false;
        nameInput.focus();
        return;
      }
      if (!writeJSON(PROFILE_KEY, {
        name, className: classInput.value.trim(), updatedAt: new Date().toISOString()
      })) {
        error.textContent = "Data peserta tidak berhasil disimpan. Periksa izin penyimpanan browser.";
        error.hidden = false;
        return;
      }
      dialog.close();
      continueStart = true;
      startButton.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    });
  }

  function findPageMission() {
    const parts = window.location.pathname.split("/").filter(Boolean);
    for (const part of parts) {
      let match = part.match(/^E0?([1-6])_M(\d+)/i);
      if (match) return { episode: Number(match[1]), mission: `M${Number(match[2])}` };
      match = part.match(/^E0?([1-6])$/i);
      if (match) return { episode: Number(match[1]), mission: "M1" };
      match = part.match(/^reflection([1-6])?$/i);
      if (match) return { episode: Number(match[1] || 1), mission: "Reflection" };
    }
    return null;
  }

  function recordKey(record) {
    return `${record.name}-${record.className}-${record.episode}-${record.mission}`;
  }

  function saveRecord(record) {
    const saved = readJSON(RESULTS_KEY, []);
    const records = Array.isArray(saved) ? saved : [];
    const profile = readJSON(PROFILE_KEY, {});
    const hasAttempts = Array.isArray(record.wrongAnswers);
    const normalized = {
      ...record,
      name: record.name || profile.name || "Pengguna",
      className: record.className || profile.className || "",
      wrongAnswers: hasAttempts ? record.wrongAnswers : []
    };
    const key = recordKey(normalized);
    const index = records.findIndex((item) => recordKey(item) === key);
    if (index < 0) records.push(normalized);
    else {
      if (!hasAttempts) normalized.wrongAnswers = records[index].wrongAnswers || [];
      records[index] = { ...records[index], ...normalized };
    }
    return writeJSON(RESULTS_KEY, records);
  }

  function captureAnswer() {
    const selected = [...document.querySelectorAll(
      "button.is-picked, button.sel, button.selected, [aria-pressed='true'], .cell-selected, .is-wrong"
    )].map((element) =>
      (element.getAttribute("aria-label") || element.innerText || element.textContent || "").trim()
    ).filter(Boolean);
    const fields = [...document.querySelectorAll("input:not([type='hidden']), textarea, select")]
      .filter((element) => !element.disabled && (element.offsetParent || element.type === "range"))
      .map((element) => {
        const label = element.getAttribute("aria-label")
          || document.querySelector(`label[for="${element.id}"]`)?.textContent.trim()
          || element.getAttribute("placeholder") || element.id || "Jawaban";
        const value = element.type === "checkbox" || element.type === "radio"
          ? element.checked ? (element.value || "dipilih") : ""
          : element.value.trim();
        return value ? { label, value } : null;
      }).filter(Boolean);
    return { selected, fields };
  }

  function isWrong(feedback) {
    const classes = feedback.className;
    if (/\b(ok|success|correct|pass|hint|info)\b/i.test(classes)) return null;
    const text = feedback.textContent.trim();
    const failed = /\b(bad|error|wrong|incorrect)\b/i.test(classes)
      || Boolean(document.querySelector(".is-wrong, .incorrect"))
      || /belum tepat|hampir|belum cocok|jawaban.{0,12}salah|salah!|keliru|coba lagi|tidak tepat|not correct|incorrect|wrong/i.test(text);
    return failed ? "salah" : text ? "belum lengkap" : null;
  }

  function installAttemptRecorder(page) {
    document.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target.closest("button, [role='button']") : null;
      if (!target) return;
      const isCheck = target.matches("#action-button, #btn-check");
      if (!isCheck && !target.closest("#stage, #scene-interactions, #answer-options, #garden-board, #reflection-form")) return;

      const answer = captureAnswer();
      if (!isCheck) answer.clicked = (target.getAttribute("aria-label") || target.innerText || target.textContent || "").trim();
      const step = document.querySelector("#scene-id, #step-label, #scene-label, #scene-tag")
        ?.textContent.trim() || document.querySelector("#step-title, #step-kicker, #title, #mission-title")
          ?.textContent.trim() || "Adegan";
      const prompt = document.querySelector("#step-instruction, #instruction, #mission-description, .mission-description")
        ?.textContent.trim() || "";
      const beforeElement = document.querySelector("#feedback");
      const before = beforeElement
        ? { hidden: beforeElement.hidden, text: beforeElement.textContent.trim(), className: beforeElement.className }
        : null;

      window.setTimeout(() => {
        const feedback = document.querySelector("#feedback");
        if (!feedback || feedback.hidden) return;
        const changed = !before || before.hidden !== feedback.hidden
          || before.text !== feedback.textContent.trim() || before.className !== feedback.className;
        if (!changed && !isCheck) return;
        const outcome = isWrong(feedback);
        if (!outcome) return;

        const profile = readJSON(PROFILE_KEY, {});
        const records = readJSON(RESULTS_KEY, []);
        const key = recordKey({
          name: profile.name || "Pengguna", className: profile.className || "",
          episode: page.episode, mission: page.mission
        });
        const previous = (Array.isArray(records) ? records : []).find((item) => recordKey(item) === key) || {};
        saveRecord({
          ...previous, ...page, title: document.title,
          status: previous.status || "in_progress",
          startedAt: previous.startedAt || new Date().toISOString(),
          wrongAnswers: [...(previous.wrongAnswers || []), {
            answeredAt: new Date().toISOString(),
            step,
            prompt,
            outcome,
            feedback: feedback.textContent.trim(),
            answer
          }]
        });
      }, 0);
    }, true);
  }

  function findCompletion(page) {
    const mainMissionDone = document.querySelector("#mission-title")?.textContent.trim() === "Penjaga taman pecahan!";
    const episodeOneMissionDone = page.episode === 1
      && document.querySelector("#progress-label")?.textContent.trim() === "Selesai";
    const episodeTwoMissionDone = page.episode === 2 && page.mission === "M1"
      && document.querySelector("#progress-label")?.textContent.includes("5 dari 5")
      && document.querySelector("#feedback")?.textContent.includes("Refleksimu tersimpan");
    const episodeTwoReflectionDone = page.episode === 2 && page.mission !== "M1"
      && document.querySelector("#progress-label")?.textContent.includes("5 dari 5")
      && /refleksi tersimpan|misi selesai/i.test(document.querySelector("#feedback")?.textContent || "");
    const reflectionStatus = document.querySelector("#reflection-status")?.textContent.trim() || "";
    const reflectionDone = page.mission === "Reflection" && /refleksi episode [1-6] selesai/i.test(reflectionStatus);
    const resultPanel = document.querySelector(".final, .rv");
    const heading = [...document.querySelectorAll("h1, h2, #title")]
      .find((element) => /(misi|episode).*(selesai|tuntas|complete)|complete/i.test(element.textContent));

    if (!mainMissionDone && !episodeOneMissionDone && !episodeTwoMissionDone
      && !episodeTwoReflectionDone && !reflectionDone && !resultPanel && !heading) return null;

    const scoreMatch = document.querySelector("#score")?.textContent.trim().match(/\d+(?:[.,]\d+)?/);
    const competencies = [...document.querySelectorAll("#gate li.pass, #gate li.on")]
      .map((item) => item.textContent.trim()).filter(Boolean);
    return {
      title: document.title,
      completedAt: new Date().toISOString(),
      score: scoreMatch ? Number(scoreMatch[0].replace(",", ".")) : null,
      competencies,
      summary: (resultPanel?.innerText || heading?.textContent || reflectionStatus || "Misi selesai").trim().slice(0, 3000),
      page: window.location.pathname
    };
  }

  function installCompletionRecorder() {
    const page = findPageMission();
    if (!page) return;
    let wasComplete = false;
    const check = () => {
      const result = findCompletion(page);
      if (!result) {
        wasComplete = false;
        return;
      }
      if (wasComplete) return;
      wasComplete = true;
      const profile = readJSON(PROFILE_KEY, {});
      const records = readJSON(RESULTS_KEY, []);
      const key = recordKey({
        name: profile.name || "Pengguna", className: profile.className || "",
        episode: page.episode, mission: page.mission
      });
      const previous = (Array.isArray(records) ? records : []).find((item) => recordKey(item) === key) || {};
      saveRecord({
        ...previous, ...page, ...result,
        name: profile.name || "Pengguna",
        className: profile.className || "",
        status: "completed",
        startedAt: previous.startedAt || result.completedAt,
        wrongAnswers: previous.wrongAnswers || []
      });
    };

    new MutationObserver(check).observe(document.body, {
      childList: true, subtree: true, characterData: true, attributes: true
    });
    installAttemptRecorder(page);
    check();
  }

  function ascii(value) {
    return String(value ?? "")
      .replace(/[½]/g, "1/2").replace(/[¼]/g, "1/4").replace(/[¾]/g, "3/4")
      .replace(/[⅓]/g, "1/3").replace(/[⅔]/g, "2/3").replace(/[⅛]/g, "1/8")
      .replace(/[→➜]/g, "->").replace(/[–—]/g, "-")
      .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
      .normalize("NFKD").replace(/[^\x20-\x7E]/g, " ")
      .replace(/\s+/g, " ").trim();
  }

  function wrapLine(value, width = 88) {
    const text = ascii(value);
    if (!text) return [""];
    const output = [];
    let line = "";
    for (const word of text.split(" ")) {
      if (word.length > width) {
        if (line) output.push(line);
        line = "";
        for (let index = 0; index < word.length; index += width) output.push(word.slice(index, index + width));
      } else if (!line) line = word;
      else if (`${line} ${word}`.length <= width) line += ` ${word}`;
      else {
        output.push(line);
        line = word;
      }
    }
    if (line) output.push(line);
    return output;
  }

  function reportLines(report) {
    const lines = [
      `FRACTION ADVENTURE - LAPORAN EPISODE ${report.episode}`,
      `Peserta: ${report.participant.name}`,
      `Kelas: ${report.participant.className || "-"}`,
      `Tanggal unduh: ${report.exportedAt}`,
      `Misi selesai: ${report.completedMissionCount}`,
      ""
    ];
    if (!report.results.length) lines.push("Belum ada hasil misi yang tercatat untuk episode ini.");

    for (const result of report.results) {
      const completed = result.status === "completed" || Boolean(result.completedAt);
      lines.push(`${result.mission} - ${result.title || "Fraction Adventure"}`);
      lines.push(`Status: ${completed ? "Selesai" : "Belum selesai"}`);
      if (result.score !== null && result.score !== undefined) lines.push(`Skor: ${result.score}`);
      if (result.completedAt) lines.push(`Selesai pada: ${result.completedAt}`);
      if (result.summary) lines.push(`Ringkasan: ${result.summary}`);
      if (result.competencies?.length) lines.push(`Kompetensi: ${result.competencies.join("; ")}`);
      lines.push(`Jawaban salah/belum lengkap: ${(result.wrongAnswers || []).length}`);
      for (const [index, attempt] of (result.wrongAnswers || []).entries()) {
        lines.push(`  Percobaan ${index + 1} - ${attempt.outcome.toUpperCase()} - ${attempt.answeredAt}`);
        lines.push(`  Adegan: ${attempt.step}`);
        if (attempt.prompt) lines.push(`  Petunjuk soal: ${attempt.prompt}`);
        lines.push(`  Umpan balik: ${attempt.feedback}`);
        if (attempt.answer.clicked) lines.push(`  Jawaban diklik: ${attempt.answer.clicked}`);
        if (attempt.answer.selected?.length) lines.push(`  Pilihan: ${attempt.answer.selected.join("; ")}`);
        for (const field of attempt.answer.fields || []) lines.push(`  ${field.label}: ${field.value}`);
      }
      lines.push("");
    }
    return lines.flatMap((line) => wrapLine(line));
  }

  function createPDF(lines) {
    const pageLines = [];
    for (let index = 0; index < lines.length; index += 50) pageLines.push(lines.slice(index, index + 50));
    if (!pageLines.length) pageLines.push([]);

    const objects = [];
    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    const pageRefs = [];
    pageLines.forEach((linesOnPage, index) => {
      const pageObject = 4 + index * 2;
      const contentObject = pageObject + 1;
      pageRefs.push(`${pageObject} 0 R`);
      const stream = [
        "BT", "/F1 10 Tf", "50 792 Td", "14 TL",
        ...linesOnPage.map((line) => `(${line.replace(/[\\()]/g, "\\$&")}) Tj T*`),
        "ET"
      ].join("\n");
      objects[pageObject] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObject} 0 R >>`;
      objects[contentObject] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    });
    objects[2] = `<< /Type /Pages /Kids [${pageRefs.join(" ")}] /Count ${pageLines.length} >>`;

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (let index = 1; index < objects.length; index += 1) {
      offsets[index] = pdf.length;
      pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
    }
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let index = 1; index < objects.length; index += 1) {
      pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    return new Blob([pdf], { type: "application/pdf" });
  }

  function installDownloadButtons() {
    const maps = [
      { host: document.querySelector("#mission-map-screen .mission-map-artwork"), episode: 1 },
      { host: document.querySelector("#episode-map-artwork"), episode: null },
      { host: document.querySelector("#episode-map .map-artwork"), episode: 2 }
    ];

    for (const map of maps) {
      if (!map.host) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "episode-record-download";
      button.textContent = map.episode ? `Unduh hasil Episode ${map.episode}` : "Unduh hasil episode";
      button.addEventListener("click", () => {
        const episode = map.episode || Number(map.host.closest("#episode-map-screen")?.dataset.episode);
        if (!episode) {
          showError("Episode belum dipilih.", new Error("Missing episode number"));
          return;
        }
        button.textContent = `Unduh hasil Episode ${episode}`;
        const profile = readJSON(PROFILE_KEY, {});
        const name = profile.name || "Pengguna";
        const className = profile.className || "";
        const saved = readJSON(RESULTS_KEY, []);
        const results = (Array.isArray(saved) ? saved : []).filter((item) =>
          item.episode === episode && item.name === name && (item.className || "") === className);
        const report = {
          episode,
          participant: { name, className },
          exportedAt: new Date().toISOString(),
          completedMissionCount: results.filter((item) =>
            (item.status === "completed" || item.completedAt) && item.mission !== "Reflection").length,
          results
        };
        const url = URL.createObjectURL(createPDF(reportLines(report)));
        const link = document.createElement("a");
        const safeName = name.replace(/[<>:"/\\|?*\x00-\x1F]/g, "-").trim() || "pengguna";
        link.href = url;
        link.download = `fraction-adventure-episode-${episode}-${safeName}.pdf`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
      map.host.append(button);
    }
  }

  installStartDialog();
  installCompletionRecorder();
  installDownloadButtons();
})();
