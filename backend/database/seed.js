// ============================================================
//  database/seed.js
//  Seeds MongoDB with default admin, categories, products,
//  and contact info on first run (only if collections empty)
// ============================================================

const bcrypt = require('bcryptjs');
const { AdminUser, Category, Product, SiteContact } = require('./models');

const DEFAULT_CATS = [
  { slug: 'vegs',      name: 'Frozen Vegetables',     emoji: '🥦', sortOrder: 1 },
  { slug: 'fries',     name: 'Frozen Fries',           emoji: '🍟', sortOrder: 2 },
  { slug: 'snacks',    name: 'Frozen Snacks',          emoji: '🥟', sortOrder: 3 },
  { slug: 'breads',    name: 'Breads & Paratha',       emoji: '🫓', sortOrder: 4 },
  { slug: 'curries',   name: 'Curries & Gravy',        emoji: '🍛', sortOrder: 5 },
  { slug: 'combo',     name: 'Combo Meals',            emoji: '🍱', sortOrder: 6 },
  { slug: 'millet',    name: 'Millet Based Premixes',  emoji: '🌾', sortOrder: 7 },
  { slug: 'nonmillet', name: 'Non-Millet Premixes',    emoji: '🍚', sortOrder: 8 },
];

const DEFAULT_PRODUCTS = [
  // FRIES
  { catSlug:'fries', sub:'French Fries',   name:'Straight Cut French Fries',      qty:'400g · 1kg · 2.5kg · 10kg', tags:['Frozen','RTE'], imgUrl:'src/products/Stright Fries.png',        note:'Classic straight-cut fries.', sortOrder:1 },
  { catSlug:'fries', sub:'French Fries',   name:'Crinkle Cut French Fries',       qty:'400g · 1kg · 2.5kg · 10kg', tags:['Frozen','RTE'], imgUrl:'src/products/Crinkle Fries.png',        note:'Extra crunch and superior sauce-holding.', sortOrder:2 },
  { catSlug:'fries', sub:'French Fries',   name:'Curly French Fries',             qty:'400g · 1kg · 2.5kg · 10kg', tags:['Frozen','RTE'], imgUrl:'src/products/Curly Fries.png',          note:'Fun spiral curly fries.', sortOrder:3 },
  { catSlug:'fries', sub:'Wedges',         name:'Potato Wedges',                  qty:'400g · 1kg · 2.5kg · 10kg', tags:['Frozen','RTE'], imgUrl:'src/products/Coted Fries.png',          note:'Thick seasoned potato wedges.', sortOrder:4 },
  // VEGS
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Green Peas',                     qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Green Peas.png',       note:'Flash-frozen at peak freshness.', sortOrder:1 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Sweet Corn',                     qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Sweet Corn.png',       note:'Golden sweet corn kernels.', sortOrder:2 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Mixed Vegetables',               qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Mix Veg.png',          note:'Pre-cut blend of seasonal vegetables.', sortOrder:3 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Okra',                           qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Cut Okra (2).png',     note:'Tender okra individually quick frozen.', sortOrder:4 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Cauliflower',                    qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Cualiflower.png',      note:'Florets frozen at peak freshness.', sortOrder:5 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'French Beans',                   qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF French Beans.png',     note:'Tender green beans trimmed and frozen.', sortOrder:6 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Carrot',                         qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Carrot.png',           note:'Diced carrots flash-frozen.', sortOrder:7 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Broccoli',                       qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Broccoli.png',         note:'Premium broccoli florets.', sortOrder:8 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Baby Corn',                      qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Baby Corn.png',        note:'Tender baby corn.', sortOrder:9 },
  { catSlug:'vegs',  sub:'IQF Vegetables', name:'Spinach',                        qty:'400g · 1kg · 2.5kg · 10kg', tags:['IQF'],          imgUrl:'src/products/IQF Spinach.png',          note:'Washed chopped spinach flash-frozen.', sortOrder:10 },
  // SNACKS
  { catSlug:'snacks',sub:'Snacks',         name:'Punjabi Samosa',                 qty:'400g · 1kg · 2.5kg · 10kg', tags:['Frozen','RTE'], imgUrl:'src/products/Punjabi Samosa.jpg',       note:'Classic Punjabi samosa.', sortOrder:1 },
  { catSlug:'snacks',sub:'Snacks',         name:'Aloo Tikki',                     qty:'400g · 1kg · 2.5kg · 10kg', tags:['Frozen','RTE'], imgUrl:'src/products/Aloo Tikki.jpg',           note:'Ready-to-fry potato tikkis.', sortOrder:2 },
  { catSlug:'snacks',sub:'Snacks',         name:'Hara Bhara Kabab',               qty:'400g · 1kg · 2.5kg · 10kg', tags:['Frozen'],       imgUrl:'src/products/Harabhara Kabab.jpg',      note:'Spinach and pea-based kabab.', sortOrder:3 },
  // BREADS
  { catSlug:'breads',sub:'Naan',           name:'Plain Naan',                     qty:'320g · 400g · 1kg · 5kg',  tags:['Frozen'],       imgUrl:'src/products/Plain Naan.jpg',           note:'Soft fluffy naans.', sortOrder:1 },
  { catSlug:'breads',sub:'Naan',           name:'Garlic Butter Naan',             qty:'400g · 1kg · 5kg',          tags:['Frozen'],       imgUrl:'src/products/Garlic Butter Naan.jpg',   note:'Pre-loaded with garlic butter.', sortOrder:2 },
  { catSlug:'breads',sub:'Paratha',        name:'Plain Paratha',                  qty:'400g · 1kg · 5kg',          tags:['Frozen'],       imgUrl:'src/products/Plain Paratha.jpg',        note:'Layered flaky plain paratha.', sortOrder:3 },
  { catSlug:'breads',sub:'Paratha',        name:'Aloo Paratha',                   qty:'400g · 1kg · 5kg',          tags:['Frozen'],       imgUrl:'src/products/Aloo Paratha.jpg',         note:'Spiced potato stuffed paratha.', sortOrder:4 },
  { catSlug:'breads',sub:'Paratha',        name:'Lachha Paratha',                 qty:'400g · 1kg · 5kg',          tags:['Frozen'],       imgUrl:'src/products/Laccha Paratha.jpg',       note:'Crispy multi-layered lachha paratha.', sortOrder:5 },
  { catSlug:'breads',sub:'Paratha',        name:'Malabar Paratha',                qty:'400g · 1kg · 5kg',          tags:['Frozen'],       imgUrl:'src/products/Malabar paratha.png',      note:'Soft Kerala-style paratha.', sortOrder:6 },
  // CURRIES
  { catSlug:'curries',sub:'Dal',           name:'Dal Makhani',                    qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Dal-Makhani.jpg',          note:'Slow-cooked creamy dal makhani.', sortOrder:1 },
  { catSlug:'curries',sub:'Curry',         name:'Chole Chana',                    qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Amritsari-Cholle.jpg',     note:'Punjabi-style chole.', sortOrder:2 },
  { catSlug:'curries',sub:'Curry',         name:'Rajma Masala',                   qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Shahi-Rajma.jpg',          note:'Rich kidney bean curry.', sortOrder:3 },
  { catSlug:'curries',sub:'Dal',           name:'Dal Tadka',                      qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Dal-Tadka.jpg',            note:'Classic tempered dal.', sortOrder:4 },
  { catSlug:'curries',sub:'Curry',         name:'Pav Bhaji',                      qty:'300g · 500g · 1kg',         tags:['Frozen','RTE'], imgUrl:'src/products/Pav-Bhaji.jpg',            note:'Mumbai-style pav bhaji.', sortOrder:5 },
  // COMBO
  { catSlug:'combo', sub:'Rice',           name:'Jeera Rice',                     qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Plain-Rice.jpg',           note:'Cumin-tempered rice.', sortOrder:1 },
  { catSlug:'combo', sub:'Combo Meal',     name:'Rice + Dal Makhani',             qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Rice-With-Dal-Makhani.jpg',note:'Complete meal combo.', sortOrder:2 },
  { catSlug:'combo', sub:'Combo Meal',     name:'Rice + Chole',                   qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Rice-With-Amritsarichole.jpg',note:'High-protein combo meal.', sortOrder:3 },
  { catSlug:'combo', sub:'Combo Meal',     name:'Rice + Rajma',                   qty:'300g · 500g · 1kg',         tags:['Frozen'],       imgUrl:'src/products/Rice-With-Rajma.jpg',      note:'Wholesome comfort meal combo.', sortOrder:4 },
  // MILLET
  { catSlug:'millet',sub:'Idli',           name:'Multi Millet Idli',              qty:'1 KG', tags:['Millet'], imgUrl:'src/products/multi millet idli.jpg',         note:'Blend of 5 millets.', sortOrder:1 },
  { catSlug:'millet',sub:'Idli',           name:'Jowar & Oats Idli',              qty:'1 KG', tags:['Millet'], imgUrl:'src/products/jowar idli.png',                note:'Sustained energy from jowar.', sortOrder:2 },
  { catSlug:'millet',sub:'Idli',           name:'Ragi & Jowar Idli',              qty:'1 KG', tags:['Millet'], imgUrl:'src/products/ragi-idli.png',                 note:'Excellent for bone health.', sortOrder:3 },
  { catSlug:'millet',sub:'Idli',           name:'Quinoa Idli',                    qty:'1 KG', tags:['Millet'], imgUrl:'src/products/quinoa idli.jpg',               note:'All 9 essential amino acids.', sortOrder:4 },
  { catSlug:'millet',sub:'Dosa',           name:'Multi Millet Dosa',              qty:'1 KG', tags:['Millet'], imgUrl:'src/products/multi millet dosa.png',         note:'Crispy dosa from 5 millets.', sortOrder:5 },
  { catSlug:'millet',sub:'Dosa',           name:'Jowar Dosa',                     qty:'1 KG', tags:['Millet'], imgUrl:'src/products/jowar dosa.png',                note:'Antioxidant-rich jowar dosa.', sortOrder:6 },
  { catSlug:'millet',sub:'Dosa',           name:'Ragi Dosa',                      qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Ragi Dosa.png',                 note:'Finger millet dosa.', sortOrder:7 },
  { catSlug:'millet',sub:'Dosa',           name:'Oats Dosa',                      qty:'1 KG', tags:['Millet'], imgUrl:'src/products/oats dosa.png',                 note:'Beta-glucan rich oats dosa.', sortOrder:8 },
  { catSlug:'millet',sub:'Khichdi',        name:'Multi Millet Khichdi',           qty:'1 KG', tags:['Millet'], imgUrl:'src/products/millet_khichdi.png',            note:'Complete one-pot meal.', sortOrder:9 },
  { catSlug:'millet',sub:'Khichdi',        name:'Foxtail Khichdi',               qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Foxtail-Khichdi.jpg',           note:'Low GI foxtail millet.', sortOrder:10 },
  { catSlug:'millet',sub:'Khichdi',        name:'Kodo Khichdi',                   qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Kodo Khichdi.png',              note:'Polyphenol-rich kodo millet.', sortOrder:11 },
  { catSlug:'millet',sub:'Khichdi',        name:'Quinoa Khichdi',                 qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Quinoa Khichdi.png',            note:'Quinoa + lentil khichdi.', sortOrder:12 },
  { catSlug:'millet',sub:'Biryani',        name:'Kodo Millet Biryani',            qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Kodo Millet Biryani.png',       note:'Whole spice biryani.', sortOrder:13 },
  { catSlug:'millet',sub:'Lemon Rice',     name:'Little Millet Lemon Rice',       qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Little Millet Lemon Rice.png',  note:'Vitamin C enriched lemon rice.', sortOrder:14 },
  { catSlug:'millet',sub:'Upma',           name:'Jowar Oats Upma',                qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Jowar Oats Upma.png',           note:'Sustained energy upma.', sortOrder:15 },
  { catSlug:'millet',sub:'Pongal',         name:'Foxtail Millet Sweet Pongal',    qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Foxtail Millet Sweet Pongal.png',note:'Sweetened with jaggery.', sortOrder:16 },
  { catSlug:'millet',sub:'Sheera',         name:'Multi Millet Sheera (Jaggery)',  qty:'1 KG', tags:['Millet'], imgUrl:'src/products/sheera.png',                    note:'Nutritious jaggery sheera.', sortOrder:17 },
  { catSlug:'millet',sub:'Malt',           name:'Ragi Malt',                      qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Ragi Malt.png',                 note:'Sprouted ragi malt.', sortOrder:18 },
  { catSlug:'millet',sub:'Malt',           name:'Ragi Malt (Sweet)',              qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Ragi Malt (Sweet).png',         note:'Pre-sweetened with jaggery.', sortOrder:19 },
  { catSlug:'millet',sub:'Chilla',         name:'Sprouted Moong Chilla',          qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Sprouted Moong Chilla.png',     note:'High protein bioavailability.', sortOrder:20 },
  { catSlug:'millet',sub:'Chilla',         name:'Sprouted Moong + Foxtail Chilla',qty:'1 KG', tags:['Millet'], imgUrl:'src/products/foxtail chilla.jpg',            note:'Low-GI balanced protein chilla.', sortOrder:21 },
  { catSlug:'millet',sub:'Chilla',         name:'Sprouted Moong + Jowar Chilla',  qty:'1 KG', tags:['Millet'], imgUrl:'src/products/jowar chilla.png',              note:'Gluten-free high-fibre chilla.', sortOrder:22 },
  { catSlug:'millet',sub:'Soup',           name:'Bajra Soup',                     qty:'1 KG', tags:['Millet'], imgUrl:'src/products/Bajra Soup.png',                note:'Iron-rich bajra soup.', sortOrder:23 },
  { catSlug:'millet',sub:'Pasta Sauce',    name:'Oats White Pasta Sauce (GF)',    qty:'1 KG', tags:['Millet'], imgUrl:'src/products/White-Gravy.jpg',               note:'Gluten-free pasta sauce.', sortOrder:24 },
  // NON-MILLET
  { catSlug:'nonmillet',sub:'Sheera',      name:'Pineapple Sheera',               qty:'1 KG', tags:['Premix'], imgUrl:'src/products/PINEAPPLE SHEERA.png',          note:'Tangy-sweet pineapple sheera.', sortOrder:1 },
  { catSlug:'nonmillet',sub:'Halwa',       name:'Moong Dal Halwa',                qty:'1 KG', tags:['Premix'], imgUrl:'src/products/moong daal halwa.png',          note:'High-protein moong dal halwa.', sortOrder:2 },
  { catSlug:'nonmillet',sub:'Halwa',       name:'Sooji / Rava Halwa',             qty:'1 KG', tags:['Premix'], imgUrl:'src/products/rava halwa.png',                note:'Traditional rava halwa.', sortOrder:3 },
  { catSlug:'nonmillet',sub:'Kheer',       name:'Rice Kheer',                     qty:'1 KG', tags:['Premix'], imgUrl:'src/products/rice kheer.png',                note:'Creamy rice kheer mix.', sortOrder:4 },
  { catSlug:'nonmillet',sub:'Kheer',       name:'Vermicelli Kheer',               qty:'1 KG', tags:['Premix'], imgUrl:'src/products/VERMICELLI KHEER.png',          note:'Fast-prep kheer.', sortOrder:5 },
  { catSlug:'nonmillet',sub:'Pasta Sauce', name:'White Sauce for Pasta',          qty:'1 KG', tags:['Premix'], imgUrl:'src/products/White-Gravy.jpg',               note:'Bechamel-style pasta sauce.', sortOrder:6 },
  { catSlug:'nonmillet',sub:'Dosa',        name:'Rice Dosa Mix',                  qty:'1 KG', tags:['Premix'], imgUrl:'src/products/rice dosa mix.png',             note:'Crispy dosas every time.', sortOrder:7 },
  { catSlug:'nonmillet',sub:'Idli',        name:'Rice Idli Mix',                  qty:'1 KG', tags:['Premix'], imgUrl:'src/products/sheera.png',                    note:'Classic soft fluffy idli.', sortOrder:8 },
  { catSlug:'nonmillet',sub:'Dhokla',      name:'Rice Dhokla Mix',                qty:'1 KG', tags:['Premix'], imgUrl:'src/products/rice_dhokla.png',               note:'Light steamed Gujarati snack.', sortOrder:9 },
  { catSlug:'nonmillet',sub:'Upma',        name:'Sooji / Rava Upma',              qty:'1 KG', tags:['Premix'], imgUrl:'src/products/Rava Upma.jpg',                 note:'Pre-seasoned rava upma.', sortOrder:10 },
  { catSlug:'nonmillet',sub:'Khichdi',     name:'Rice Masala Khichdi',            qty:'1 KG', tags:['Premix'], imgUrl:'src/products/rice masala khichdi.jpg',       note:'Complete meal.', sortOrder:11 },
  { catSlug:'nonmillet',sub:'Biryani',     name:'Rice Biryani',                   qty:'1 KG', tags:['Premix'], imgUrl:'src/products/Veg-Biryani-Rice.jpg',          note:'Restaurant-quality biryani blend.', sortOrder:12 },
  { catSlug:'nonmillet',sub:'Lemon Rice',  name:'Lemon Rice Mix',                 qty:'1 KG', tags:['Premix'], imgUrl:'src/products/Lemon-Rice.jpg',                note:'Quick consistent lemon rice.', sortOrder:13 },
];

const seedDatabase = async () => {
  console.log('\n🌱  Seeding database...');

  // ── Admin user ──
  const adminCount = await AdminUser.countDocuments();
  if (adminCount === 0) {
    const hash = await bcrypt.hash(
      process.env.ADMIN_DEFAULT_PASS || 'admin123', 10
    );
    await AdminUser.create({
      username: process.env.ADMIN_DEFAULT_USER || 'admin',
      passwordHash: hash,
    });
    console.log('  ✓ Admin user created  (admin / admin123)');
  }

  // ── Contact info ──
  const contactCount = await SiteContact.countDocuments();
  if (contactCount === 0) {
    await SiteContact.create({
      address: '1001 & 1020 Time Square Arcade, Nr Bagban Party Plot, Thaltej Shilaj Road, Thaltej, Ahmedabad – 380059, Gujarat, India',
      phone:   '+91 9904166522',
      email:   'food@abhyuday.in',
      hours:   'Mon – Sat, 9 AM – 6 PM IST',
    });
    console.log('  ✓ Contact info seeded');
  }

  // ── Categories ──
  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    await Category.insertMany(DEFAULT_CATS);
    console.log(`  ✓ ${DEFAULT_CATS.length} categories seeded`);
  }

  // ── Products ──
  const prodCount = await Product.countDocuments();
  if (prodCount === 0) {
    await Product.insertMany(DEFAULT_PRODUCTS);
    console.log(`  ✓ ${DEFAULT_PRODUCTS.length} products seeded`);
  }

  console.log('✅  Database seeding complete\n');
};

module.exports = seedDatabase;
