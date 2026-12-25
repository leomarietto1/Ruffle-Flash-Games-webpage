const rDom = ["unpkg", "com"].join(".");
const rScr = document.createElement("script");
rScr.src = window.location.protocol + "//" + rDom + "/@ruffle-rs/ruffle";
document.head.appendChild(rScr);

let actx = null, sfxOn = true, bgmOn = true, bgmTimer = null, inGame = false;

function initAudio() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === "suspended") actx.resume();
  if (bgmOn && !bgmTimer && !inGame) startBGM();
}
document.addEventListener("pointerdown", initAudio, { once: true });

function sfxHover() {
  if (!sfxOn) return;
  initAudio();
  if (!actx) return;
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(520, actx.currentTime);
  o.frequency.exponentialRampToValueAtTime(680, actx.currentTime + 0.045);
  g.gain.setValueAtTime(0.05, actx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.045);
  o.connect(g); g.connect(actx.destination);
  o.start(); o.stop(actx.currentTime + 0.05);
}

function sfxClick() {
  if (!sfxOn) return;
  initAudio();
  if (!actx) return;
  const now = actx.currentTime;
  [440, 659.25].forEach((f, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(f, now + i * 0.06);
    g.gain.setValueAtTime(0.09, now + i * 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
    o.connect(g); g.connect(actx.destination);
    o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.36);
  });
}

function startBGM() {
  if (bgmTimer || !actx) return;
  const chords = [
    [220, 261.63, 329.63, 392],
    [174.61, 220, 261.63, 329.63],
    [130.81, 196, 246.94, 293.66],
    [196, 246.94, 293.66, 329.63]
  ];
  let step = 0;
  const play = () => {
    if (!bgmOn || inGame || !actx) return;
    const now = actx.currentTime;
    chords[step++ % chords.length].forEach(f => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 1.2);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
      o.connect(g); g.connect(actx.destination);
      o.start(now); o.stop(now + 3.9);
    });
  };
  play();
  bgmTimer = setInterval(play, 4000);
}

function stopBGM() {
  if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
}

const fade = document.getElementById("fade");
function fadeRun(fn) {
  fade.classList.add("active");
  setTimeout(() => {
    fn();
    setTimeout(() => fade.classList.remove("active"), 100);
  }, 1000);
}

const games = [
  { t: "Interactive Buddy", y: "2005", f: "./interactive-buddy.swf" },
  { t: "Line Rider", y: "2006", f: "./line-rider.swf" },
  { t: "Bash the Computer", y: "2004", f: "./bash-pc.swf" },
  { t: "Escaping the Prison", y: "2010", f: "./escaping-the-prison.swf" },
  { t: "Papa's Pizzeria", y: "2007", f: "./papas-pizzeria.swf" },
  { t: "Motherload", y: "2004", f: "./motherload.swf" }
];

let page = 0, curGame = null;
const grid = document.getElementById("grid"), arrow = document.getElementById("arrow-btn"),
      pNum = document.getElementById("page-num"), menu = document.getElementById("menu"),
      setSc = document.getElementById("settings"), pBox = document.getElementById("player-box"),
      setBtn = document.getElementById("set-btn"), backBtn = document.getElementById("back-btn"),
      bBar = document.getElementById("bottom-bar"), wrap = document.getElementById("ruffle-wrap"),
      nowLbl = document.getElementById("now-playing");

function render() {
  grid.innerHTML = "";
  games.slice(page * 4, page * 4 + 4).forEach(g => {
    const c = document.createElement("div");
    c.className = "card";
    c.onmouseenter = sfxHover;
    c.innerHTML = `
      <div class="card-logo">
        <img src="ruffle-logo.png" alt="ruffle" onerror="this.style.display='none';this.nextElementSibling.style.display='block';">
        <svg style="display:none;" viewBox="0 0 328 108"><text x="5" y="82" font-family="Impact,sans-serif" font-size="88" font-weight="900" font-style="italic" fill="#ffad33">ruffle</text></svg>
      </div>
      <div class="g-title">${g.t}</div>
      <div class="g-year">${g.y}</div>`;
    c.onclick = () => launch(g);
    grid.appendChild(c);
  });
  arrow.innerHTML = page === 0 ? "-&gt;" : "&lt;-";
  pNum.textContent = `${page + 1} / 2`;
}

function nextPage() { sfxClick(); page = page === 0 ? 1 : 0; render(); }

function launch(g) {
  if (!window.RufflePlayer) { alert("Loading Ruffle emulator, please try again in 2 seconds!"); return; }
  sfxClick(); inGame = true; stopBGM();
  fadeRun(() => {
    curGame = g; menu.style.display = "none"; setSc.style.display = "none";
    setBtn.style.display = "none"; pBox.style.display = "flex";
    backBtn.style.display = "inline-block"; bBar.style.display = "flex";
    nowLbl.textContent = `${g.t} (${g.y})`;
    wrap.innerHTML = "";
    const p = window.RufflePlayer.newest().createPlayer();
    p.style.width = "100%"; p.style.height = "100%";
    wrap.appendChild(p); p.load(g.f);
  });
}

function restart() { if (curGame) launch(curGame); }

function openSettings() {
  sfxClick(); menu.style.display = "none"; pBox.style.display = "none";
  setBtn.style.display = "none"; setSc.style.display = "flex";
  backBtn.style.display = "inline-block";
}

function showTab(id, el) {
  sfxClick();
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  el.classList.add("active");
  document.getElementById("p-" + id).classList.add("active");
}

function setTheme(bg, card, hov, acc, el) {
  sfxClick();
  const r = document.documentElement.style;
  r.setProperty("--bg", bg); r.setProperty("--card", card);
  r.setProperty("--hover", hov); r.setProperty("--acc", acc);
  document.querySelectorAll(".th-btn").forEach(b => b.classList.remove("sel"));
  el.classList.add("sel");
}

function toggleBGM() {
  bgmOn = !bgmOn;
  document.getElementById("bgm-btn").textContent = bgmOn ? "ON" : "OFF";
  sfxClick();
  if (bgmOn && !inGame) { initAudio(); startBGM(); } else stopBGM();
}

function toggleSFX() {
  sfxOn = !sfxOn;
  document.getElementById("sfx-btn").textContent = sfxOn ? "ON" : "OFF";
  if (sfxOn) sfxClick();
}

function goFull() {
  sfxClick();
  if (!document.fullscreenElement) wrap.requestFullscreen();
  else document.exitFullscreen();
}

function goHome() {
  sfxClick();
  if (document.fullscreenElement) document.exitFullscreen();
  const back = () => {
    curGame = null; inGame = false; wrap.innerHTML = "";
    pBox.style.display = "none"; setSc.style.display = "none";
    backBtn.style.display = "none"; bBar.style.display = "none";
    setBtn.style.display = "inline-block"; menu.style.display = "flex";
    if (bgmOn) { initAudio(); startBGM(); }
  };
  if (inGame) fadeRun(back); else back();
}

render();
