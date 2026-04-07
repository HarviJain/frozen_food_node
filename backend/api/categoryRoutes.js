// ============================================================
//  backend/api/categoryRoutes.js
//  Public:  GET /api/categories
//  Admin:   GET|POST|PUT|DELETE /api/admin/categories
// ============================================================

const router = require('express').Router();
const auth   = require('../middleware/auth');
const { Category, Product } = require('../database/models');

const ok  = (res, data, msg = 'Success') => res.json({ success: true, message: msg, data });
const err = (res, msg, code = 400) => res.status(code).json({ success: false, error: msg });

// ─── PUBLIC: GET all active categories ─────────────────────
router.get('/', async (req, res) => {
  const cats = await Category.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 });
  ok(res, cats.map(c => ({
    id: c.slug, slug: c.slug, name: c.name, emoji: c.emoji, active: c.active, _id: c._id
  })));
});

// ─── ADMIN: GET all categories (including hidden) ──────────
router.get('/admin', auth, async (req, res) => {
  const cats = await Category.find().sort({ sortOrder: 1 });
  ok(res, cats.map(c => ({
    id: c.slug, slug: c.slug, name: c.name, emoji: c.emoji, active: c.active, _id: c._id
  })));
});

// ─── ADMIN: POST add new category ──────────────────────────
router.post('/admin', auth, async (req, res) => {
  const { slug, name, emoji = '📦', active = true } = req.body;
  if (!slug || !name) return err(res, 'slug and name are required');

  const existing = await Category.findOne({ slug: slug.toLowerCase().trim() });
  if (existing) return err(res, `Category slug "${slug}" already exists`);

  const maxOrder = await Category.findOne().sort({ sortOrder: -1 }).select('sortOrder');
  const cat = await Category.create({
    slug: slug.toLowerCase().trim(),
    name: name.trim(),
    emoji,
    active,
    sortOrder: (maxOrder?.sortOrder || 0) + 1,
  });

  ok(res, { id: cat.slug, slug: cat.slug, name: cat.name, emoji: cat.emoji, active: cat.active, _id: cat._id }, 'Category added');
});

// ─── ADMIN: PUT update category ────────────────────────────
router.put('/admin/:id', auth, async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) return err(res, 'Category not found', 404);

  const { name, emoji, active, slug: newSlug } = req.body;
  const oldSlug = cat.slug;

  if (name  !== undefined) cat.name  = name.trim();
  if (emoji !== undefined) cat.emoji = emoji;
  if (active !== undefined) cat.active = active;

  // If slug is changing, update all products in this category
  if (newSlug && newSlug !== oldSlug) {
    const dup = await Category.findOne({ slug: newSlug });
    if (dup && dup._id.toString() !== cat._id.toString())
      return err(res, `Slug "${newSlug}" already in use`);
    await Product.updateMany({ catSlug: oldSlug }, { catSlug: newSlug });
    cat.slug = newSlug.toLowerCase().trim();
  }

  await cat.save();
  ok(res, { id: cat.slug, slug: cat.slug, name: cat.name, emoji: cat.emoji, active: cat.active, _id: cat._id }, 'Category updated');
});

// ─── ADMIN: DELETE category ────────────────────────────────
router.delete('/admin/:id', auth, async (req, res) => {
  const cat = await Category.findByIdAndDelete(req.params.id);
  if (!cat) return err(res, 'Category not found', 404);
  ok(res, null, 'Category deleted');
});

module.exports = router;
