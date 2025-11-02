const nodemailer = require('nodemailer');

const TEST_MODE = String(process.env.EMAIL_TEST_MODE || '').toLowerCase() === 'true';

async function getTransporter() {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false, // STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporter.verify();
  return transporter;
}

async function sendMail({ to, subject, html, text, from }) {
  if (TEST_MODE) {
    console.log('[EMAIL_TEST_MODE] (no real send):', { to, subject });
    return { messageId: 'dry-run', accepted: [to] };
  }
  const transporter = await getTransporter();
  return transporter.sendMail({
    from: from || process.env.FROM_EMAIL,
    to, subject, html, text
  });
}

module.exports = { sendMail, TEST_MODE };