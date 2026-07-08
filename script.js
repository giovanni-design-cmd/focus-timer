const MODES = {
  work: { label: "作業 50分", seconds: 50 * 60 },
  short: { label: "小休憩 5分", seconds: 5 * 60 },
  long: { label: "長休憩 15分", seconds: 15 * 60 },
};

const RING_CIRCUMFERENCE = 2 * Math.PI * 90;

const timeDisplay = document.getElementById("timeDisplay");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const ringProgress = document.querySelector(".ring-progress");
const modeButtons = document.querySelectorAll(".mode-btn");
const sessionCountEl = document.getElementById("sessionCount");
const logList = document.getElementById("logList");

let currentMode = "work";
let totalSeconds = MODES[currentMode].seconds;
let remainingSeconds = totalSeconds;
let intervalId = null;
let sessionCount = 0;

ringProgress.style.strokeDasharray = RING_CIRCUMFERENCE;

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(remainingSeconds);
  const progress = remainingSeconds / totalSeconds;
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
}

function playChime() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const now = ctx.currentTime;
  [880, 1320].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    osc.type = "sine";
    gain.gain.setValueAtTime(0, now + i * 0.15);
    gain.gain.linearRampToValueAtTime(0.3, now + i * 0.15 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.15);
    osc.stop(now + i * 0.15 + 0.4);
  });
}

function setMode(mode) {
  currentMode = mode;
  totalSeconds = MODES[mode].seconds;
  remainingSeconds = totalSeconds;
  modeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  document.body.className = mode === "work" ? "" : `mode-${mode}`;
  updateDisplay();
  stopTimer();
}

function tick() {
  remainingSeconds -= 1;
  updateDisplay();
  if (remainingSeconds <= 0) {
    stopTimer();
    playChime();
    logSession();
  }
}

function startTimer() {
  if (intervalId) return;
  intervalId = setInterval(tick, 1000);
  startBtn.textContent = "一時停止";
}

function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
  startBtn.textContent = "開始";
}

function logSession() {
  if (currentMode !== "work") return;
  sessionCount += 1;
  sessionCountEl.textContent = sessionCount;
  const li = document.createElement("li");
  const time = new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
  li.textContent = `${time} — 50分完了`;
  logList.prepend(li);
}

startBtn.addEventListener("click", () => {
  if (intervalId) {
    stopTimer();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener("click", () => {
  stopTimer();
  remainingSeconds = totalSeconds;
  updateDisplay();
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => setMode(btn.dataset.mode));
});

updateDisplay();
