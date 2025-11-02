const { body, validationResult } = require('express-validator');

const registerRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password min 8 chars'),
];

const loginRules = [
  body('email').isEmail(),
  body('password').notEmpty(),
];

function check(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok:false, errors: errors.array() });
  }
  next();
}

module.exports = { registerRules, loginRules, check };