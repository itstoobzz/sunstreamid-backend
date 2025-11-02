const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const a = req.headers.authorization || '';
  const token = a.startsWith('Bearer ') ? a.slice(7) : null;
  if (!token) return res.status(401).json({ ok:false, message:'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ ok:false, message:'Invalid token' });
  }
}

module.exports = { requireAuth };