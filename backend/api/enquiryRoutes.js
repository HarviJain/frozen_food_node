// // ============================================================
// //  backend/api/enquiryRoutes.js
// //  Public:  POST /api/enquiry
// //  Admin:   GET|PUT|DELETE /api/admin/enquiries
// // ============================================================

// const router = require('express').Router();
// const auth   = require('../middleware/auth');
// const { Enquiry } = require('../database/models');

// const ok  = (res, data, msg = 'Success') => res.json({ success: true, message: msg, data });
// const err = (res, msg, code = 400) => res.status(code).json({ success: false, error: msg });

// const toDTO = (e) => ({
//   _id:          e._id,
//   id:           e._id,
//   name:         e.name,
//   company:      e.company,
//   phone:        e.phone,
//   email:        e.email,
//   business_type:e.businessType,
//   message:      e.message,
//   seen:         e.seen,
//   date:         e.createdAt,
// });

// // ─── PUBLIC: Submit enquiry ────────────────────────────────
// router.post('/', async (req, res) => {
//   const { name, company, phone, email = '', business_type = '', message = '' } = req.body;
//   if (!name || !company || !phone)
//     return err(res, 'name, company and phone are required');

//   const enq = await Enquiry.create({
//     name:         name.trim(),
//     company:      company.trim(),
//     phone:        phone.trim(),
//     email:        email.trim(),
//     businessType: business_type.trim(),
//     message:      message.trim(),
//   });

//   ok(res, toDTO(enq), 'Enquiry submitted successfully');
// });

// // ─── ADMIN: GET all enquiries ──────────────────────────────
// router.get('/admin', auth, async (req, res) => {
//   const enqs = await Enquiry.find().sort({ createdAt: -1 });
//   ok(res, enqs.map(toDTO));
// });

// // ─── ADMIN: Mark one as seen ───────────────────────────────
// router.put('/admin/:id/seen', auth, async (req, res) => {
//   const e = await Enquiry.findByIdAndUpdate(req.params.id, { seen: true }, { new: true });
//   if (!e) return err(res, 'Enquiry not found', 404);
//   ok(res, toDTO(e), 'Marked as read');
// });

// // ─── ADMIN: Mark all as seen ───────────────────────────────
// router.put('/admin/mark-all-seen', auth, async (req, res) => {
//   await Enquiry.updateMany({ seen: false }, { seen: true });
//   ok(res, null, 'All enquiries marked as read');
// });

// // ─── ADMIN: Delete one enquiry ─────────────────────────────
// router.delete('/admin/:id', auth, async (req, res) => {
//   const e = await Enquiry.findByIdAndDelete(req.params.id);
//   if (!e) return err(res, 'Enquiry not found', 404);
//   ok(res, null, 'Enquiry deleted');
// });

// // ─── ADMIN: Delete all enquiries ───────────────────────────
// router.delete('/admin/all', auth, async (req, res) => {
//   await Enquiry.deleteMany({});
//   ok(res, null, 'All enquiries cleared');
// });

// // ─── ADMIN: Stats ──────────────────────────────────────────
// router.get('/admin/stats', auth, async (req, res) => {
//   const { Product, Category } = require('../database/models');
//   const [totalProducts, totalCats, totalEnq, newEnq] = await Promise.all([
//     Product.countDocuments({ active: true }),
//     Category.countDocuments({ active: true }),
//     Enquiry.countDocuments(),
//     Enquiry.countDocuments({ seen: false }),
//   ]);
//   ok(res, { totalProducts, totalCats, totalEnquiries: totalEnq, newEnquiries: newEnq });
// });

// module.exports = router;



// ============================================================
//  backend/api/enquiryRoutes.js
//
//  When a new B2B enquiry is submitted via the website:
//    1. Saved to MongoDB  (always)
//    2. Email sent to admin (food@abhyuday.in)  (best-effort)
//    3. Auto-reply sent to customer if they gave email
//
//  FILES CHANGED: enquiryRoutes.js + .env  (only these two)
// ============================================================

const router    = require('express').Router();
const nodemailer = require('nodemailer');
const auth      = require('../middleware/auth');
const { Enquiry } = require('../database/models');

const ok  = (res, data, msg = 'Success') => res.json({ success: true, message: msg, data });
const err = (res, msg, code = 400) => res.status(code).json({ success: false, error: msg });

const toDTO = (e) => ({
  _id: e._id, id: e._id, name: e.name, company: e.company,
  phone: e.phone, email: e.email, business_type: e.businessType,
  message: e.message, seen: e.seen, date: e.createdAt,
});

// ── NODEMAILER TRANSPORTER ──────────────────────────────────
const createTransporter = () => nodemailer.createTransport({
  host:   process.env.MAIL_HOST   || 'smtp.hostinger.com',
  port:   parseInt(process.env.MAIL_PORT || '465'),
  secure: process.env.MAIL_SECURE === 'true',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  tls: { rejectUnauthorized: false },
});

// ── ADMIN NOTIFICATION EMAIL ────────────────────────────────
const buildAdminEmail = (enq) => ({
  from:    '"Abhyuday Foods Website" <' + process.env.MAIL_USER + '>',
  to:      process.env.ADMIN_NOTIFY_EMAIL || process.env.MAIL_USER,
  subject: 'New B2B Enquiry from ' + enq.name + ' — ' + enq.company,
  html: `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f5f0e8;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e8;padding:32px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFDF8;border-radius:20px;overflow:hidden;box-shadow:0 8px 40px rgba(28,18,8,.12);">
<tr><td style="background:linear-gradient(135deg,#3B2A14,#C0541A);padding:28px 36px;">
  <h1 style="margin:0;font-family:Georgia,serif;font-size:24px;color:#fff;">&#128276; New B2B Enquiry</h1>
  <p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,.65);">Received via Abhyuday Foods website</p>
</td></tr>
<tr><td style="background:#fef3c7;border-left:4px solid #E8930A;padding:12px 36px;">
  <p style="margin:0;font-size:13px;color:#92400e;font-weight:600;">&#9889; A new customer is interested in your products. Respond within 24 hours.</p>
</td></tr>
<tr><td style="padding:28px 36px 0;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td style="padding-bottom:12px;"><table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="140" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#9a8a75;font-weight:600;padding:10px 12px;background:#FAF5EC;border-radius:8px 0 0 8px;vertical-align:top;">Name</td>
      <td style="font-size:14px;font-weight:600;color:#1C1208;padding:10px 14px;background:#F0E8D4;border-radius:0 8px 8px 0;">${enq.name}</td>
    </tr></table></td></tr>
    <tr><td style="padding-bottom:12px;"><table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="140" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#9a8a75;font-weight:600;padding:10px 12px;background:#FAF5EC;border-radius:8px 0 0 8px;">Company</td>
      <td style="font-size:14px;font-weight:600;color:#1C1208;padding:10px 14px;background:#F0E8D4;border-radius:0 8px 8px 0;">${enq.company}</td>
    </tr></table></td></tr>
    <tr><td style="padding-bottom:12px;"><table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="140" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#9a8a75;font-weight:600;padding:10px 12px;background:#FAF5EC;border-radius:8px 0 0 8px;">Phone</td>
      <td style="font-size:14px;font-weight:600;color:#1C1208;padding:10px 14px;background:#F0E8D4;border-radius:0 8px 8px 0;">${enq.phone}</td>
    </tr></table></td></tr>
    <tr><td style="padding-bottom:12px;"><table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="140" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#9a8a75;font-weight:600;padding:10px 12px;background:#FAF5EC;border-radius:8px 0 0 8px;">Email</td>
      <td style="font-size:14px;font-weight:600;color:#1C1208;padding:10px 14px;background:#F0E8D4;border-radius:0 8px 8px 0;">${enq.email || '—'}</td>
    </tr></table></td></tr>
    <tr><td style="padding-bottom:12px;"><table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="140" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#9a8a75;font-weight:600;padding:10px 12px;background:#FAF5EC;border-radius:8px 0 0 8px;">Business</td>
      <td style="font-size:14px;font-weight:600;color:#1C1208;padding:10px 14px;background:#F0E8D4;border-radius:0 8px 8px 0;">${enq.businessType || '—'}</td>
    </tr></table></td></tr>
  </table>
  <h3 style="margin:20px 0 10px;font-family:Georgia,serif;font-size:17px;color:#3B2A14;">Message</h3>
  <div style="background:#FAF5EC;border-left:4px solid #C0541A;border-radius:0 10px 10px 0;padding:14px 18px;font-size:14px;color:#3B2A14;line-height:1.75;">
    ${enq.message ? enq.message.replace(/\n/g, '<br>') : '<em style="color:#9a8a75">No message provided.</em>'}
  </div>
</td></tr>
<tr><td style="padding:16px 36px 8px;">
  <p style="margin:0;font-size:11px;color:#9a8a75;">&#128336; Received: ${new Date().toLocaleString('en-IN', { dateStyle:'full', timeStyle:'short', timeZone:'Asia/Kolkata' })} IST</p>
</td></tr>
<tr><td style="padding:12px 36px 32px;">
  <a href="http://localhost:5000/admin.html" style="display:inline-block;background:linear-gradient(135deg,#C0541A,#E8930A);color:#fff;padding:13px 28px;border-radius:50px;text-decoration:none;font-size:13px;font-weight:600;">View in Admin Panel &#8594;</a>
</td></tr>
<tr><td style="background:#3B2A14;padding:16px 36px;">
  <p style="margin:0;font-size:11px;color:rgba(255,255,255,.4);">Abhyuday Bharat Food Cluster LLP &middot; Thaltej, Ahmedabad 380059<br>This is an automated notification from your website.</p>
</td></tr>
</table></td></tr></table>
</body></html>`,
  text: 'NEW ENQUIRY\n\nName: ' + enq.name + '\nCompany: ' + enq.company + '\nPhone: ' + enq.phone + '\nEmail: ' + (enq.email||'—') + '\nBusiness: ' + (enq.businessType||'—') + '\n\nMessage:\n' + (enq.message||'(none)') + '\n\nReceived: ' + new Date().toLocaleString('en-IN'),
});

// ── CUSTOMER AUTO-REPLY EMAIL ───────────────────────────────
const buildCustomerEmail = (enq) => ({
  from:    '"Abhyuday Bharat Food Cluster" <' + process.env.MAIL_USER + '>',
  to:      enq.email,
  subject: 'Thank you for your enquiry — Abhyuday Bharat Food Cluster',
  html: `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f5f0e8;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e8;padding:32px 16px;">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFDF8;border-radius:20px;overflow:hidden;">
<tr><td style="background:linear-gradient(135deg,#3B2A14,#C0541A);padding:28px 32px;">
  <h1 style="margin:0;font-family:Georgia,serif;font-size:22px;color:#fff;">Abhyuday Bharat Food Cluster</h1>
  <p style="margin:4px 0 0;font-size:11px;color:rgba(255,255,255,.6);">Premium Frozen Foods &middot; Export Ready &middot; B2B</p>
</td></tr>
<tr><td style="padding:28px 32px;">
  <p style="font-size:15px;color:#3B2A14;margin:0 0 16px;">Dear <strong>${enq.name}</strong>,</p>
  <p style="font-size:14px;color:#5a4a35;line-height:1.8;margin:0 0 16px;">
    Thank you for reaching out to us. We have received your B2B enquiry from <strong>${enq.company}</strong> and our team will contact you within <strong>24 business hours</strong>.
  </p>
  <div style="background:#FAF5EC;border-radius:12px;padding:14px 18px;margin-bottom:20px;">
    <p style="margin:0 0 4px;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#9a8a75;font-weight:600;">Your Enquiry Reference</p>
    <p style="margin:0;font-size:13px;color:#3B2A14;font-weight:600;">${enq.name} &middot; ${enq.company} &middot; ${new Date().toLocaleDateString('en-IN')}</p>
  </div>
  <p style="font-size:14px;color:#5a4a35;margin:0;">Warm regards,<br><strong>Team Abhyuday Bharat Food Cluster</strong></p>
</td></tr>
<tr><td style="background:#3B2A14;padding:16px 32px;">
  <p style="margin:0;font-size:11px;color:rgba(255,255,255,.4);">&#128222; +91 9904166522 &nbsp;&middot;&nbsp; &#9993;&#65039; food@abhyuday.in &nbsp;&middot;&nbsp; Thaltej, Ahmedabad 380059</p>
</td></tr>
</table></td></tr></table>
</body></html>`,
  text: 'Dear ' + enq.name + ',\n\nThank you for your enquiry. We will contact you within 24 business hours.\n\nWarm regards,\nTeam Abhyuday Bharat Food Cluster\nfood@abhyuday.in | +91 9904166522',
});

// ── SEND EMAILS — non-blocking ──────────────────────────────
const sendEnquiryEmails = async (enq) => {
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    console.log('  ⚠️  Email not configured in .env — skipping notification');
    return;
  }
  try {
    const transporter = createTransporter();
    // Admin notification
    const ai = await transporter.sendMail(buildAdminEmail(enq));
    console.log('  📧  Admin email sent →', process.env.ADMIN_NOTIFY_EMAIL, '(' + ai.messageId + ')');
    // Customer auto-reply (only if email was provided)
    if (enq.email) {
      const ci = await transporter.sendMail(buildCustomerEmail(enq));
      console.log('  📧  Customer reply sent →', enq.email, '(' + ci.messageId + ')');
    }
  } catch (e) {
    console.error('  ❌  Email error:', e.message);
    console.error('      Check MAIL_HOST / MAIL_PORT / MAIL_USER / MAIL_PASS in backend/.env');
  }
};

// ── ROUTES ──────────────────────────────────────────────────

// PUBLIC: Submit enquiry → save to DB + send email
router.post('/', async (req, res) => {
  const { name, company, phone, email = '', business_type = '', message = '' } = req.body;
  if (!name || !company || !phone)
    return err(res, 'name, company and phone are required');

  const enq = await Enquiry.create({
    name: name.trim(), company: company.trim(), phone: phone.trim(),
    email: email.trim(), businessType: business_type.trim(), message: message.trim(),
  });

  sendEnquiryEmails(enq).catch(() => {}); // non-blocking
  ok(res, toDTO(enq), 'Enquiry submitted successfully');
});

// ADMIN: GET all enquiries
router.get('/admin', auth, async (req, res) => {
  const enqs = await Enquiry.find().sort({ createdAt: -1 });
  ok(res, enqs.map(toDTO));
});

// ADMIN: Mark one seen
router.put('/admin/:id/seen', auth, async (req, res) => {
  const e = await Enquiry.findByIdAndUpdate(req.params.id, { seen: true }, { new: true });
  if (!e) return err(res, 'Enquiry not found', 404);
  ok(res, toDTO(e), 'Marked as read');
});

// ADMIN: Mark all seen
router.put('/admin/mark-all-seen', auth, async (req, res) => {
  await Enquiry.updateMany({ seen: false }, { seen: true });
  ok(res, null, 'All marked as read');
});

// ADMIN: Delete one
router.delete('/admin/:id', auth, async (req, res) => {
  const e = await Enquiry.findByIdAndDelete(req.params.id);
  if (!e) return err(res, 'Enquiry not found', 404);
  ok(res, null, 'Enquiry deleted');
});

// ADMIN: Delete all
router.delete('/admin/all', auth, async (req, res) => {
  await Enquiry.deleteMany({});
  ok(res, null, 'All enquiries cleared');
});

// ADMIN: Stats
router.get('/admin/stats', auth, async (req, res) => {
  const { Product, Category } = require('../database/models');
  const [tp, tc, te, ne] = await Promise.all([
    Product.countDocuments({ active: true }),
    Category.countDocuments({ active: true }),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ seen: false }),
  ]);
  ok(res, { totalProducts: tp, totalCats: tc, totalEnquiries: te, newEnquiries: ne });
});

module.exports = router;
