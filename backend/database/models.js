// ============================================================
//  database/models.js
//  All MongoDB / Mongoose schemas in one file
//
//  KEY DESIGN: Product images are stored as Binary data (Buffer)
//  directly inside MongoDB — no filesystem or cloud storage needed.
//  The API serves images via /api/products/:id/image endpoint.
// ============================================================

const mongoose = require('mongoose');

// ─────────────────────────────────────────────
//  ADMIN USER
// ─────────────────────────────────────────────
const adminUserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
}, { timestamps: true });

// ─────────────────────────────────────────────
//  CATEGORY
//  slug: URL-safe key e.g. 'fries', 'millet'
// ─────────────────────────────────────────────
const categorySchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[a-z0-9_]+$/,
  },
  name:      { type: String, required: true, trim: true },
  emoji:     { type: String, default: '📦' },
  active:    { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

// ─────────────────────────────────────────────
//  PRODUCT
//  image stored as raw Binary Buffer in MongoDB
//  imageType: mime type e.g. 'image/jpeg', 'image/png'
//  imgUrl: legacy path field (optional — used if no binary uploaded yet)
// ─────────────────────────────────────────────
const productSchema = new mongoose.Schema({
  catSlug:   { type: String, required: true, ref: 'Category' },
  sub:       { type: String, required: true, trim: true },
  name:      { type: String, required: true, trim: true },
  qty:       { type: String, required: true },
  note:      { type: String, default: '' },
  tags:      [{ type: String }],
  active:    { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },

  // ── Image stored in MongoDB as Binary ──
  image: {
    data:        { type: Buffer },          // raw image bytes
    contentType: { type: String },          // 'image/jpeg' | 'image/png' etc.
    filename:    { type: String },          // original filename
    size:        { type: Number },          // bytes
  },

  // ── Legacy/fallback path (kept for seeded products) ──
  imgUrl: { type: String, default: '' },

}, { timestamps: true });

// Virtual: URL to fetch the image from the API
productSchema.virtual('imageUrl').get(function () {
  if (this.image && this.image.data) {
    return `/api/products/${this._id}/image`;
  }
  return this.imgUrl || '/src/products/mix frozen.jpg';
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

// ─────────────────────────────────────────────
//  ENQUIRY
// ─────────────────────────────────────────────
const enquirySchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  company:      { type: String, required: true, trim: true },
  phone:        { type: String, required: true, trim: true },
  email:        { type: String, default: '', trim: true },
  businessType: { type: String, default: '' },
  message:      { type: String, default: '' },
  seen:         { type: Boolean, default: false },
}, { timestamps: true });

// ─────────────────────────────────────────────
//  SITE CONTACT  (single document)
// ─────────────────────────────────────────────
const siteContactSchema = new mongoose.Schema({
  address: { type: String, default: '' },
  phone:   { type: String, default: '' },
  email:   { type: String, default: '' },
  hours:   { type: String, default: '' },
}, { timestamps: true });

// ─────────────────────────────────────────────
//  EXPORTS
// ─────────────────────────────────────────────
module.exports = {
  AdminUser:   mongoose.model('AdminUser',   adminUserSchema),
  Category:    mongoose.model('Category',    categorySchema),
  Product:     mongoose.model('Product',     productSchema),
  Enquiry:     mongoose.model('Enquiry',     enquirySchema),
  SiteContact: mongoose.model('SiteContact', siteContactSchema),
};
