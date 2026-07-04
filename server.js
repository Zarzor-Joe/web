const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const db = require('./db');
const { ACHIEVEMENTS, computeUnlocked } = require('./achievements');

const SECRET_FILE = path.join(__dirname, 'data', 'secret.txt');
if (!fs.existsSync(SECRET_FILE)) {
  fs.writeFileSync(SECRET_FILE, crypto.randomBytes(48).toString('hex'));
}
const JWT_SECRET = fs.readFileSync(SECRET_FILE, 'utf8').trim();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' })); // background images can be sizable base64
app.use(express.static(path.join(__dirname, 'public')));

function sign(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not authenticated.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    req.username = payload.username;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

// ── Auth routes ──
app.post('/api/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password || username.length < 3 || password.length < 6) {
    return res.status(400).json({ error: 'Username must be 3+ chars and password 6+ chars.' });
  }
  if (db.findUserByUsername(username)) {
    return res.status(409).json({ error: 'That username is already taken.' });
  }
  const id = crypto.randomUUID();
  const passwordHash = bcrypt.hashSync(password, 10);
  const today = new Date().toISOString().slice(0, 10);
  db.createUser({ id, username, passwordHash, createdAt: Date.now(), loginStreak: 1, lastLoginDate: today });
  db.getState(id); // initializes default state file
  const token = sign({ id, username });
  res.json({ token, username });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = db.findUserByUsername(username || '');
  if (!user || !bcrypt.compareSync(password || '', user.passwordHash)) {
    return res.status(401).json({ error: 'Incorrect username or password.' });
  }

  // update login streak
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let streak = user.loginStreak || 1;
  if (user.lastLoginDate === today) {
    // already counted today
  } else if (user.lastLoginDate === yesterday) {
    streak += 1;
  } else {
    streak = 1;
  }
  db.updateUser(user.id, { loginStreak: streak, lastLoginDate: today });

  const token = sign(user);
  res.json({ token, username: user.username });
});

app.get('/api/me', auth, (req, res) => {
  const user = db.findUserById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ username: user.username, loginStreak: user.loginStreak || 1 });
});

// ── State routes ──
app.get('/api/state', auth, (req, res) => {
  const state = db.getState(req.userId);
  res.json({ state, achievementDefs: ACHIEVEMENTS });
});

app.put('/api/state', auth, (req, res) => {
  const incoming = req.body || {};
  const user = db.findUserById(req.userId);
  const current = db.getState(req.userId);
  const merged = Object.assign(current, incoming);

  merged.achievements = computeUnlocked(merged, user ? user.loginStreak : 1);
  db.saveState(req.userId, merged);

  res.json({ ok: true, achievements: merged.achievements });
});

app.get('/api/achievements', auth, (req, res) => {
  const state = db.getState(req.userId);
  res.json({ defs: ACHIEVEMENTS, unlocked: state.achievements || [] });
});

app.listen(PORT, () => {
  console.log(`200-Day Study Calendar running at http://localhost:${PORT}`);
});
