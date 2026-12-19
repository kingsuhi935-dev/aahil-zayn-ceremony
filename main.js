const CEREMONY = new Date("2026-12-25T12:00:00+05:30");
const ADDRESS = "Royal Function Hall, Kranti Nagar, Raitunagar, Nandyal, Andhra Pradesh 518502";
const BLESS_KEY = "aahil-zayn-blessings";
const BLESS_API_BASE = "https://abacus.jasoncameron.dev";
const BLESS_NAMESPACE = "shaik-aahil-zayn-ceremony.vercel.app";
const BLESS_NAME = "blessings";

const gate = document.getElementById("gate");
const seal = document.getElementById("seal");
const sealStage = document.getElementById("sealStage");
const scrollCard = document.getElementById("scrollCard");
const enterBtn = document.getElementById("enterBtn");
const dust = document.getElementById("dust");
const clock = document.getElementById("clock");
const heart = document.getElementById("heart");
const blessCount = document.getElementById("blessCount");
const toast = document.getElementById("toast");
const whatsapp = document.getElementById("whatsapp");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");

let audioCtx = null;
let masterGain = null;
let musicTimer = null;
let isMusicPlaying = false;

// Chubina (East Duo) inspired motif in E minor (~97 BPM, Em - C - D - Bm)
const CHUBINA_MELODY = [
  // Phrase 1 (Em -> C): E4 - B4 - A4 - G4 - A4 - G4 - F#4 - E4
  [329.63, 0.62, 164.81], [493.88, 0.62, 0], [440.00, 0.31, 0], [392.00, 0.31, 0],
  [440.00, 0.46, 130.81], [392.00, 0.31, 0], [369.99, 0.46, 0], [329.63, 0.93, 0],
  // Phrase 2 (D -> Bm): B4 - D5 - C5 - B4 - C5 - B4 - A4 - G4
  [493.88, 0.62, 146.83], [587.33, 0.62, 0], [523.25, 0.31, 0], [493.88, 0.31, 0],
  [523.25, 0.46, 123.47], [493.88, 0.31, 0], [440.00, 0.46, 0], [392.00, 0.93, 0],
  // Phrase 3 (Em -> C -> D -> Em): E4 - G4 - F#4 - E4 - D4 - E4
  [329.63, 0.46, 164.81], [392.00, 0.46, 0], [369.99, 0.62, 130.81], [329.63, 0.62, 0],
  [293.66, 0.62, 146.83], [329.63, 1.24, 164.81],
];

function playSoftNote(freq, startTime, duration, bassFreq = 0) {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  const harmonic = audioCtx.createOscillator();
  const noteGain = audioCtx.createGain();
  const harmGain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, startTime);
  harmonic.type = "sine";
  harmonic.frequency.setValueAtTime(freq * 2, startTime);

  harmGain.gain.setValueAtTime(0.08, startTime);

  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
  noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.15);

  osc.connect(noteGain);
  harmonic.connect(harmGain);
  harmGain.connect(noteGain);
  noteGain.connect(masterGain);

  osc.start(startTime);
  harmonic.start(startTime);
  osc.stop(startTime + duration * 1.2);
  harmonic.stop(startTime + duration * 1.2);

  if (bassFreq > 0) {
    const bass = audioCtx.createOscillator();
    const bassGain = audioCtx.createGain();
    bass.type = "sine";
    bass.frequency.setValueAtTime(bassFreq, startTime);
    bassGain.gain.setValueAtTime(0.0001, startTime);
    bassGain.gain.linearRampToValueAtTime(0.12, startTime + 0.12);
    bassGain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.8);
    bass.connect(bassGain);
    bassGain.connect(masterGain);
    bass.start(startTime);
    bass.stop(startTime + 1.85);
  }
}

function scheduleTrackLoop() {
  if (!isMusicPlaying || !audioCtx) return;
  let cursor = audioCtx.currentTime + 0.05;
  let total = 0;
  CHUBINA_MELODY.forEach(([freq, dur, bass]) => {
    playSoftNote(freq, cursor, dur, bass);
    cursor += dur;
    total += dur;
  });
  musicTimer = window.setTimeout(scheduleTrackLoop, total * 1000);
}

function setMusicState(playing) {
  isMusicPlaying = playing;
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicLabel.textContent = playing ? "Pause" : "Play";
}

function startMusic() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) {
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.35;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  if (isMusicPlaying) return;
  setMusicState(true);
  scheduleTrackLoop();
}

function stopMusic() {
  window.clearTimeout(musicTimer);
  setMusicState(false);
}

function toggleMusic() {
  if (isMusicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
}

function scatterDust() {
  for (let i = 0; i < 18; i += 1) {
    const spark = document.createElement("span");
    spark.style.left = `${8 + Math.random() * 84}%`;
    spark.style.top = `${20 + Math.random() * 60}%`;
    spark.style.animationDelay = `${Math.random() * 6}s`;
    spark.style.animationDuration = `${5 + Math.random() * 5}s`;
    dust.appendChild(spark);
  }
}

function openSeal() {
  sealStage.hidden = true;
  scrollCard.hidden = false;
  startMusic();
}

function enterInvitation() {
  document.body.classList.remove("is-gated");
  document.body.classList.add("is-open");
  document.getElementById("welcome").scrollIntoView();
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function tick() {
  const distance = CEREMONY.getTime() - Date.now();
  const units = { days: 0, hours: 0, minutes: 0, seconds: 0 };
  if (distance > 0) {
    units.days = Math.floor(distance / 86400000);
    units.hours = Math.floor((distance / 3600000) % 24);
    units.minutes = Math.floor((distance / 60000) % 60);
    units.seconds = Math.floor((distance / 1000) % 60);
  }
  clock.querySelectorAll("[data-unit]").forEach((node) => {
    node.textContent = node.dataset.unit === "days" ? units.days : pad(units[node.dataset.unit]);
  });
}

function showToast(message) {
  toast.textContent = message;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.textContent = "";
  }, 2400);
}

async function copyText(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(message);
  } catch {
    showToast("Select and copy it from the page.");
  }
}

function downloadCalendar() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aahil Zayn//Naming Ceremony//EN",
    "BEGIN:VEVENT",
    "UID:aahil-zayn-naming-2026@invitation",
    "DTSTAMP:20261201T000000Z",
    "DTSTART:20261225T063000Z",
    "DTEND:20261225T083000Z",
    "SUMMARY:Chilla & Naming Ceremony of Shaik Aahil Zayn",
    `LOCATION:${ADDRESS}`,
    "DESCRIPTION:Chilla & Naming Ceremony at 12:00 PM IST. Blessed Parents: Shaik Suhail & Anjum. Royal Function Hall, Nandyal.",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const file = new Blob([ics], { type: "text/calendar" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "aahil-zayn-naming-ceremony.ics";
  link.click();
  URL.revokeObjectURL(link.href);
}

function shareMessage() {
  const page = window.location.href;
  return `In the name of Allah, the Most Gracious, the Most Merciful.\nYou are cordially invited to the Chilla & Naming Ceremony of Shaik Aahil Zayn (Blessed Parents: Shaik Suhail & Anjum).\nFriday, 25 December 2026 · 12:00 PM\n${ADDRESS}\n${page}`;
}

let blessings = Number(localStorage.getItem(BLESS_KEY) || 0);
blessCount.textContent = String(blessings);
let holding = null;
let lastHitAt = 0;

function renderBlessings(value) {
  blessings = value;
  blessCount.textContent = String(blessings);
  localStorage.setItem(BLESS_KEY, String(blessings));
}

async function fetchBlessings() {
  try {
    const res = await fetch(`${BLESS_API_BASE}/get/${BLESS_NAMESPACE}/${BLESS_NAME}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data.value === "number" && data.value > blessings) {
      renderBlessings(data.value);
    }
  } catch {
    // Keep last known count if offline
  }
}

async function sendBlessingHit() {
  try {
    const res = await fetch(`${BLESS_API_BASE}/hit/${BLESS_NAMESPACE}/${BLESS_NAME}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data.value === "number") {
      renderBlessings(Math.max(blessings, data.value));
    }
  } catch {
    // Optimistic local count already updated
  }
}

function addBlessing() {
  renderBlessings(blessings + 1);
  const now = Date.now();
  if (now - lastHitAt >= 400) {
    lastHitAt = now;
    sendBlessingHit();
  }
}

seal.addEventListener("click", openSeal);
enterBtn.addEventListener("click", enterInvitation);
musicToggle.addEventListener("click", toggleMusic);

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.scroll).scrollIntoView({ behavior: "smooth" });
  });
});

const sections = [...document.querySelectorAll("main section")];
const dots = [...document.querySelectorAll(".dots button")];
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      dots.forEach((dot) => {
        dot.setAttribute("aria-current", dot.dataset.scroll === entry.target.id ? "true" : "false");
      });
    });
  },
  { rootMargin: "-40% 0px -50% 0px" }
);
sections.forEach((section) => spy.observe(section));

document.getElementById("copyAddress").addEventListener("click", () => {
  copyText(ADDRESS, "Address copied.");
});
document.getElementById("copyLink").addEventListener("click", () => {
  copyText(window.location.href, "Invitation link copied.");
});
document.getElementById("addCalendar").addEventListener("click", downloadCalendar);

whatsapp.href = `https://wa.me/?text=${encodeURIComponent(shareMessage())}`;

heart.addEventListener("pointerdown", (event) => {
  heart.classList.add("is-holding");
  heart.setPointerCapture(event.pointerId);
  addBlessing();
  holding = window.setInterval(addBlessing, 450);
});
function releaseHeart() {
  heart.classList.remove("is-holding");
  window.clearInterval(holding);
}
heart.addEventListener("pointerup", releaseHeart);
heart.addEventListener("pointercancel", releaseHeart);

scatterDust();
tick();
window.setInterval(tick, 1000);
fetchBlessings();
window.setInterval(() => {
  if (!document.hidden) fetchBlessings();
}, 5000);
