// ============================================================
//  backend/api/authRoutes.js
//  Admin authentication routes
//  POST /api/auth/login
//  POST /api/auth/logout
//  POST /api/auth/change-password
// ============================================================

const router    = require('express').Router();
const bcrypt    = require('bcryptjs');
const jwt       = require('jsonwebtoken');
const auth      = require('../middleware/auth');
const { AdminUser } = require('../database/models');

/* ── helper ── */
const ok  = (res, data, msg = 'Success') => res.json({ success: true, message: msg, data });
const err = (res, msg, code = 400) => res.status(code).json({ success: false, error: msg });

// ─── POST /api/auth/login ───────────────────────────────────
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return err(res, 'Username and password required');

  const user = await AdminUser.findOne({ username: username.toLowerCase().trim() });
  if (!user) return err(res, 'Invalid credentials', 401);

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return err(res, 'Invalid credentials', 401);

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );

  ok(res, { token, username: user.username }, 'Login successful');
});

// ─── POST /api/auth/logout ──────────────────────────────────
// JWT is stateless — client just discards the token
router.post('/logout', auth, (req, res) => {
  ok(res, null, 'Logged out successfully');
});

// ─── POST /api/auth/change-password ────────────────────────
router.post('/change-password', auth, async (req, res) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password)
    return err(res, 'Both current and new password are required');
  if (new_password.length < 6)
    return err(res, 'New password must be at least 6 characters');

  const user = await AdminUser.findById(req.admin.id);
  if (!user) return err(res, 'User not found', 404);

  const match = await bcrypt.compare(current_password, user.passwordHash);
  if (!match) return err(res, 'Current password is incorrect');

  user.passwordHash = await bcrypt.hash(new_password, 10);
  await user.save();

  ok(res, null, 'Password updated successfully');
});

module.exports = router;
