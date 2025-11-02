const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// (optional) simple validation
function isEmail(x){ return /^\S+@\S+\.\S+$/.test(x || '') }

router.post('/register', async (req, res) => {
  const db = req.db;
  const { email, password } = req.body || {};
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ ok:false, message:'Valid email required' });
  if (!password || password.length < 8) return res.status(400).json({ ok:false, message:'Password min 8 chars' });

  try {
    const hash = await bcrypt.hash(password, 10);
    db.prepare("INSERT INTO users (email,password_hash,created_at) VALUES (?,?,datetime('now'))")
  .run(email.toLowerCase(), hash);
    return res.json({ ok:true });
  } catch (e) {
    console.error('REGISTER ERR:', e.code, e.message); // <- important
    // better-sqlite3 unique constraint
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE' || String(e).includes('UNIQUE')) {
      return res.status(409).json({ ok:false, message:'Email already registered' });
    }
    return res.status(500).json({ ok:false, message: e.message }); // temporarily expose message
  }
});

router.post('/login', async (req, res) => {
  const db = req.db;
  const { email, password } = req.body || {};
  const row = db.prepare('SELECT * FROM users WHERE email=?').get((email||'').toLowerCase());
  if (!row) return res.status(401).json({ ok:false, message:'Invalid credentials' });

  const ok = await bcrypt.compare(password || '', row.password_hash);
  if (!ok) return res.status(401).json({ ok:false, message:'Invalid credentials' });

  const token = jwt.sign({ uid: row.id, email: row.email }, process.env.JWT_SECRET, { expiresIn:'7d' });
  res.json({ ok:true, token });
});

module.exports = router;