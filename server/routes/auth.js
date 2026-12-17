const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { User } = require('../models');
const auth = require('../middleware/auth');
const { wrap } = require('../utils/helpers');

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Try again in 15 minutes.' } });

router.post('/login', loginLimiter, wrap(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const password = String(req.body.password || '');
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Wrong email or password' });
  const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { email: user.email, name: user.name } });
}));

router.get('/me', auth, wrap(async (req, res) => {
  const user = await User.findById(req.user.id).select('email name');
  if (!user) return res.status(401).json({ message: 'Account not found' });
  res.json({ user });
}));

router.put('/password', auth, wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || String(newPassword).length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
  const user = await User.findById(req.user.id);
  if (!user || !(await bcrypt.compare(String(currentPassword || ''), user.password))) return res.status(400).json({ message: 'Current password is wrong' });
  user.password = await bcrypt.hash(String(newPassword), 12);
  await user.save();
  res.json({ message: 'Password updated' });
}));

module.exports = router;
