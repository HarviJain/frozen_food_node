# Abhyuday Bharat Food Cluster — Full Stack Web Application

## 🏗️ Complete Project Structure

```
project/
├── frontend/
│   ├── src/
│   │   ├── api.js              ← Centralized API client (used by both HTML files)
│   │   └── products/           ← Place all product images here
│   ├── index.html              ← Main website (fully API-connected)
│   └── admin.html              ← Admin panel (API-connected + image upload)
│
├── backend/
│   ├── app.js                  ← Express server ENTRY POINT — run this
│   ├── .env                    ← Environment config (edit MongoDB URI here)
│   ├── package.json
│   ├── database/
│   │   ├── db.js               ← MongoDB connection (Mongoose)
│   │   ├── models.js           ← All schemas: AdminUser, Category, Product, Enquiry, SiteContact
│   │   └── seed.js             ← Seeds default data on first run
│   ├── middleware/
│   │   └── auth.js             ← JWT Bearer token middleware
│   └── api/
│       ├── authRoutes.js       ← POST /api/auth/login|logout|change-password
│       ├── categoryRoutes.js   ← GET/POST/PUT/DELETE categories
│       ├── productRoutes.js    ← GET/POST/PUT/DELETE products + image binary serve
│       ├── enquiryRoutes.js    ← enquiry submit + admin CRUD + stats
│       └── contactRoutes.js    ← site contact info GET/PUT
│
└── .gitignore
```

---

## ⚡ Quick Start

### 1. Install MongoDB (if not already installed)

**On macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**On Ubuntu/Linux:**
```bash
sudo apt install mongodb
sudo systemctl start mongodb
```

**On Windows:** Download from https://www.mongodb.com/try/download/community

### 2. Install Node.js dependencies

```bash
cd backend
npm install
```

### 3. Configure environment (optional)

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/abfc_db
JWT_SECRET=your_secret_key_here
ADMIN_DEFAULT_USER=admin
ADMIN_DEFAULT_PASS=admin123
```

### 4. Start the server

```bash
cd backend
node app.js
```

✅ The server will:
- Connect to MongoDB
- Seed default admin, categories, products, and contact info (first run only)
- Start serving on port 5000

### 5. Access the website

| URL | Description |
|-----|-------------|
| http://localhost:5000 | Main website |
| http://localhost:5000/admin.html | Admin panel |
| http://localhost:5000/api/ | REST API |

**Default login:** `admin` / `admin123`

---

## 🗄️ Database Architecture

### Why MongoDB (Unstructured)?
Product images are stored as **binary Buffer** directly in MongoDB — no filesystem or cloud storage needed. Every image upload goes: Browser → API → Multer → Buffer → MongoDB.

### Collections

| Collection | Purpose |
|-----------|---------|
| `adminusers` | Admin credentials (bcrypt hashed) |
| `categories` | Product categories with slug, emoji, active status |
| `products` | Products with binary image data, tags, sizes |
| `enquiries` | B2B customer enquiries from contact form |
| `sitecontacts` | Address, phone, email, hours (single document) |

### Product Image Storage
```
POST /api/admin/products    (multipart/form-data)
         ↓
    Multer (memoryStorage)
         ↓
    req.file.buffer → Product.image.data (Buffer in MongoDB)
         ↓
GET /api/products/:id/image → res.send(image.data)
```

---

## 🔌 Complete API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Login → returns JWT token |
| POST | `/api/auth/logout` | Bearer | Logout |
| POST | `/api/auth/change-password` | Bearer | Change admin password |

### Categories
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/categories` | No | Active categories (public) |
| GET | `/api/categories/admin` | Bearer | All categories |
| POST | `/api/categories/admin` | Bearer | Add category |
| PUT | `/api/categories/admin/:id` | Bearer | Edit category |
| DELETE | `/api/categories/admin/:id` | Bearer | Delete category |

### Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/products` | No | Active products |
| GET | `/api/products?cat=fries` | No | Filter by category |
| GET | `/api/products/:id/image` | No | Serve product image |
| GET | `/api/products/admin/all` | Bearer | All products (admin) |
| POST | `/api/products/admin` | Bearer | Add product + image (multipart) |
| PUT | `/api/products/admin/:id` | Bearer | Edit product + optional image |
| DELETE | `/api/products/admin/:id` | Bearer | Delete product |
| PUT | `/api/products/admin/:id/toggle` | Bearer | Toggle active/hidden |

### Enquiries
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/enquiry` | No | Submit B2B enquiry |
| GET | `/api/enquiry/admin` | Bearer | All enquiries |
| GET | `/api/enquiry/admin/stats` | Bearer | Dashboard stats |
| PUT | `/api/enquiry/admin/:id/seen` | Bearer | Mark as read |
| PUT | `/api/enquiry/admin/mark-all-seen` | Bearer | Mark all as read |
| DELETE | `/api/enquiry/admin/:id` | Bearer | Delete one |
| DELETE | `/api/enquiry/admin/all` | Bearer | Delete all |

### Contact
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/contact` | No | Get contact info |
| GET | `/api/contact/admin` | Bearer | Admin get contact |
| PUT | `/api/contact/admin` | Bearer | Update contact info |

---

## 📤 Frontend API Client (`frontend/src/api.js`)

Both `index.html` and `admin.html` include `<script src="src/api.js">` which provides the `API` object:

```javascript
// Public methods (no auth needed)
API.getCategories()
API.getProducts(catSlug)
API.getContact()
API.submitEnquiry({name, company, phone, email, business_type, message})

// Admin methods (JWT auto-attached)
API.login(username, password)       // returns {token}
API.adminGetProducts()
API.adminAddProduct(formData)       // FormData with image file
API.adminUpdateProduct(id, formData)
API.adminDeleteProduct(id)
API.adminGetEnquiries()
API.adminUpdateContact({address, phone, email, hours})
// ... and more
```

---

## 🚀 Production Deployment

```bash
# Install PM2 process manager
npm install -g pm2

# Start with PM2
cd backend
pm2 start app.js --name abfc-server
pm2 save
pm2 startup

# Use cloud MongoDB (MongoDB Atlas)
# Change MONGODB_URI in .env:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/abfc_db
```

---

## 📁 Adding Product Images

Place your product image files in `frontend/src/products/`. The seeded products reference these paths. When you upload new products via the admin panel, their images are stored directly in MongoDB and served via API — no filesystem needed.

---

## 🔐 Security Notes

- Change `JWT_SECRET` in `.env` before going to production
- Change default admin password immediately after first login
- Set `NODE_ENV=production` in production
- Restrict `CORS origin` in `app.js` to your domain
