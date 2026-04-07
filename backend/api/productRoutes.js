// ============================================================
//  backend/api/productRoutes.js
//
//  Images are uploaded via multipart/form-data using Multer
//  and stored as Binary Buffer INSIDE MongoDB (no filesystem).
//
//  Public:
//    GET  /api/products              — all active products
//    GET  /api/products?cat=fries    — filter by category
//    GET  /api/products/:id          — single product
//    GET  /api/products/:id/image    — serve product image bytes
//
//  Admin (Bearer token required):
//    GET    /api/admin/products
//    POST   /api/admin/products       (multipart: image file + fields)
//    PUT    /api/admin/products/:id   (multipart: image file optional)
//    DELETE /api/admin/products/:id
//    PUT    /api/admin/products/:id/toggle  — toggle active
// ============================================================

const router = require('express').Router();
const multer = require('multer');
const auth   = require('../middleware/auth');
const { Product, Category } = require('../database/models');

// ── Multer: store in memory, then save Buffer to MongoDB ──
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

const ok  = (res, data, msg = 'Success') => res.json({ success: true, message: msg, data });
const err = (res, msg, code = 400) => res.status(code).json({ success: false, error: msg });

// ── Serialize a Mongoose Product doc to JSON for the frontend ──
const toDTO = (p) => ({
  _id:      p._id,
  id:       p._id,
  cat:      p.catSlug,
  sub:      p.sub,
  name:     p.name,
  qty:      p.qty,
  note:     p.note,
  tags:     p.tags,
  active:   p.active,
  img:      p.image?.data ? `/api/products/${p._id}/image` : (p.imgUrl || ''),
  imgUrl:   p.imgUrl,
  hasImage: !!(p.image?.data),
});

// ─── PUBLIC: GET all active products ───────────────────────
router.get('/', async (req, res) => {
  const filter = { active: true };
  if (req.query.cat && req.query.cat !== 'all') filter.catSlug = req.query.cat;
  const products = await Product
    .find(filter, { 'image.data': 0 })          // exclude binary data from list
    .sort({ catSlug: 1, sortOrder: 1 });
  ok(res, products.map(toDTO));
});

// ─── PUBLIC: GET single product ────────────────────────────
router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id, { 'image.data': 0 });
  if (!p) return err(res, 'Product not found', 404);
  ok(res, toDTO(p));
});

// ─── PUBLIC: SERVE product image bytes ─────────────────────
router.get('/:id/image', async (req, res) => {
  const p = await Product.findById(req.params.id).select('image imgUrl');
  if (!p) return res.status(404).send('Not found');

  if (p.image && p.image.data) {
    res.set('Content-Type', p.image.contentType || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    return res.send(p.image.data);
  }

  // Fallback: redirect to static file path
  const fallback = p.imgUrl || '/src/products/mix frozen.jpg';
  return res.redirect(fallback);
});

// ─── ADMIN: GET all products (including inactive) ──────────
router.get('/admin/all', auth, async (req, res) => {
  const filter = {};
  if (req.query.cat && req.query.cat !== 'all') filter.catSlug = req.query.cat;
  const products = await Product
    .find(filter, { 'image.data': 0 })
    .sort({ catSlug: 1, sortOrder: 1 });
  ok(res, products.map(toDTO));
});

// ─── ADMIN: POST add new product ───────────────────────────
router.post('/admin', auth, upload.single('image'), async (req, res) => {
  const { cat, sub, name, qty, note = '', tags = '', active = 'true', imgUrl = '' } = req.body;

  if (!cat || !sub || !name || !qty) return err(res, 'cat, sub, name, qty are required');

  const catExists = await Category.findOne({ slug: cat });
  if (!catExists) return err(res, `Category "${cat}" does not exist`);

  const maxOrder = await Product.findOne().sort({ sortOrder: -1 }).select('sortOrder');
  const tagsArr  = typeof tags === 'string'
    ? tags.split(',').map(t => t.trim()).filter(Boolean)
    : (Array.isArray(tags) ? tags : []);

  const productData = {
    catSlug:   cat,
    sub:       sub.trim(),
    name:      name.trim(),
    qty:       qty.trim(),
    note:      note.trim(),
    tags:      tagsArr,
    active:    active === 'true' || active === true,
    imgUrl:    imgUrl.trim(),
    sortOrder: (maxOrder?.sortOrder || 0) + 1,
  };

  // If image file uploaded, store in MongoDB as Buffer
  if (req.file) {
    productData.image = {
      data:        req.file.buffer,
      contentType: req.file.mimetype,
      filename:    req.file.originalname,
      size:        req.file.size,
    };
  }

  const product = await Product.create(productData);
  ok(res, toDTO(product), 'Product added successfully');
});

// ─── ADMIN: PUT update product ─────────────────────────────
router.put('/admin/:id', auth, upload.single('image'), async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return err(res, 'Product not found', 404);

  const { cat, sub, name, qty, note, tags, active, imgUrl } = req.body;

  if (cat    !== undefined) p.catSlug = cat;
  if (sub    !== undefined) p.sub     = sub.trim();
  if (name   !== undefined) p.name    = name.trim();
  if (qty    !== undefined) p.qty     = qty.trim();
  if (note   !== undefined) p.note    = note.trim();
  if (imgUrl !== undefined) p.imgUrl  = imgUrl.trim();
  if (active !== undefined) p.active  = active === 'true' || active === true;
  if (tags   !== undefined) {
    p.tags = typeof tags === 'string'
      ? tags.split(',').map(t => t.trim()).filter(Boolean)
      : (Array.isArray(tags) ? tags : []);
  }

  // Replace image if a new file was uploaded
  if (req.file) {
    p.image = {
      data:        req.file.buffer,
      contentType: req.file.mimetype,
      filename:    req.file.originalname,
      size:        req.file.size,
    };
  }

  await p.save();
  ok(res, toDTO(p), 'Product updated successfully');
});

// ─── ADMIN: DELETE product ─────────────────────────────────
router.delete('/admin/:id', auth, async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) return err(res, 'Product not found', 404);
  ok(res, null, 'Product deleted');
});

// ─── ADMIN: TOGGLE active ──────────────────────────────────
router.put('/admin/:id/toggle', auth, async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return err(res, 'Product not found', 404);
  p.active = !p.active;
  await p.save();
  ok(res, toDTO(p), `Product ${p.active ? 'shown' : 'hidden'}`);
});

module.exports = router;
