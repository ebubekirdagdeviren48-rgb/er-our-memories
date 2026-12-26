const startDate = new Date("2026-08-28T01:30:00");

function updateCounter() {
  let diff = Math.max(0, Date.now() - startDate.getTime());
  const days = Math.floor(diff / 86400000);
  diff %= 86400000;
  const hours = Math.floor(diff / 3600000);
  diff %= 3600000;
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  document.getElementById("days").textContent = String(days).padStart(3, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}
updateCounter();
setInterval(updateCounter, 1000);

// Animated starfield
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];
function sizeCanvas() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  stars = Array.from({ length: Math.min(180, innerWidth / 7) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.2,
    s: Math.random() * .12 + .02,
    a: Math.random() * .7 + .15
  }));
}
function drawStars() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.fillStyle = "#dcae62";
  for (const star of stars) {
    star.y -= star.s;
    if (star.y < -2) star.y = innerHeight + 2;
    ctx.globalAlpha = star.a;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(drawStars);
}
sizeCanvas();
drawStars();
addEventListener("resize", sizeCanvas);

// Audio playlist
const audio = document.getElementById("audio");
const titles = [...document.querySelectorAll(".playlist li")];
const nowTitle = document.getElementById("nowTitle");
const mainPlay = document.getElementById("mainPlay");
let selectedTrack = 0;

function selectTrack(index, autoplay = false) {
  const item = titles[index];
  selectedTrack = index;
  titles.forEach(t => t.classList.remove("active"));
  item.classList.add("active");
  nowTitle.textContent = item.dataset.title;
  document.getElementById("coverText").textContent = item.dataset.title.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  audio.pause();
  audio.src = item.dataset.src;
  audio.load();
  mainPlay.classList.remove("playing");
  if (autoplay) {
    audio.play().catch(error => console.error("Şarkı oynatılamadı:", error));
  }
}

titles.forEach((item, index) => item.addEventListener("click", () => selectTrack(index, true)));
selectTrack(selectedTrack);

mainPlay.addEventListener("click", () => {
  if (!audio.src) return;
  if (audio.paused) audio.play().catch(error => console.error("Şarkı oynatılamadı:", error));
  else audio.pause();
});
audio.addEventListener("play", () => {
  mainPlay.querySelector("i").textContent = "Ⅱ";
  mainPlay.classList.add("playing");
});
audio.addEventListener("pause", () => {
  mainPlay.querySelector("i").textContent = "▶";
  mainPlay.classList.remove("playing");
});

document.getElementById("uploadMusic").addEventListener("click", () => document.getElementById("audioFile").click());
document.getElementById("audioFile").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  audio.src = URL.createObjectURL(file);
  audio.play();
});

const wave = document.getElementById("wave");
for (let i = 0; i < 38; i++) {
  const bar = document.createElement("i");
  bar.style.setProperty("--h", `${12 + Math.random() * 48}px`);
  bar.style.setProperty("--d", `${-Math.random()}s`);
  wave.appendChild(bar);
}

// 12-item gallery
const gallery = document.getElementById("gallery");
const gallerySize = 12;
const defaultMemories = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 15].map(number =>
  `assets/memories/memory-${String(number).padStart(2, "0")}.jpeg`
);
const galleryPhotoTiles = [];
const galleryQuotes = [
  "Sen gülünce, gece bile aydınlanıyor.",
  "En sevdiğim yer: yanın.",
  "Her anımın en güzel tarafı, sen."
];
for (let i = 1; i <= gallerySize; i++) {
  const memory = document.createElement("button");
  memory.className = "memory memory-empty";
  memory.dataset.number = String(i).padStart(2, "0");
  memory.setAttribute("aria-label", `${i}. anı fotoğrafı`);
  memory.addEventListener("click", () => document.getElementById("galleryUpload").click());
  gallery.appendChild(memory);
  galleryPhotoTiles.push(memory);

  if (i % 3 === 0 && i < gallerySize) {
    const quote = document.createElement("div");
    const heart = document.createElement("span");
    const text = document.createElement("p");
    quote.className = "memory-quote";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = "♡";
    text.textContent = galleryQuotes[i / 3 - 1];
    quote.append(heart, text);
    gallery.appendChild(quote);
  }
}

defaultMemories.forEach((src, i) => {
  const memory = galleryPhotoTiles[i];
  memory.classList.remove("memory-empty");
  const img = document.createElement("img");
  img.src = src;
  img.alt = `${i + 1}. anımız`;
  memory.appendChild(img);
});

function setImageFromFile(file, target, callback) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    localStorage.setItem(target, reader.result);
    callback(reader.result);
  };
  reader.readAsDataURL(file);
}

function applyPortrait(id, key, fallback) {
  const saved = localStorage.getItem(key);
  const element = document.getElementById(id);
  element.style.backgroundImage = `url("${saved || fallback}")`;
  element.classList.add("has-photo");
}

applyPortrait("couple", "photo-couple", "assets/memories/memory-12.jpeg");
applyPortrait("character", "photo-me", "assets/portrait-me.jpeg");

document.getElementById("customize").addEventListener("click", () => document.getElementById("customDialog").showModal());

document.getElementById("coupleUpload").addEventListener("change", event => setImageFromFile(event.target.files[0], "photo-couple", src => {
  document.getElementById("couple").style.backgroundImage = `url("${src}")`;
  document.getElementById("couple").classList.add("has-photo");
}));
document.getElementById("meUpload").addEventListener("change", event => setImageFromFile(event.target.files[0], "photo-me", src => {
  document.getElementById("character").style.backgroundImage = `url("${src}")`;
  document.getElementById("character").classList.add("has-photo");
}));
document.getElementById("galleryUpload").addEventListener("change", event => {
  [...event.target.files].slice(0, gallerySize).forEach((file, index) => {
    if (file.type.startsWith("video/")) {
      const memory = galleryPhotoTiles[index];
      memory.classList.remove("memory-empty");
      memory.querySelector("img")?.remove();
      let video = memory.querySelector("video");
      if (!video) {
        video = document.createElement("video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
      }
      video.src = URL.createObjectURL(file);
      video.play().catch(() => {});
      memory.appendChild(video);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const memory = galleryPhotoTiles[index];
      memory.classList.remove("memory-empty");
      let img = memory.querySelector("img");
      if (!img) { img = document.createElement("img"); memory.appendChild(img); }
      img.src = reader.result;
      localStorage.setItem(`memory-${index}`, reader.result);
    };
    reader.readAsDataURL(file);
  });
});

for (let i = 0; i < gallerySize; i++) {
  const saved = localStorage.getItem(`memory-${i}`);
  if (saved) {
    const memory = galleryPhotoTiles[i];
    let img = memory.querySelector("img");
    if (!img) {
      img = document.createElement("img");
      memory.appendChild(img);
    }
    img.src = saved;
  }
}
const savedLetter = localStorage.getItem("letter");
if (savedLetter) document.getElementById("letter").innerHTML = savedLetter;
document.getElementById("letter").addEventListener("input", event => localStorage.setItem("letter", event.target.innerHTML));

// Character interactions
let hp = 9;
const character = document.getElementById("character");
const hitMessages = [
  "Ah kalbim, nazik ol! 💛",
  "Bir öpücükle geçer mi? 😘",
  "Kalbim sana emanet 💕",
  "Vurmak yok, sarılmak var! 🤍",
  "Canım acıdı ama sana kıyamam ✨",
  "Barışmak için bir kalp alabilir miyim? 💌"
];
let hitCount = 0;
let hitAudioContext;

function playHitSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  hitAudioContext ||= new AudioContextClass();
  if (hitAudioContext.state === "suspended") hitAudioContext.resume();

  const now = hitAudioContext.currentTime;
  const tone = hitAudioContext.createOscillator();
  const volume = hitAudioContext.createGain();
  tone.type = "sine";
  tone.frequency.setValueAtTime(330, now);
  tone.frequency.exponentialRampToValueAtTime(145, now + .16);
  volume.gain.setValueAtTime(.0001, now);
  volume.gain.exponentialRampToValueAtTime(.075, now + .015);
  volume.gain.exponentialRampToValueAtTime(.0001, now + .2);
  tone.connect(volume);
  volume.connect(hitAudioContext.destination);
  tone.start(now);
  tone.stop(now + .21);
}

character.addEventListener("click", () => {
  playHitSound();
  character.classList.remove("hit");
  void character.offsetWidth;
  character.classList.add("hit");
  hp -= 1;
  if (hp <= 0) {
    character.classList.add("dead");
    hp = 9;
    setTimeout(() => character.classList.remove("dead"), 900);
  }
  document.getElementById("hpBar").style.width = `${hp * 100 / 9}%`;
  const rect = character.getBoundingClientRect();
  const damage = document.createElement("b");
  damage.className = "damage";
  damage.textContent = "−1";
  damage.style.left = `${rect.left + 30}px`;
  damage.style.top = `${rect.top + 10}px`;
  document.body.appendChild(damage);
  setTimeout(() => damage.remove(), 700);

  const message = document.createElement("span");
  message.className = "hit-message";
  message.setAttribute("aria-live", "polite");
  message.textContent = hitMessages[hitCount % hitMessages.length];
  hitCount += 1;
  message.style.left = `${Math.max(12, Math.min(rect.left - 132, innerWidth - 232))}px`;
  message.style.top = `${Math.max(12, rect.top - 48)}px`;
  document.body.appendChild(message);
  setTimeout(() => message.remove(), 1800);
});

document.getElementById("couple").addEventListener("click", event => {
  for (let i = 0; i < 8; i++) {
    const heart = document.createElement("span");
    heart.className = "float-heart";
    heart.textContent = i % 3 ? "♥" : "♡";
    heart.style.left = `${event.clientX - 8 + (Math.random() * 30 - 15)}px`;
    heart.style.top = `${event.clientY - 8}px`;
    heart.style.setProperty("--dx", `${Math.random() * 100 - 50}px`);
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1300);
  }
});
