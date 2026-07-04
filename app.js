/* ══════════════════════════════════════════
   200-Day Study Calendar — frontend app.js
══════════════════════════════════════════ */

const TOTAL_DAYS = 200;
const PHASES = [
  { name: "Phase 1", range: "Days 1–50",   start: 1,   end: 50  },
  { name: "Phase 2", range: "Days 51–100", start: 51,  end: 100 },
  { name: "Phase 3", range: "Days 101–150",start: 101, end: 150 },
  { name: "Phase 4", range: "Days 151–200",start: 151, end: 200 },
];

const ENGINES = [
  { label: "G", name: "Google",     build: q => `https://www.google.com/search?q=${encodeURIComponent(q)}` },
  { label: "B", name: "Bing",       build: q => `https://www.bing.com/search?q=${encodeURIComponent(q)}` },
  { label: "D", name: "DuckDuckGo", build: q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}` },
  { label: "Y", name: "YouTube",    build: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` }
];

const QUOTES = [
  "Small steps, repeated daily, outrun big leaps taken once.",
  "Discipline is choosing what you want most over what you want now.",
  "You don't need more time, you need a decision.",
  "Progress is quiet. Keep showing up anyway.",
  "The hardest part of any day is the first five minutes of starting.",
  "Consistency turns effort into skill and skill into confidence.",
  "One cleared day is proof, not luck.",
  "Momentum is built one honest rep at a time.",
  "Rest when you're tired, not when you're bored.",
  "Every expert was once a beginner who kept a schedule.",
  "Track it, and it becomes real. Ignore it, and it stays a wish.",
  "Today only needs today's effort, nothing more.",
  "Slow progress beats fast excuses.",
  "The plan doesn't need to be perfect, just followed.",
  "You are always one focused hour away from momentum."
];

const BADGE_ICONS = {
  first_step: "👣", one_week: "🗓️", quarter_century: "⭐", quarter_mark: "🏅",
  halfway_hero: "🎖️", home_stretch: "🚀", expedition_done: "🏆",
  streak_3: "🔥", streak_7: "🔥", streak_30: "🔥",
  first_todo: "✅", ten_todos: "📋", first_pomo_set: "🍅"
};

let token = localStorage.getItem('studyToken') || null;
let state = null;
let achievementDefs = [];
let unlockedSet = new Set();

/* ══════ API HELPERS ══════ */
async function api(path, opts = {}) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(path, Object.assign({}, opts, { headers }));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

let saveTimer;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveState, 500);
}
async function saveState() {
  if (!state) return;
  try {
    const res = await api('/api/state', { method: 'PUT', body: JSON.stringify(state) });
    handleAchievements(res.achievements || []);
  } catch (e) { console.warn('save failed', e); }
}

/* ══════ ACHIEVEMENTS ══════ */
function handleAchievements(newUnlockedIds) {
  const newlyUnlocked = newUnlockedIds.filter(id => !unlockedSet.has(id));
  unlockedSet = new Set(newUnlockedIds);
  renderBadges(newlyUnlocked);
  newlyUnlocked.forEach((id, i) => setTimeout(() => showUnlockToast(id), i * 1600));
}
function renderBadges(popIds = []) {
  const grid = document.getElementById('badgesGrid');
  grid.innerHTML = '';
  achievementDefs.forEach(a => {
    const unlocked = unlockedSet.has(a.id);
    const tile = document.createElement('div');
    tile.className = 'badge-tile' + (unlocked ? ' unlocked' : '') + (popIds.includes(a.id) ? ' badge-pop' : '');
    tile.title = a.desc;
    tile.innerHTML = `
      <div class="badge-icon">${BADGE_ICONS[a.id] || '🏵️'}</div>
      <div class="badge-name">${a.name}</div>
      <div class="badge-desc">${unlocked ? a.desc : 'Locked'}</div>`;
    grid.appendChild(tile);
  });
}
function showUnlockToast(id) {
  const def = achievementDefs.find(a => a.id === id);
  if (!def) return;
  const toast = document.getElementById('unlockToast');
  document.getElementById('unlockName').textContent = def.name;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3800);
}

/* ══════ AUTH ══════ */
const authScreen = document.getElementById('authScreen');
const dashboard  = document.getElementById('dashboard');
const loginForm    = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginTabBtn    = document.getElementById('loginTabBtn');
const registerTabBtn = document.getElementById('registerTabBtn');

loginTabBtn.addEventListener('click', () => {
  loginTabBtn.classList.add('active'); registerTabBtn.classList.remove('active');
  loginForm.classList.remove('hidden'); registerForm.classList.add('hidden');
});
registerTabBtn.addEventListener('click', () => {
  registerTabBtn.classList.add('active'); loginTabBtn.classList.remove('active');
  registerForm.classList.remove('hidden'); loginForm.classList.add('hidden');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.textContent = '';
  try {
    const data = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    token = data.token;
    localStorage.setItem('studyToken', token);
    await boot();
  } catch (e) { errEl.textContent = e.message; }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('registerUsername').value.trim();
  const password = document.getElementById('registerPassword').value;
  const errEl = document.getElementById('registerError');
  errEl.textContent = '';
  try {
    const data = await api('/api/register', { method: 'POST', body: JSON.stringify({ username, password }) });
    token = data.token;
    localStorage.setItem('studyToken', token);
    await boot();
  } catch (e) { errEl.textContent = e.message; }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  token = null;
  localStorage.removeItem('studyToken');
  dashboard.classList.add('hidden');
  authScreen.classList.remove('hidden');
});

/* ══════ ELEMENTS ══════ */
const bgLayer      = document.getElementById('bgLayer');
const calendarRoot = document.getElementById('calendarRoot');
const gaugeFill    = document.getElementById('gaugeFill');
const gaugeText    = document.getElementById('gaugeText');
const iconsGrid    = document.getElementById('iconsGrid');
const accentPicker = document.getElementById('accentPicker');
const modeBtn      = document.getElementById('modeBtn');

/* ══════ THEME / BACKGROUND ══════ */
function applyTheme() {
  document.documentElement.style.setProperty('--accent', state.accent);
  accentPicker.value = state.accent;
  document.body.classList.toggle('light-mode', state.mode === 'light');
  modeBtn.textContent = state.mode === 'light' ? '☾ Dark' : '☀ Light';
}
let slideshowInterval = null;
function applyBackground() {
  const img = state.bgImages.length ? state.bgImages[0] : state.bgSingle;
  bgLayer.style.backgroundImage = img ? `url("${img}")` : '';
}
function startSlideshow() {
  stopSlideshow();
  if (state.bgImages.length < 2) return;
  let i = 0;
  slideshowInterval = setInterval(() => {
    i = (i + 1) % state.bgImages.length;
    bgLayer.style.backgroundImage = `url("${state.bgImages[i]}")`;
  }, 8000);
}
function stopSlideshow() { if (slideshowInterval) clearInterval(slideshowInterval); slideshowInterval = null; }
function refreshSlideshowBtn() {
  const btn = document.getElementById('slideshowBtn');
  btn.textContent = state.slideshowOn ? 'Slideshow: On' : 'Slideshow: Off';
  btn.classList.toggle('active-toggle', state.slideshowOn);
}

document.getElementById('uploadBtn').addEventListener('click', () => document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let remaining = files.length;
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      state.bgImages.push(ev.target.result);
      remaining--;
      if (remaining === 0) {
        state.bgSingle = null;
        applyBackground();
        if (state.slideshowOn) startSlideshow();
        scheduleSave();
      }
    };
    reader.readAsDataURL(file);
  });
});
document.getElementById('urlBtn').addEventListener('click', () => {
  const url = document.getElementById('urlInput').value.trim();
  if (!url) return;
  state.bgSingle = url; state.bgImages = [];
  stopSlideshow(); state.slideshowOn = false;
  refreshSlideshowBtn(); applyBackground(); scheduleSave();
});
document.getElementById('clearBgBtn').addEventListener('click', () => {
  state.bgImages = []; state.bgSingle = null;
  stopSlideshow(); state.slideshowOn = false;
  refreshSlideshowBtn(); applyBackground(); scheduleSave();
});
document.getElementById('slideshowBtn').addEventListener('click', () => {
  if (state.bgImages.length < 2) { alert('Upload at least 2 background images to start a slideshow.'); return; }
  state.slideshowOn = !state.slideshowOn;
  refreshSlideshowBtn();
  if (state.slideshowOn) startSlideshow(); else stopSlideshow();
  scheduleSave();
});
accentPicker.addEventListener('input', (e) => { state.accent = e.target.value; applyTheme(); scheduleSave(); });
modeBtn.addEventListener('click', () => { state.mode = state.mode === 'light' ? 'dark' : 'light'; applyTheme(); scheduleSave(); });

/* ══════ CALENDAR ══════ */
function iconFor(s) { if (s == 1) return '···'; if (s == 2) return '✓'; return ''; }
function updateGauge() {
  const cleared = Object.values(state.marks).filter(v => v === 2).length;
  gaugeFill.style.width = Math.round((cleared / TOTAL_DAYS) * 100) + '%';
  gaugeText.textContent = `${cleared} / ${TOTAL_DAYS} cleared`;
}
function buildCalendar() {
  calendarRoot.innerHTML = '';
  PHASES.forEach(phase => {
    const section = document.createElement('div');
    section.className = 'cal-phase';
    if (state.phaseCollapsed[phase.name]) section.classList.add('collapsed');

    const banner = document.createElement('div');
    banner.className = 'cal-phase-banner';
    banner.innerHTML = `<h2>${phase.name}</h2><span class="range">${phase.range}</span><span class="cal-phase-toggle">▾</span>`;
    banner.addEventListener('click', () => {
      const collapsed = section.classList.toggle('collapsed');
      state.phaseCollapsed[phase.name] = collapsed;
      scheduleSave();
    });
    section.appendChild(banner);

    const collapseWrap = document.createElement('div');
    collapseWrap.className = 'cal-phase-collapse';
    const inner = document.createElement('div');
    inner.className = 'cal-phase-inner';
    const grid = document.createElement('div');
    grid.className = 'day-grid';

    for (let d = phase.start; d <= phase.end; d++) {
      const card = document.createElement('div');
      card.className = 'day-card';
      card.dataset.state = state.marks[d] || 0;

      const head = document.createElement('div');
      head.className = 'day-card-head';
      head.innerHTML = `<span class="num">Day ${d}</span><span class="icon">${iconFor(state.marks[d] || 0)}</span>`;
      head.addEventListener('click', () => {
        const next = ((state.marks[d] || 0) + 1) % 3;
        state.marks[d] = next;
        card.dataset.state = next;
        head.querySelector('.icon').textContent = iconFor(next);
        updateGauge();
        scheduleSave();
      });
      card.appendChild(head);

      const note = document.createElement('textarea');
      note.className = 'day-note';
      note.placeholder = `Notes for day ${d}...`;
      note.value = state.notes[d] || '';
      let noteTimer;
      note.addEventListener('input', () => {
        state.notes[d] = note.value;
        clearTimeout(noteTimer);
        noteTimer = setTimeout(scheduleSave, 500);
      });
      card.appendChild(note);

      grid.appendChild(card);
    }
    inner.appendChild(grid);
    collapseWrap.appendChild(inner);
    section.appendChild(collapseWrap);
    calendarRoot.appendChild(section);
  });
  updateGauge();
}
document.getElementById('clearMarksBtn').addEventListener('click', () => {
  if (!confirm('Clear all 200 day marks and notes? This cannot be undone.')) return;
  state.marks = {}; state.notes = {};
  scheduleSave();
  buildCalendar();
});

/* ══════ COLLAPSIBLE WIDGETS ══════ */
function applyCollapsedStates() {
  document.querySelectorAll('.panel[data-widget]').forEach(panel => {
    panel.classList.toggle('collapsed', !!state.collapsed[panel.dataset.widget]);
  });
}
function wireCollapseToggles() {
  document.querySelectorAll('.panel[data-widget] > .panel-head > .panel-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = btn.closest('.panel');
      const key = panel.dataset.widget;
      const collapsed = panel.classList.toggle('collapsed');
      state.collapsed[key] = collapsed;
      scheduleSave();
    });
  });
}
document.getElementById('collapseAllBtn').addEventListener('click', () => {
  document.querySelectorAll('.panel[data-widget]').forEach(panel => {
    panel.classList.add('collapsed');
    state.collapsed[panel.dataset.widget] = true;
  });
  scheduleSave();
});
document.getElementById('expandAllBtn').addEventListener('click', () => {
  document.querySelectorAll('.panel[data-widget]').forEach(panel => {
    panel.classList.remove('collapsed');
    state.collapsed[panel.dataset.widget] = false;
  });
  scheduleSave();
});

/* ══════ QUICK LINK ICONS ══════ */
function buildIcons() {
  iconsGrid.innerHTML = '';
  state.icons.forEach((icon, idx) => {
    const tile = document.createElement('a');
    tile.className = 'icon-tile';
    tile.href = icon.url; tile.target = '_blank'; tile.rel = 'noopener noreferrer';
    tile.innerHTML = `
      <span class="icon-edit" data-idx="${idx}">✎</span>
      <span class="icon-remove" data-idx="${idx}">✕</span>
      <span class="icon-circle">${icon.glyph || icon.name.charAt(0).toUpperCase()}</span>
      <span class="icon-name">${icon.name}</span>`;
    tile.querySelector('.icon-remove').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      state.icons.splice(idx, 1); buildIcons(); scheduleSave();
    });
    tile.querySelector('.icon-edit').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const newName = prompt('Edit name:', icon.name);
      if (newName === null) return;
      let newUrl = prompt('Edit URL:', icon.url);
      if (newUrl === null) return;
      if (!/^https?:\/\//i.test(newUrl)) newUrl = 'https://' + newUrl;
      state.icons[idx] = { name: newName, url: newUrl, glyph: newName.charAt(0).toUpperCase() };
      buildIcons(); scheduleSave();
    });
    iconsGrid.appendChild(tile);
  });
  const addTile = document.createElement('div');
  addTile.className = 'icon-tile add-tile';
  addTile.innerHTML = `<span class="icon-circle">+</span><span class="icon-name">Add link</span>`;
  addTile.addEventListener('click', () => {
    const name = prompt('Name for this shortcut (e.g. Spotify):');
    if (!name) return;
    let url = prompt('URL (e.g. https://spotify.com):');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    state.icons.push({ name, url, glyph: name.charAt(0).toUpperCase() });
    buildIcons(); scheduleSave();
  });
  iconsGrid.appendChild(addTile);
}

/* ══════ SEARCH ══════ */
const engineToggle = document.getElementById('engineToggle');
function applyEngineLabel() {
  engineToggle.textContent = ENGINES[state.searchEngineIdx].label;
  engineToggle.title = `Switch search engine (currently ${ENGINES[state.searchEngineIdx].name})`;
}
engineToggle.addEventListener('click', () => {
  state.searchEngineIdx = (state.searchEngineIdx + 1) % ENGINES.length;
  applyEngineLabel(); scheduleSave();
});
document.getElementById('searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = document.getElementById('searchInput').value.trim();
  if (!q) return;
  window.open(ENGINES[state.searchEngineIdx].build(q), '_blank');
});

/* ══════ DAILY QUOTE ══════ */
function dayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}
function showQuote(idx) {
  state.quoteIdx = idx;
  document.getElementById('quoteText').textContent = `"${QUOTES[idx]}"`;
}
document.getElementById('quoteShuffleBtn').addEventListener('click', () => {
  let idx;
  do { idx = Math.floor(Math.random() * QUOTES.length); } while (idx === state.quoteIdx && QUOTES.length > 1);
  showQuote(idx); scheduleSave();
});

/* ══════ TO-DO LIST ══════ */
const todoList = document.getElementById('todoList');
function buildTodos() {
  todoList.innerHTML = '';
  state.todos.forEach((todo, idx) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');
    li.innerHTML = `
      <input type="checkbox" ${todo.done ? 'checked' : ''}>
      <span class="todo-text">${todo.text}</span>
      <button class="todo-del">✕</button>`;
    li.querySelector('input').addEventListener('change', (e) => {
      state.todos[idx].done = e.target.checked;
      buildTodos(); scheduleSave();
    });
    li.querySelector('.todo-del').addEventListener('click', () => {
      state.todos.splice(idx, 1);
      buildTodos(); scheduleSave();
    });
    todoList.appendChild(li);
  });
}
document.getElementById('todoForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('todoInput');
  const text = input.value.trim();
  if (!text) return;
  state.todos.push({ text, done: false });
  input.value = '';
  buildTodos(); scheduleSave();
});

/* ══════ POMODORO ══════ */
const pomoModeEl = document.getElementById('pomoMode');
const pomoTimeEl = document.getElementById('pomoTime');
const pomoWorkInput  = document.getElementById('pomoWorkInput');
const pomoBreakInput = document.getElementById('pomoBreakInput');
let pomoSecondsLeft = 25 * 60, pomoRunning = false, pomoOnBreak = false, pomoInterval = null;

function pomoFormat(s) { const m = String(Math.floor(s/60)).padStart(2,'0'); const sec = String(s%60).padStart(2,'0'); return `${m}:${sec}`; }
function pomoRender() { pomoTimeEl.textContent = pomoFormat(Math.max(0, pomoSecondsLeft)); pomoModeEl.textContent = pomoOnBreak ? 'BREAK' : 'FOCUS'; }
function pomoBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.frequency.value = 660; osc.connect(gain); gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.start(); osc.stop(ctx.currentTime + 0.35);
  } catch (e) {}
}
function pomoTick() {
  pomoSecondsLeft--;
  if (pomoSecondsLeft <= 0) {
    pomoBeep();
    pomoOnBreak = !pomoOnBreak;
    pomoSecondsLeft = (pomoOnBreak ? state.pomoBreak : state.pomoWork) * 60;
  }
  pomoRender();
}
document.getElementById('pomoStartBtn').addEventListener('click', () => {
  if (pomoRunning) return;
  pomoRunning = true;
  pomoInterval = setInterval(pomoTick, 1000);
});
document.getElementById('pomoPauseBtn').addEventListener('click', () => { pomoRunning = false; clearInterval(pomoInterval); });
document.getElementById('pomoResetBtn').addEventListener('click', () => {
  pomoRunning = false; pomoOnBreak = false; clearInterval(pomoInterval);
  pomoSecondsLeft = state.pomoWork * 60; pomoRender();
});
pomoWorkInput.addEventListener('change', (e) => {
  state.pomoWork = Math.max(1, parseInt(e.target.value) || 25);
  if (!pomoOnBreak && !pomoRunning) pomoSecondsLeft = state.pomoWork * 60;
  pomoRender(); scheduleSave();
});
pomoBreakInput.addEventListener('change', (e) => {
  state.pomoBreak = Math.max(1, parseInt(e.target.value) || 5);
  if (pomoOnBreak && !pomoRunning) pomoSecondsLeft = state.pomoBreak * 60;
  pomoRender(); scheduleSave();
});

/* ══════ WEATHER ══════ */
const WEATHER_CODES = {
  0:"Clear sky",1:"Mostly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Freezing fog",
  51:"Light drizzle",53:"Drizzle",55:"Dense drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",
  71:"Light snow",73:"Snow",75:"Heavy snow",80:"Rain showers",81:"Rain showers",82:"Violent showers",
  95:"Thunderstorm",96:"Thunderstorm w/ hail",99:"Severe thunderstorm"
};
function weatherDesc(code) { return WEATHER_CODES[code] || "Weather unknown"; }
async function fetchWeather(lat, lon) {
  const weatherBody = document.getElementById('weatherBody');
  weatherBody.innerHTML = `<span class="weather-desc">Loading...</span>`;
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`);
    const data = await res.json();
    const cw = data.current_weather;
    let place = "Your location";
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&count=1`);
      const geoData = await geoRes.json();
      if (geoData.results && geoData.results[0]) place = `${geoData.results[0].name}${geoData.results[0].country_code ? ', ' + geoData.results[0].country_code : ''}`;
    } catch (e) {}
    weatherBody.innerHTML = `
      <div class="weather-temp">${Math.round(cw.temperature)}°C</div>
      <div class="weather-desc">${weatherDesc(cw.weathercode)} · wind ${Math.round(cw.windspeed)} km/h</div>
      <div class="weather-place">${place}</div>`;
  } catch (e) {
    weatherBody.innerHTML = `<span class="weather-desc">Couldn't load weather.</span>`;
  }
}
document.getElementById('weatherLocBtn').addEventListener('click', () => {
  if (!navigator.geolocation) { document.getElementById('weatherBody').innerHTML = `<span class="weather-desc">Geolocation not supported.</span>`; return; }
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
    () => { document.getElementById('weatherBody').innerHTML = `<span class="weather-desc">Location permission denied.</span>`; }
  );
});

/* ══════ SCRATCHPAD ══════ */
const scratchpadEl = document.getElementById('scratchpad');
let scratchTimer;
scratchpadEl.addEventListener('input', () => {
  state.scratchpad = scratchpadEl.value;
  clearTimeout(scratchTimer);
  scratchTimer = setTimeout(scheduleSave, 600);
});

/* ══════ CLOCK ══════ */
function tickClock() {
  const now = new Date();
  document.getElementById('clockTime').textContent =
    `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
  document.getElementById('clockDate').textContent =
    now.toLocaleDateString(undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric' }).toUpperCase();
}

/* ══════ STOPWATCH ══════ */
const swTimeEl = document.getElementById('swTime');
let swElapsed = 0, swStartedAt = null, swInterval = null;
function formatSw(ms) {
  const t = Math.floor(ms);
  return `${String(Math.floor(t/3600000)).padStart(2,'0')}:${String(Math.floor((t%3600000)/60000)).padStart(2,'0')}:${String(Math.floor((t%60000)/1000)).padStart(2,'0')}.${Math.floor((t%1000)/100)}`;
}
function renderSw() { swTimeEl.textContent = formatSw(swStartedAt ? swElapsed + (Date.now() - swStartedAt) : swElapsed); }
document.getElementById('swStartBtn').addEventListener('click', () => { if (swStartedAt) return; swStartedAt = Date.now(); swInterval = setInterval(renderSw, 100); });
document.getElementById('swPauseBtn').addEventListener('click', () => { if (!swStartedAt) return; swElapsed += Date.now() - swStartedAt; swStartedAt = null; clearInterval(swInterval); renderSw(); });
document.getElementById('swResetBtn').addEventListener('click', () => { swElapsed = 0; swStartedAt = null; clearInterval(swInterval); renderSw(); });

/* ══════ VIDEO PLAYER ══════ */
function youTubeId(url) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}
function loadVideo(url) {
  const frame = document.getElementById('videoFrame');
  if (!url) { frame.innerHTML = `<span class="media-placeholder">No video loaded</span>`; return; }
  const ytId = youTubeId(url);
  frame.innerHTML = ytId
    ? `<iframe src="https://www.youtube.com/embed/${ytId}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
    : `<video src="${url}" controls></video>`;
}
document.getElementById('videoLoadBtn').addEventListener('click', () => {
  const url = document.getElementById('videoUrlInput').value.trim();
  if (!url) return;
  state.lastVideoUrl = url; loadVideo(url); scheduleSave();
});

/* ══════ SPOTIFY PLAYER ══════ */
function spotifyEmbedUrl(url) {
  try {
    const u = new URL(url);
    if (!u.hostname.includes('spotify.com')) return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return `https://open.spotify.com/embed/${parts[0]}/${parts[1]}`;
  } catch { return null; }
}
function loadSpotify(url) {
  const frame = document.getElementById('spotifyFrame');
  const embed = spotifyEmbedUrl(url);
  if (!embed) { frame.innerHTML = `<span class="media-placeholder">Paste a valid open.spotify.com link</span>`; return; }
  frame.innerHTML = `<iframe src="${embed}" allow="encrypted-media; autoplay; clipboard-write; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
}
document.getElementById('spotifyLoadBtn').addEventListener('click', () => {
  const url = document.getElementById('spotifyUrlInput').value.trim();
  if (!url) return;
  state.lastSpotifyUrl = url; loadSpotify(url); scheduleSave();
});

/* ══════ BOOT ══════ */
let clockIntervalId, meIntervalId;

async function boot() {
  try {
    const [meData, stateData] = await Promise.all([api('/api/me'), api('/api/state')]);
    state = stateData.state;
    achievementDefs = stateData.achievementDefs;
    unlockedSet = new Set(state.achievements || []);

    document.getElementById('userNameLabel').textContent = meData.username;
    document.getElementById('streakLabel').textContent = meData.loginStreak;

    authScreen.classList.add('hidden');
    dashboard.classList.remove('hidden');

    applyTheme();
    applyBackground();
    refreshSlideshowBtn();
    if (state.slideshowOn) startSlideshow();

    buildCalendar();
    buildIcons();
    buildTodos();
    applyEngineLabel();
    applyCollapsedStates();
    wireCollapseToggles();
    renderBadges();

    const idx = (state.quoteIdx !== null && state.quoteIdx < QUOTES.length) ? state.quoteIdx : (dayOfYear() % QUOTES.length);
    showQuote(idx);

    pomoWorkInput.value = state.pomoWork;
    pomoBreakInput.value = state.pomoBreak;
    pomoSecondsLeft = state.pomoWork * 60;
    pomoRender();

    scratchpadEl.value = state.scratchpad || '';

    if (state.lastVideoUrl) { document.getElementById('videoUrlInput').value = state.lastVideoUrl; loadVideo(state.lastVideoUrl); }
    if (state.lastSpotifyUrl) { document.getElementById('spotifyUrlInput').value = state.lastSpotifyUrl; loadSpotify(state.lastSpotifyUrl); }

    clearInterval(clockIntervalId);
    tickClock();
    clockIntervalId = setInterval(tickClock, 1000);
  } catch (e) {
    console.warn('Boot failed, returning to login', e);
    token = null;
    localStorage.removeItem('studyToken');
    dashboard.classList.add('hidden');
    authScreen.classList.remove('hidden');
  }
}

if (token) boot();
