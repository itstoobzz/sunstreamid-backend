const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { sendMail } = require('../mailer'); // EMAIL_TEST_MODE aware

// ---------- Upload dir ensure ----------
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// ---------- Multer (image only, 6MB limit) ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) =>
      cb(null, `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`)
  }),
  fileFilter: (_req, file, cb) =>
    file.mimetype.startsWith('image/')
      ? cb(null, true)
      : cb(new Error('Only image files allowed')),
  limits: { fileSize: 6 * 1024 * 1024 }
});

// ---------- Helpers ----------
function genOrderCode() {
  const d = new Date();
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  const rnd = Math.random().toString(36).slice(2,7).toUpperCase();
  return `ORD-${y}${m}${day}-${rnd}`;
}
function waLink(orderCode) {
  const e164 = (process.env.ADMIN_WHATSAPP_E164 || '').replace('+','');
  return `https://wa.me/${e164}?text=${encodeURIComponent('Hello, I placed order ' + orderCode)}`;
}
function userEmail({ orderCode, name }) {
  const subject = `Order Confirmation — ${orderCode}`;
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:auto;padding:16px;background:#fff;color:#111">
      <h2 style="margin:0 0 8px">Thanks, ${name || 'Customer'}!</h2>
      <p>We received your order.</p>
      <p><b>Order Number:</b> ${orderCode}</p>
      <p>Continue with us on WhatsApp: <a href="${waLink(orderCode)}">Open WhatsApp</a></p>
    </div>`;
  const text = `We received your order.\nOrder: ${orderCode}\nWhatsApp: ${waLink(orderCode)}`;
  return { subject, html, text };
}
function adminEmail({ orderCode, fields, imageUrl }) {
  const subject = `New Order — ${orderCode}`;
  const rows = Object.entries(fields).map(([k,v]) =>
    `<tr><td style="padding:6px 10px;border:1px solid #eee;background:#fafafa;width:140px"><b>${k}</b></td>
         <td style="padding:6px 10px;border:1px solid #eee">${v||''}</td></tr>`).join('');
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:720px;margin:auto;padding:16px;background:#fff;color:#111">
      <h2 style="margin:0 0 10px">New Order: ${orderCode}</h2>
      <table style="border-collapse:collapse;width:100%">${rows}</table>
      ${imageUrl ? `<p style="margin-top:12px">Image: <a href="${imageUrl}">${imageUrl}</a></p>` : ''}
    </div>`;
  const text = `New order ${orderCode}\n${Object.entries(fields).map(([k,v])=>`${k}: ${v}`).join('\n')}\n${imageUrl?`Image: ${imageUrl}`:''}`;
  return { subject, html, text };``
}

// ---------- Routes ----------

// sanity
router.get('/ping', (_req, res) => res.json({ pong:true }));

// create order
router.post('/', upload.single('image'), async (req, res) => {
  const db = req.db;
  try {
    const { fullName, email, phone, notes } = req.body || {};
    if (!email || !/^\S+@\S+\.\S+$/.test(email))
      return res.status(400).json({ ok:false, message:'Valid customer email required' });

    const orderCode = genOrderCode();
    const imagePath = req.file ? `/uploads/${path.basename(req.file.path)}` : null;

    // Insert into DB (note: datetime('now') MUST be single quotes)
    db.prepare(`INSERT INTO orders (order_code,user_email,full_name,phone,notes,image_path,created_at)
                VALUES (?,?,?,?,?,?,datetime('now'))`)
      .run(orderCode, email.toLowerCase(), fullName||'', phone||'', notes||'', imagePath);

    // Build absolute image URL for admin email
    const base = process.env.BASE_URL || process.env.FRONTEND_ORIGIN || `http://localhost:${process.env.PORT || 3000}`;
    const imageUrl = imagePath ? (base + imagePath) : null;

    // Emails (respects EMAIL_TEST_MODE)
    const cu = userEmail({ orderCode, name: fullName });
    await sendMail({ to: email, subject: cu.subject, text: cu.text, html: cu.html });

    const ad = adminEmail({ orderCode, fields: { fullName, email, phone, notes }, imageUrl });
    await sendMail({ to: process.env.ADMIN_EMAIL, subject: ad.subject, text: ad.text, html: ad.html });

    res.json({ ok:true, orderCode, whatsappLink: waLink(orderCode) });
  } catch (e) {
    console.error('ORDER CREATE ERR:', e.message);
    res.status(500).json({ ok:false, message:'Server error' });
  }
});

module.exports = router;