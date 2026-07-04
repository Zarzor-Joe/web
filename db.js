const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');

function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return fallback;
  }
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function stateFile(userId) {
  return path.join(DATA_DIR, `state_${userId}.json`);
}

// ── Users ──
function getUsers() {
  return readJSON(USERS_FILE, []);
}
function saveUsers(users) {
  writeJSON(USERS_FILE, users);
}
function findUserByUsername(username) {
  return getUsers().find(u => u.username.toLowerCase() === username.toLowerCase());
}
function findUserById(id) {
  return getUsers().find(u => u.id === id);
}
function createUser(user) {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}
function updateUser(id, patch) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return;
  users[idx] = Object.assign(users[idx], patch);
  saveUsers(users);
}

// ── Per-user app state ──
const DEFAULT_STATE = {
  marks: {},
  notes: {},
  todos: [],
  scratchpad: "",
  accent: "#f5a623",
  mode: "dark",
  icons: [
    { name: "YouTube", url: "https://youtube.com", glyph: "▶" },
    { name: "Chrome",  url: "https://google.com/chrome", glyph: "◐" },
    { name: "Gmail",   url: "https://mail.google.com", glyph: "✉" },
    { name: "GitHub",  url: "https://github.com", glyph: "⌨" },
    { name: "Google",  url: "https://google.com", glyph: "⌕" },
    { name: "Netflix", url: "https://netflix.com", glyph: "▣" }
  ],
  pomoWork: 25,
  pomoBreak: 5,
  searchEngineIdx: 0,
  quoteIdx: null,
  collapsed: {},
  phaseCollapsed: {},
  bgImages: [],
  bgSingle: null,
  slideshowOn: false,
  lastVideoUrl: "",
  lastSpotifyUrl: "",
  achievements: []
};

function getState(userId) {
  const file = stateFile(userId);
  if (!fs.existsSync(file)) {
    writeJSON(file, DEFAULT_STATE);
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
  const loaded = readJSON(file, {});
  return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), loaded);
}
function saveState(userId, state) {
  writeJSON(stateFile(userId), state);
}

module.exports = {
  findUserByUsername,
  findUserById,
  createUser,
  updateUser,
  getState,
  saveState,
  DEFAULT_STATE
};
