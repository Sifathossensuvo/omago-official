const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { Category, Product, Banner, Setting, Subscriber } = require('../models');
const { wrap } = require('../utils/helpers');

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const flashFilter = () => ({ flashDeal: true, $or: [{ flashEndsAt: null }, { flashEndsAt: { $gt: new Date() } }] });
const POP = 'name nameBn slug price oldPrice discount images category brand rating reviewCount featured trending flashDeal flashEndsAt clicks createdAt';

router.get('/settings', wrap(async (req, res) => {
  const s = await Setting.findOne({ key: 'main' }).lean();
  res.set('Cache-Control', 'public, max-age=60');
  res.json(s || {});
}));

async function categoriesWithCounts() {
  const [cats, counts] = await Promise.all([
    Category.find({ active: true }).sort({ order: 1, name: 1 }).lean(),
    Product.aggregate([{ $match: { active: true } }, { $group: { _id: '$category', n: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  return cats.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 }));
}

router.get('/categories', wrap(async (req, res) => {
  res.json(await categoriesWithCounts());
}));

router.get('/brands', wrap(async (req, res) => {
  const rows = await Product.aggregate([{ $match: { active: true, brand: { $nin: ['', null] } } }, { $group: { _id: '$brand', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }, { $limit: 24 }]);
  res.json(rows.map((r) => ({ name: r._id, count: r.count })));
}));

const subLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 8, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Please try again later.' } });
router.post('/subscribe', subLimiter, wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return res.status(400).json({ message: 'Please enter a valid email address' });
  try { await Subscriber.create({ email }); } catch (e) { if (e.code !== 11000) throw e; }
  res.status(201).json({ message: 'Subscribed' });
}));

router.get('/home', wrap(async (req, res) => {
  const [banners, categories, flash, trending, featured, latest] = await Promise.all([
    Banner.find({ active: true }).sort({ order: 1 }).lean(),
    categoriesWithCounts(),
    Product.find({ active: true, ...flashFilter() }).select(POP).sort({ discount: -1 }).limit(10).populate('category', 'name nameBn slug').lean(),
    Product.find({ active: true, trending: true }).select(POP).sort({ createdAt: -1 }).limit(10).populate('category', 'name nameBn slug').lean(),
    Product.find({ active: true, featured: true }).select(POP).sort({ createdAt: -1 }).limit(8).populate('category', 'name nameBn slug').lean(),
    Product.find({ active: true }).select(POP).sort({ createdAt: -1 }).limit(12).populate('category', 'name nameBn slug').lean(),
  ]);
  res.json({ banners, categories, flash, trending, featured, latest });
}));

router.get('/products', wrap(async (req, res) => {
  const { q, category, min, max, sort = 'newest', flash, trending, featured } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 48);
  const filter = { active: true };
  if (q && String(q).trim()) {
    const rx = new RegExp(esc(String(q).trim().slice(0, 60)), 'i');
    filter.$or = [{ name: rx }, { nameBn: rx }, { brand: rx }, { tags: rx }];
  }
  if (category) {
    const slugs = String(category).split(',');
    const cats = await Category.find({ slug: { $in: slugs } }).select('_id').lean();
    filter.category = { $in: cats.map((c) => c._id) };
  }
  const pr = {};
  if (min !== undefined && min !== '' && !isNaN(min)) pr.$gte = Number(min);
  if (max !== undefined && max !== '' && !isNaN(max)) pr.$lte = Number(max);
  if (Object.keys(pr).length) filter.price = pr;
  if (flash === '1') Object.assign(filter, flashFilter());
  if (trending === '1') filter.trending = true;
  if (featured === '1') filter.featured = true;

  const sorts = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, discount: { discount: -1 }, popular: { clicks: -1, views: -1 } };
  const [items, total] = await Promise.all([
    Product.find(filter).select(POP).sort(sorts[sort] || sorts.newest).skip((page - 1) * limit).limit(limit).populate('category', 'name nameBn slug').lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
}));

router.get('/products/:slug', wrap(async (req, res) => {
  const p = await Product.findOneAndUpdate({ slug: req.params.slug, active: true }, { $inc: { views: 1 } }, { new: true }).populate('category', 'name nameBn slug').lean();
  if (!p) return res.status(404).json({ message: 'Product not found' });
  delete p.buyLink; // link is only handed out through the click endpoint
  res.json(p);
}));

router.get('/products/:slug/related', wrap(async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug }).select('category').lean();
  if (!p) return res.json([]);
  const items = await Product.find({ active: true, category: p.category, slug: { $ne: req.params.slug } }).select(POP).sort({ clicks: -1 }).limit(8).populate('category', 'name nameBn slug').lean();
  res.json(items);
}));

// Counts the click and returns the destination link.
router.post('/products/:slug/click', wrap(async (req, res) => {
  const p = await Product.findOneAndUpdate({ slug: req.params.slug, active: true }, { $inc: { clicks: 1 } }, { new: true }).select('buyLink').lean();
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json({ url: p.buyLink });
}));

module.exports = router;
