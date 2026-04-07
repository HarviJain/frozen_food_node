// ============================================================
//  backend/api/contactRoutes.js
//  Public:  GET  /api/contact
//  Admin:   PUT  /api/admin/contact
// ============================================================

const router = require('express').Router();
const auth   = require('../middleware/auth');
const { SiteContact } = require('../database/models');

const ok  = (res, data, msg = 'Success') => res.json({ success: true, message: msg, data });
const err = (res, msg, code = 400) => res.status(code).json({ success: false, error: msg });

// ─── PUBLIC: GET contact info ──────────────────────────────
router.get('/', async (req, res) => {
  let contact = await SiteContact.findOne();
  if (!contact) contact = { address: '', phone: '', email: '', hours: '' };
  ok(res, contact);
});

// ─── ADMIN: GET contact info ───────────────────────────────
router.get('/admin', auth, async (req, res) => {
  let contact = await SiteContact.findOne();
  if (!contact) contact = { address: '', phone: '', email: '', hours: '' };
  ok(res, contact);
});

// ─── ADMIN: PUT update contact info ────────────────────────
router.put('/admin', auth, async (req, res) => {
  const { address, phone, email, hours } = req.body;
  let contact = await SiteContact.findOne();
  if (!contact) contact = new SiteContact();

  if (address !== undefined) contact.address = address.trim();
  if (phone   !== undefined) contact.phone   = phone.trim();
  if (email   !== undefined) contact.email   = email.trim();
  if (hours   !== undefined) contact.hours   = hours.trim();

  await contact.save();
  ok(res, contact, 'Contact info updated');
});

module.exports = router;
