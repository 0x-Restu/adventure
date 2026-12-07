const ASSETS = {
  master: "04_Master_Bersih/BG_E01_M01_Taman_16_Petak_Clean.png",
  overlays: {
    s02: "02_Overlay_Transparan/OV_E01_M01_S02_A_Memilih_Bagian_Kiri.png",
    s02Top: "02_Overlay_Transparan/OV_E01_M01_S02_B_Memilih_Bagian_Atas.png",
    s03: "02_Overlay_Transparan/OV_E01_M01_S03_A_Setengah_dari_Kiri.png",
    s03Top: "02_Overlay_Transparan/OV_E01_M01_S03_B_Setengah_dari_Atas.png",
    s04: "02_Overlay_Transparan/OV_E01_M01_S04_A_Irisan_Ungu_Kiri.png",
    s04Top: "02_Overlay_Transparan/OV_E01_M01_S04_B_Irisan_Emas_Atas.png",
    s05: "02_Overlay_Transparan/OV_E01_M01_S05_B_Refleksi_Jejak_Belajar.png"
  }
};

const SCENES = [
  {
    label: "ADEGAN 02",
    kicker: "MISI 1 · MEMILIH BAGIAN",
    icon: "🧭",
    title: "Berapa bagian taman yang bisa kita pilih?",
    description: "Pilih 8 petak pada taman. Bagian yang benar bisa berada di sisi kiri atau bagian atas, yang sama besar dengan setengah taman.",
    answer: "Pilih 8 petak untuk melanjutkan.",
    total: 8,
    overlay: null,
    allowed: () => true,
    target: (row, col) => col < 2,
    caption: "Setiap petak bernilai 1/16 taman"
  },
  {
    label: "ADEGAN 03",
    kicker: "MISI 2 · SETENGAH DARI SETENGAH",
    icon: "🔎",
    title: "Sekarang, pilih setengah dari bagian itu",
    description: "Dari 8 petak yang sudah dipilih, pilih 4 petak.",
    answer: "Pilih 4 petak untuk melanjutkan.",
    total: 4,
    overlay: null,
    allowed: (row, col) => selectedHalf === "top" ? row < 2 : col < 2,
    target: (row, col) => row < 2 && col < 2,
    caption: "Pilih setengah dari 8 petak terpilih"
  },
  {
    label: "ADEGAN 04",
    kicker: "MISI 3 · MENEMUKAN IRISAN",
    icon: "✨",
    title: "Empat petak dari seluruh taman",
    description: "Lihat petak ungu yang merupakan setengah dari setengah taman. Pecahan apa yang ditunjukkannya?",
    answer: "Pilih satu jawaban di bawah.",
    overlay: ASSETS.overlays.s04,
    caption: "Bagian ungu adalah irisan dari dua pilihan"
  },
  {
    label: "ADEGAN 05",
    kicker: "MISI 4 · REFLEKSI",
    icon: "🌻",
    title: "Apa yang sudah kamu temukan?",
    description: "Perjalanan kita: 1/2 dari taman, lalu setengah dari 1/2, menghasilkan 1/4 taman.",
    answer: "Misi selesai! Kamu hebat.",
    overlay: ASSETS.overlays.s05,
    caption: "Seluruh taman → setengah → seperempat"
  }
];

const GRID_LINES = [
  { y: 437, x: [543, 752, 965, 1176, 1388] },
  { y: 538, x: [498, 740, 965, 1186, 1425] },
  { y: 633, x: [456, 724, 964, 1192, 1461] },
  { y: 744, x: [412, 698, 963, 1201, 1502] },
  { y: 859, x: [385, 662, 963, 1212, 1541] }
];

const svgNamespace = "http://www.w3.org/2000/svg";
const cellLayer = document.querySelector("#cell-layer");
const gardenImage = document.querySelector("#garden-image");
const gardenOverlay = document.querySelector("#garden-overlay");
const gardenBoard = document.querySelector("#garden-board");
const actionButton = document.querySelector("#action-button");
const answerButtons = [...document.querySelectorAll(".answer-option")];
const titleScreen = document.querySelector("#title-screen");
const episodeScreen = document.querySelector("#episode-screen");
const missionMapScreen = document.querySelector("#mission-map-screen");
const episodeMapScreen = document.querySelector("#episode-map-screen");
const gameScreen = document.querySelector("#game-screen");
const episodeNotice = document.querySelector("#episode-notice");
const missionNotice = document.querySelector("#mission-notice");

let sceneIndex = 0;
let selected = new Set();
let selectedHalf = null;
let locked = false;
let answered = false;
let selectedEpisode = null;

const EPISODE_MAPS = {
  "3": {
    image: "../halaman_episode3.png",
    ratio: "1672 / 941",
    missions: {
      "1": "../E3_M1/index.html",
      "2": "../E3_M2/misi2.html",
      "3": "../E3_M3/misi3.html",
      "4": "../E3_M4/misi4.html",
      "reflection": "../reflection3/misi5.html"
    }
  },
  "4": {
    image: "../halaman_episode4.png",
    ratio: "1801 / 873",
    missions: {
      "1": "../E4_M1/e4-misi1.html",
      "2": "../E4_M2/e4-misi2.html",
      "3": "../E4_M3/e4-misi3.html",
      "4": "../E4_M4/e4-misi4.html",
      "reflection": "../reflection4/e4-reflection.html"
    }
  },
  "5": {
    image: "../halaman_episode5.png",
    ratio: "1801 / 873",
    missions: {
      "1": "../E5_M1/e5-misi1.html",
      "2": "../E5_M2/e5-misi2.html",
      "3": "../E5_M3/e5-misi3.html",
      "4": "../E5_M4/e5-misi4.html",
      "reflection": "../reflection5/e5-reflection.html"
    }
  },
  "6": {
    image: "../halaman_episode6.png",
    ratio: "1801 / 873",
    missions: {
      "1": "../E6_M1/e6-m1.html",
      "2": "../E6_M2/e6-m2.html",
      "3": "../E6_M3/e6-m3.html",
      "4": "../E6_M4/e6-m4.html",
      "reflection": "../reflection6/e6-refleksi.html"
    }
  }
};

function cellId(row, col) {
  return row * 4 + col;
}

function makeCells() {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const points = [
        `${GRID_LINES[row].x[col]},${GRID_LINES[row].y}`,
        `${GRID_LINES[row].x[col + 1]},${GRID_LINES[row].y}`,
        `${GRID_LINES[row + 1].x[col + 1]},${GRID_LINES[row + 1].y}`,
        `${GRID_LINES[row + 1].x[col]},${GRID_LINES[row + 1].y}`
      ];
      const polygon = document.createElementNS(svgNamespace, "polygon");
      polygon.classList.add("cell");
      polygon.dataset.row = String(row);
      polygon.dataset.col = String(col);
      polygon.dataset.cell = String(cellId(row, col));
      polygon.setAttribute("points", points.join(" "));
      polygon.setAttribute("role", "button");
      polygon.setAttribute("tabindex", "0");
      polygon.setAttribute("aria-label", `Petak baris ${row + 1}, kolom ${col + 1}`);
      polygon.addEventListener("click", () => toggleCell(polygon));
      polygon.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleCell(polygon);
        }
      });
      cellLayer.append(polygon);
    }
  }
}

function getCellCoordinates(polygon) {
  return {
    row: Number(polygon.dataset.row),
    col: Number(polygon.dataset.col),
    id: Number(polygon.dataset.cell)
  };
}

function toggleCell(polygon) {
  if (locked) return;
  const scene = SCENES[sceneIndex];
  const { row, col, id } = getCellCoordinates(polygon);
  if (sceneIndex > 1 || !scene.allowed(row, col)) return;

  if (selected.has(id)) {
    selected.delete(id);
  } else if (selected.size < scene.total) {
    selected.add(id);
  }

  updateSelection();
  if (isCorrectSelection()) finishSelection();
}

function updateSelection() {
  const scene = SCENES[sceneIndex];
  const cells = [...cellLayer.querySelectorAll(".cell")];
  for (const polygon of cells) {
    const { row, col, id } = getCellCoordinates(polygon);
    const isAllowed = sceneIndex < 2 && scene.allowed(row, col);
    polygon.classList.toggle("cell-selected", selected.has(id));
    polygon.classList.toggle("cell-locked", !isAllowed || locked || sceneIndex > 1);
    polygon.setAttribute("aria-disabled", String(!isAllowed || locked || sceneIndex > 1));
    polygon.setAttribute("tabindex", isAllowed && !locked && sceneIndex < 2 ? "0" : "-1");
  }

  const count = selected.size;
  document.querySelector("#selection-count").innerHTML = `${count} <small>/ ${scene.total}</small>`;
  document.querySelector("#selection-fill").style.width = `${Math.min(100, (count / scene.total) * 100)}%`;
  document.querySelector("#selection-count-panel").hidden = sceneIndex === 1;
  document.querySelector("#selection-scaffold").hidden = sceneIndex !== 1;
  document.querySelector("#selection-hint").textContent = count === scene.total
    ? "Semua petak sudah dipilih. Periksa jawabanmu!"
    : `Pilih ${scene.total - count} petak lagi untuk melanjutkan.`;
  const feedback = document.querySelector("#feedback");
  if (feedback.dataset.kind === "scaffold") {
    feedback.hidden = true;
    delete feedback.dataset.kind;
  }
  actionButton.disabled = sceneIndex < 2 ? false : count !== scene.total;
  document.querySelector("#action-label").textContent = sceneIndex < 2 || count === scene.total
    ? "Periksa pilihan"
    : "Pilih petak dulu";
}

function showFeedback(message, isSuccess = false) {
  const feedback = document.querySelector("#feedback");
  feedback.textContent = message;
  feedback.classList.toggle("success", isSuccess);
  delete feedback.dataset.kind;
  feedback.hidden = false;
}

function showOverlay(path) {
  if (path) {
    gardenOverlay.src = path;
    gardenOverlay.hidden = false;
    gardenBoard.classList.add("is-revealed");
  } else {
    gardenOverlay.removeAttribute("src");
    gardenOverlay.hidden = true;
    gardenBoard.classList.remove("is-revealed");
  }
}

function matchesPattern(pattern) {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (selected.has(cellId(row, col)) !== pattern(row, col)) return false;
    }
  }
  return true;
}

function isCorrectSelection() {
  const scene = SCENES[sceneIndex];
  if (selected.size !== scene.total) return false;

  if (sceneIndex === 0) {
    return matchesPattern((row, col) => col < 2) || matchesPattern((row, col) => row < 2);
  }

  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (selected.has(cellId(row, col)) !== scene.target(row, col)) return false;
    }
  }
  return true;
}

function getSceneOverlay() {
  if (sceneIndex === 2 && selectedHalf === "top") return ASSETS.overlays.s04Top;
  return SCENES[sceneIndex].overlay;
}

function updateScene() {
  const scene = SCENES[sceneIndex];
  selected = new Set();
  locked = false;
  answered = false;
  actionButton.removeAttribute("data-mode");
  gardenImage.src = ASSETS.master;
  document.querySelector("#scene-label").textContent = scene.label;
  document.querySelector("#progress-label").textContent = `${sceneIndex + 1} dari ${SCENES.length}`;
  document.querySelector("#progress-fill").style.width = `${((sceneIndex + 1) / SCENES.length) * 100}%`;
  document.querySelector("#scene-icon").textContent = scene.icon;
  document.querySelector("#mission-kicker").textContent = scene.kicker;
  document.querySelector("#mission-title").textContent = scene.title;
  document.querySelector("#mission-description").textContent = sceneIndex === 1
    ? selectedHalf === "top"
      ? "Dari 8 petak pada bagian atas, pilih 4 petak di sisi kiri."
      : "Dari 8 petak pada bagian kiri, pilih 4 petak di bagian atas."
    : scene.description;
  document.querySelector("#garden-caption").textContent = scene.caption;
  document.querySelector("#garden-tip").textContent = sceneIndex < 2 ? "Ketuk petak untuk memilih" : "Amati taman lalu jawab";
  document.querySelector("#selection-box").hidden = sceneIndex === 0 || sceneIndex > 1;
  document.querySelector("#answer-options").hidden = sceneIndex !== 2;
  document.querySelector("#reflection").hidden = sceneIndex !== 3;
  document.querySelector("#feedback").hidden = true;
  delete document.querySelector("#feedback").dataset.kind;
  document.querySelector("#choose-mission-button").hidden = true;
  document.querySelector("#tiny-note").textContent = sceneIndex < 2
    ? "Kamu bisa mengubah pilihan sebelum memeriksa jawaban."
    : sceneIndex === 2 ? "Pilih jawaban yang menurutmu tepat." : "Jawabanmu hanya digunakan untuk refleksi di layar ini.";
  for (const button of answerButtons) {
    button.disabled = false;
    button.classList.remove("is-picked", "is-correct");
    button.setAttribute("aria-pressed", "false");
  }
  document.querySelector("#reflection-answer").value = "";
  showOverlay(getSceneOverlay());
  updateSelection();

  if (sceneIndex === 2) {
    actionButton.disabled = true;
    document.querySelector("#action-label").textContent = "Pilih jawaban dulu";
  } else if (sceneIndex === 3) {
    actionButton.disabled = true;
    document.querySelector("#action-label").textContent = "Tulis refleksimu dulu";
  }
}

function finishSelection() {
  if (locked) return;
  if (sceneIndex === 0 && selected.size < SCENES[sceneIndex].total) {
    showFeedback("Coba bagi taman menjadi dua bagian yang sama besar. Pilih petak pada satu bagian, lalu periksa lagi pilihanmu.");
    document.querySelector("#feedback").dataset.kind = "scaffold";
    return;
  }
  if (sceneIndex === 1 && selected.size < SCENES[sceneIndex].total) {
    showFeedback("Pilih satu dari dua kelompok sama banyak pada bagian yang sudah ditandai. Gunakan baris taman untuk membandingkan kelompoknya.");
    document.querySelector("#feedback").dataset.kind = "scaffold";
    return;
  }
  if (selected.size !== SCENES[sceneIndex].total) return;
  if (!isCorrectSelection()) {
    showFeedback(sceneIndex === 1
      ? "Periksa lagi apakah pilihanmu membentuk satu dari dua kelompok sama banyak pada bagian yang ditandai."
      : "Coba periksa susunan pilihanmu. Apakah petak-petak itu membentuk bagian taman yang sama besar? Gunakan garis taman untuk membandingkannya.");
    document.querySelector("#feedback").dataset.kind = "scaffold";
    return;
  }

  locked = true;
  if (sceneIndex === 0) {
    selectedHalf = matchesPattern((row, col) => col < 2) ? "left" : "top";
  }
  showOverlay(sceneIndex === 0
    ? selectedHalf === "top" ? ASSETS.overlays.s02Top : ASSETS.overlays.s02
    : selectedHalf === "top" ? ASSETS.overlays.s03Top : ASSETS.overlays.s03);
  showFeedback(sceneIndex === 0
    ? "Benar! 8 dari 16 petak adalah setengah taman (1/2)."
    : "Tepat! Setengah dari 8 petak adalah 4 petak: 1/4 dari seluruh taman.", true);
  document.querySelector("#selection-hint").textContent = "Jawaban benar. Lanjut ke adegan berikutnya.";
  document.querySelector("#action-label").textContent = "Lanjutkan misi";
  actionButton.disabled = false;
  actionButton.dataset.mode = "continue";
}

function chooseFraction(button) {
  if (sceneIndex !== 2 || answered) return;
  const correct = button.dataset.answer === "1/4";
  for (const option of answerButtons) {
    option.disabled = true;
    option.setAttribute("aria-pressed", String(option === button));
    option.classList.toggle("is-picked", option === button);
  }

  answered = true;
  if (correct) {
    button.classList.add("is-correct");
    showFeedback("Betul! 4 dari 16 petak adalah 1/4 taman.", true);
    document.querySelector("#action-label").textContent = "Lanjut ke refleksi";
    actionButton.disabled = false;
    actionButton.dataset.mode = "continue";
  } else {
    showFeedback("Belum tepat. Hitung kembali: 4 petak dari total 16 petak.");
    document.querySelector("#action-label").textContent = "Coba lagi";
    actionButton.disabled = false;
    actionButton.dataset.mode = "retry";
  }
}

function completeMission() {
  const answer = document.querySelector("#reflection-answer").value.trim();
  if (answer.length < 3) {
    showFeedback("Tulis satu kalimat singkat tentang cara kamu menemukan jawabannya.");
    return;
  }

  locked = true;
  showFeedback("Misi selesai! Kamu berhasil menemukan bahwa 1/2 dari 1/2 taman adalah 1/4. 🌟", true);
  document.querySelector("#mission-title").textContent = "Penjaga taman pecahan!";
  document.querySelector("#mission-description").textContent = "Kamu sudah menyelesaikan seluruh misi. Hebat sekali!";
  document.querySelector("#action-label").textContent = "Main lagi";
  document.querySelector("#tiny-note").textContent = "Main lagi untuk mengulang, atau pilih misi untuk kembali ke peta.";
  document.querySelector("#choose-mission-button").hidden = false;
  actionButton.disabled = false;
  actionButton.dataset.mode = "restart";
}

function handleAction() {
  const mode = actionButton.dataset.mode;
  if (mode === "continue") {
    actionButton.removeAttribute("data-mode");
    sceneIndex += 1;
    updateScene();
    return;
  }
  if (mode === "retry") {
    answered = false;
    for (const button of answerButtons) {
      button.disabled = false;
      button.classList.remove("is-picked");
      button.setAttribute("aria-pressed", "false");
    }
    document.querySelector("#feedback").hidden = true;
    actionButton.disabled = true;
    actionButton.removeAttribute("data-mode");
    document.querySelector("#action-label").textContent = "Pilih jawaban dulu";
    return;
  }
  if (mode === "restart") {
    restart();
    return;
  }
  if (sceneIndex < 2) {
    finishSelection();
  } else if (sceneIndex === 3) {
    completeMission();
  }
}

function restart() {
  sceneIndex = 0;
  selectedHalf = null;
  actionButton.removeAttribute("data-mode");
  updateScene();
}

function showScreen(screen) {
  titleScreen.hidden = screen !== "title";
  episodeScreen.hidden = screen !== "episodes";
  missionMapScreen.hidden = screen !== "mission-map";
  episodeMapScreen.hidden = screen !== "episode-map";
  gameScreen.hidden = screen !== "game";
  episodeNotice.hidden = true;
  missionNotice.hidden = true;
}

function showEpisodeMap(episode) {
  const map = EPISODE_MAPS[episode];
  if (!map) return;
  selectedEpisode = episode;
  const artwork = document.querySelector("#episode-map-artwork");
  const image = document.querySelector("#episode-map-image");
  image.src = map.image;
  image.alt = `Peta misi Episode ${episode}`;
  episodeMapScreen.dataset.episode = episode;
  artwork.style.aspectRatio = map.ratio;
  artwork.style.width = episode === "3" ? "min(100vw, 177.6833svh)" : "min(100vw, 206.299svh)";
  episodeMapScreen.setAttribute("aria-label", `Peta misi Episode ${episode}`);

  for (const button of episodeMapScreen.querySelectorAll("[data-episode-mission]")) {
    button.hidden = !map.missions[button.dataset.episodeMission];
  }
  const downloadButton = episodeMapScreen.querySelector(".episode-record-download");
  if (downloadButton) downloadButton.textContent = `Unduh hasil Episode ${episode}`;
  showScreen("episode-map");
}

makeCells();
updateScene();
document.querySelector("#open-episodes-button").addEventListener("click", () => showScreen("episodes"));
document.querySelector("#back-to-title-button").addEventListener("click", () => showScreen("title"));
document.querySelector("#episode-1-button").addEventListener("click", () => showScreen("mission-map"));
function startEpisode() {
  restart();
  showScreen("game");
}
document.querySelector("#mission-1-button").addEventListener("click", startEpisode);
document.querySelector("#start-episode-button").addEventListener("click", startEpisode);
document.querySelector("#back-to-episodes-button").addEventListener("click", () => showScreen("episodes"));
document.querySelector("#mission-2-button").addEventListener("click", () => {
  window.location.href = "../E01_M2/index.html";
});
document.querySelector(".episode-two").addEventListener("click", () => {
  window.location.href = "../E2_M1/index.html";
});
document.querySelector(".mission-three-hotspot").addEventListener("click", () => {
  window.location.href = "../E01_M3/index.html";
});
document.querySelector(".mission-four-hotspot").addEventListener("click", () => {
  window.location.href = "../E01_M4/index.html";
});
document.querySelector(".reflection-hotspot").addEventListener("click", () => {
  window.location.href = "../reflection/index.html";
});
for (const button of document.querySelectorAll(".mission-map-hotspot[data-mission]")) {
  if (button.id === "mission-2-button"
    || button.classList.contains("mission-three-hotspot")
    || button.classList.contains("mission-four-hotspot")
    || button.classList.contains("reflection-hotspot")) continue;
  button.addEventListener("click", () => {
    missionNotice.textContent = `${button.getAttribute("aria-label")} belum tersedia. Saat ini Misi 1 sudah bisa dimainkan.`;
    missionNotice.hidden = false;
  });
}
for (const button of document.querySelectorAll(".episode-hotspot[data-episode]")) {
  button.addEventListener("click", () => {
    showEpisodeMap(button.dataset.episode);
  });
}

for (const button of episodeMapScreen.querySelectorAll("[data-episode-mission]")) {
  button.addEventListener("click", () => {
    const mission = button.dataset.episodeMission;
    const route = selectedEpisode && EPISODE_MAPS[selectedEpisode]?.missions[mission];
    if (route) window.location.href = route;
  });
}
document.querySelector("#start-selected-episode-button").addEventListener("click", () => {
  if (selectedEpisode) {
    window.location.href = EPISODE_MAPS[selectedEpisode].missions["1"];
  }
});
document.querySelector("#back-to-episode-list-button").addEventListener("click", () => showScreen("episodes"));
document.querySelector("#home-button").addEventListener("click", () => showScreen("episodes"));
document.querySelector("#choose-mission-button").addEventListener("click", () => showScreen("episodes"));
actionButton.addEventListener("click", handleAction);
document.querySelector("#reset-button").addEventListener("click", restart);
for (const button of answerButtons) {
  button.addEventListener("click", () => chooseFraction(button));
}
document.querySelector("#reflection-answer").addEventListener("input", (event) => {
  if (sceneIndex === 3 && !locked) {
    actionButton.disabled = event.target.value.trim().length < 3;
    document.querySelector("#action-label").textContent = actionButton.disabled ? "Tulis refleksimu dulu" : "Selesaikan misi";
  }
});

if (window.location.hash === "#mission-map") {
  showScreen("mission-map");
} else if (window.location.hash === "#episodes") {
  showScreen("episodes");
} else {
  const episodeHash = window.location.hash.match(/^#episode([3-6])$/);
  if (episodeHash) showEpisodeMap(episodeHash[1]);
}
