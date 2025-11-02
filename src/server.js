require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const Database = require('better-sqlite3');

const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/order');

const app = express();
const PORT = process.env.PORT || 3000;

// Security / middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root + health
app.get('/', (_req, res) => res.json({ ok: true, msg: 'API up' }));
app.get('/api/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));

// CORS
const allowOrigin = process.env.CORS_ORIGIN || process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:5500'],
  credentials: true
}));  

// Static
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// DB init
const dbPath = path.join(__dirname, '..', 'data.sqlite');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT UNIQUE NOT NULL,
  user_email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  notes TEXT,
  image_path TEXT,
  created_at TEXT NOT NULL
);
`);
console.log('DB file:', dbPath);

// ensure uploads dir
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// mount routes (pass db to each)
app.use('/api/auth', (req, _res, next) => { req.db = db; next(); }, authRoutes);
app.use('/api/orders', (req, _res, next) => { req.db = db; next(); }, orderRoutes);

// error handler
app.use((err, _req, res, _next) => {
  console.error('ERR:', err);
  res.status(err.status || 500).json({ ok: false, message: err.message || 'Server error' });
});

app.listen(PORT, () => console.log(`Server running on ${PORT}`));

app.get('/api/debug/users', (_req, res) => {
  try {
    const rows = db.prepare('SELECT id, email, created_at FROM users ORDER BY id DESC LIMIT 5').all();
    res.json({ ok:true, users: rows });
  } catch (e) {
    res.status(500).json({ ok:false, message: e.message });
  }
});