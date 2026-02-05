// ====== CONFIG ======
const SHEET_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbzkJbpHnBACYS6W2u58ri3F5-8ZHTD_qyVoKXStPrhuTgwseCHYSeZqCm0xFYlZc4KQ/exec"; // must end with /exec

const introMessage = `I just wanted to take a moment to tell you how much you mean to me. Being around you makes everything feel lighter, and every conversation, laugh, and quiet moment we share is something I truly treasure.

So before this day goes any further, I want you to know that it would mean a lot to me to spend Valentine's Day with you. With that said, I just have one simple but heartfelt question I've been wanting to ask you.`;

const finalMessage = `bebi, thank you for saying yes HHASHA. I dont care if ang layo natin dalawa, ikaw pa rin. ikaw palagi. Cant wait for the day i get to hold you talaga, not just through a screen HOHO`;

// ====== ELEMENTS ======
const envWrap = document.getElementById("envWrap");
const envHint = document.getElementById("envHint");

const sceneEnvelope = document.getElementById("sceneEnvelope");
const sceneLetter   = document.getElementById("sceneLetter");
const sceneQuestion = document.getElementById("sceneQuestion");
const sceneFinal    = document.getElementById("sceneFinal");

const letterCard  = document.getElementById("letterCard");
const introText   = document.getElementById("introText");
const continueBtn = document.getElementById("continueBtn");

const valCard = document.getElementById("valCard");
const qSmall  = document.getElementById("qSmall");
const qBig    = document.getElementById("qBig");
const yesBtn  = document.getElementById("yesBtn");
const noBtn   = document.getElementById("noBtn");

const finalSceneCard = document.getElementById("finalSceneCard");
const finalText      = document.getElementById("finalText");

// ====== MUSIC ======
const bgm = document.getElementById("bgm");
let musicStarted = false;

async function startMusic(){
  if (!bgm || musicStarted) return;
  musicStarted = true;

  bgm.volume = 0;
  try {
    await bgm.play();
    fadeVolume(bgm, 0, 0.75, 1200); // slightly smoother fade
  } catch (e) {
    musicStarted = false; // try again on next user tap
  }
}

function fadeVolume(audio, from, to, ms){
  const start = performance.now();
  audio.volume = from;

  const tick = (t) => {
    const p = Math.min(1, (t - start) / ms);
    audio.volume = from + (to - from) * p;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ====== GOOGLE SHEET LOGGING (GET / pixel method - most reliable) ======
function logAnswer(answer){
  if (!SHEET_WEBAPP_URL || SHEET_WEBAPP_URL.includes("PASTE_YOUR")) return;

  const ans  = encodeURIComponent(answer);
  const page = encodeURIComponent(location.href);
  const ua   = encodeURIComponent(navigator.userAgent.slice(0, 180));
  const t    = Date.now(); // cache-buster

  const url = `${SHEET_WEBAPP_URL}?answer=${ans}&page=${page}&ua=${ua}&t=${t}`;

  // No CORS / no preflight / works on GitHub Pages + mobile
  const img = new Image();
  img.src = url;
}

// ====== UI HELPERS ======
let opened = false;
let typingTimer = null;

function hideAllScenes(){
  sceneEnvelope.classList.add("hidden");
  sceneLetter.classList.add("hidden");
  sceneQuestion.classList.add("hidden");
  sceneFinal.classList.add("hidden");
}

function showScene(sceneEl, fadeEl){
  hideAllScenes();
  sceneEl.classList.remove("hidden");

  if (fadeEl){
    fadeEl.classList.remove("show");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => fadeEl.classList.add("show"))
    );
  }
}

function clearTyping(){
  if (typingTimer) clearTimeout(typingTimer);
  typingTimer = null;
}

function typeWriter(el, text, speed = 45, done){
  clearTyping();
  el.textContent = "";
  let i = 0;

  const step = () => {
    if (i >= text.length){
      done?.();
      return;
    }

    const ch = text.charAt(i++);
    el.textContent += ch;

    let delay = speed;
    if (ch === "." || ch === "," || ch === "?" || ch === "!") delay = speed * 4;

    typingTimer = setTimeout(step, delay);
  };

  step();
}

// ====== SCENE 1: Envelope ======
function handleEnvelopeTap(){
  startMusic(); // ✅ music starts immediately on first tap

  if(!opened){
    opened = true;
    envWrap.classList.add("open");
    envHint.textContent = "(tap again to continue)";
    return;
  }

  // Scene 2: fade in + static text
  showScene(sceneLetter, letterCard);
  introText.textContent = introMessage;
}

envWrap.addEventListener("click", handleEnvelopeTap);
envWrap.addEventListener("keydown", (e) => {
  if(e.key === "Enter" || e.key === " ") handleEnvelopeTap();
});

// ====== SCENE 2 -> SCENE 3 ======
continueBtn.addEventListener("click", () => {
  startMusic();

  showScene(sceneQuestion, valCard);

  // reset NO button position (in case it moved before)
  noBtn.style.position = "";
  noBtn.style.left = "";
  noBtn.style.top = "";

  // typewriter only on the question
  qSmall.textContent = "";
  qBig.textContent = "";
  typeWriter(qSmall, "WILL YOU BE MY", 40, () => {
    typeWriter(qBig, "Valentine?", 55);
  });
});

// ====== YES -> Scene 4 + log ======
yesBtn.addEventListener("click", () => {
  startMusic();
  logAnswer("YES"); // ✅ logs to sheet

  showScene(sceneFinal, finalSceneCard);
  finalText.textContent = finalMessage;
});

// ====== NO dodge ======
noBtn.addEventListener("mouseenter", dodgeNo);
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  dodgeNo();
}, { passive:false });

function dodgeNo(){
  const rect = valCard.getBoundingClientRect();
  const btnW = noBtn.offsetWidth;
  const btnH = noBtn.offsetHeight;

  const pad = 12;
  const x = rect.left + pad + Math.random() * (rect.width - btnW - pad*2);
  const y = rect.top  + pad + Math.random() * (rect.height - btnH - pad*2);

  noBtn.style.position = "fixed";
  noBtn.style.left = `${x}px`;
  noBtn.style.top  = `${y}px`;
}
