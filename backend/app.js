// ============================================================
//  backend/app.js  —  Main Express Server
//
//  Project Structure:
//  project/
//  ├── frontend/
//  │   ├── src/products/   ← product images (fallback)
//  │   ├── index.html      ← main website
//  │   └── admin.html      ← admin panel
//  ├── backend/
//  │   ├── app.js          ← THIS FILE — Express server
//  │   ├── middleware/
//  │   │   └── auth.js     ← JWT middleware
//  │   └── api/
//  │       ├── authRoutes.js
//  │       ├── categoryRoutes.js
//  │       ├── productRoutes.js
//  │       ├── enquiryRoutes.js
//  │       └── contactRoutes.js
//  ├── database/
//  │   ├── db.js           ← MongoDB connection
//  │   ├── models.js       ← All Mongoose schemas
//  │   └── seed.js         ← Default data seeder
//  └── .env
//
//  Run:
//    node app.js           (development)
//    pm2 start app.js      (production)
// ============================================================

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const connectDB   = require('./database/db');
const seedDatabase= require('./database/seed');

const authRoutes     = require('./api/authRoutes');
const categoryRoutes = require('./api/categoryRoutes');
const productRoutes  = require('./api/productRoutes');
const enquiryRoutes  = require('./api/enquiryRoutes');
const contactRoutes  = require('./api/contactRoutes');

const app = express();


console.log("ENV CHECK:", process.env.MONGODB_URI);

// ─── MIDDLEWARE ────────────────────────────────────────────
app.use(cors({
  origin: '*',                          // restrict in production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── STATIC: serve frontend files ─────────────────────────
const FRONTEND = path.join(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND));

// ─── API ROUTES ────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products',   productRoutes);
app.use('/api/enquiry',    enquiryRoutes);
app.use('/api/contact',    contactRoutes);

// Admin shortcuts (same handlers, admin-prefixed paths)
app.use('/api/admin/categories', categoryRoutes);
app.use('/api/admin/products',   productRoutes);
app.use('/api/admin/enquiries',  enquiryRoutes);
app.use('/api/admin/contact',    contactRoutes);

// ─── GLOBAL ERROR HANDLER ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE')
    return res.status(413).json({ success: false, error: 'Image too large (max 10MB)' });
  res.status(500).json({ success: false, error: err.message || 'Server error' });
});

// ─── CATCH-ALL: serve index.html for SPA routes ────────────
// ─── CATCH-ALL: serve index.html for SPA routes ────────────
app.use((req, res) => {
  res.sendFile(path.join(FRONTEND, 'index.html'));
});

// ─── BOOT ──────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await seedDatabase();

  app.listen(PORT, () => {
    console.log(`\n🚀  Abhyuday Foods server running`);
    console.log(`   Website : http://localhost:${PORT}`);
    console.log(`   Admin   : http://localhost:${PORT}/admin.html`);
    console.log(`   API     : http://localhost:${PORT}/api/\n`);
  });
};

start().catch(console.error);
