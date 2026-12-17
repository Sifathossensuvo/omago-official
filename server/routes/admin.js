const router = require('express').Router();
const auth = require('../middleware/auth');
const { Category, Product, Banner, Setting, Subscriber } = require('../models');
const { makeSlug, isHttpUrl, wrap } = require('../utils/helpers');

router.use(auth);
const bad = (res, message) => res.status(400).json({ message });
const num = (v, d = 0) => (v === '' || v === null || v === undefined || isNaN(v) ? d : Number(v));
const str = (v) => (v === undefined || v === null ? '' : String(v).trim());
const arr = (v) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);

/* ---------- Dashboard ---------- */
router.get('/stats', wrap(async (req, res) => {
  const [products, active, categories, banners, agg, top, byCat, recent] = await Promise.all([
    Product.countDocuments(), Product.countDocuments({ active: true }), Category.countDocuments(), Banner.countDocuments(),
    Product.aggregate([{ $group: { _id: null, clicks: { $sum: '$clicks' }, views: { $sum: '$views' } } }]),
    Product.find().sort({ clicks: -1 }).limit(6).select('name nameBn slug images clicks views price').lean(),
    Product.aggregate([{ $group: { _id: '$category', clicks: { $sum: '$clicks' }, count: { $sum: 1 } } }, { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } }, { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } }, { $project: { name: { $ifNull: ['$cat.name', 'Uncategorized'] }, clicks: 1, count: 1 } }, { $sort: { clicks: -1 } }]),
    Product.find().sort({ createdAt: -1 }).limit(5).select('name nameBn slug images createdAt active').lean(),
  ]);
  const t = agg[0] || { clicks: 0, views: 0 };
  res.json({ products, active, categories, banners, clicks: t.clicks, views: t.views, ctr: t.views ? +((t.clicks / t.views) * 100).toFixed(1) : 0, top, byCat, recent });
}));

/* ---------- Products ---------- */
function cleanProduct(b, res) {
  const name = str(b.name);
  if (!name) return bad(res, 'Product name is required');
  const price = num(b.price, -1);
  if (price < 0) return bad(res, 'Enter a valid price');
  const buyLink = str(b.buyLink);
  if (!isHttpUrl(buyLink)) return bad(res, 'Buy Now link must start with http:// or https://');
  const images = arr(b.images);
  if (!images.length) return bad(res, 'Add at least one image URL');
  if (images.some((u) => !isHttpUrl(u))) return bad(res, 'Every image must be a valid http(s) URL');
  const oldPrice = num(b.oldPrice, 0);
  const discount = oldPrice > price && oldPrice > 0 ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const data = {
    name, nameBn: str(b.nameBn), description: str(b.description), descriptionBn: str(b.descriptionBn),
    price, oldPrice: oldPrice > price ? oldPrice : 0, discount, images, brand: str(b.brand),
    tags: arr(b.tags), specs: (Array.isArray(b.specs) ? b.specs : []).map((s) => ({ key: str(s.key), value: str(s.value) })).filter((s) => s.key && s.value),
    buyLink, rating: Math.min(Math.max(num(b.rating, 4.5), 0), 5), reviewCount: Math.max(num(b.reviewCount, 0), 0),
    featured: !!b.featured, trending: !!b.trending, flashDeal: !!b.flashDeal, active: b.active !== false,
    flashEndsAt: b.flashDeal && b.flashEndsAt ? new Date(b.flashEndsAt) : null,
    category: b.category || null,
  };
  if (data.flashEndsAt && isNaN(data.flashEndsAt)) data.flashEndsAt = null;
  return data;
}

router.get('/products', wrap(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 15, 100);
  const filter = {};
  if (req.query.q) filter.$or = [{ name: new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }, { nameBn: new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }];
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status === 'active') filter.active = true;
  if (req.query.status === 'hidden') filter.active = false;
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('category', 'name nameBn').lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
}));
router.get('/products/:id', wrap(async (req, res) => {
  const p = await Product.findById(req.params.id).lean();
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
}));
router.post('/products', wrap(async (req, res) => {
  const data = cleanProduct(req.body, res); if (res.headersSent) return;
  const p = await Product.create({ ...data, slug: makeSlug(data.name) });
  res.status(201).json(p);
}));
router.put('/products/:id', wrap(async (req, res) => {
  const data = cleanProduct(req.body, res); if (res.headersSent) return;
  const p = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
}));
router.patch('/products/:id/toggle', wrap(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  p.active = !p.active; await p.save();
  res.json({ active: p.active });
}));
router.delete('/products/:id', wrap(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
}));
router.post('/products/bulk-delete', wrap(async (req, res) => {
  const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
  const r = await Product.deleteMany({ _id: { $in: ids } });
  res.json({ deleted: r.deletedCount });
}));

/* ---------- Categories ---------- */
const cleanCat = (b, res) => {
  const name = str(b.name); if (!name) return bad(res, 'Category name is required');
  return { name, nameBn: str(b.nameBn), icon: str(b.icon) || '🛍️', image: str(b.image), order: num(b.order, 0), active: b.active !== false };
};
router.get('/categories', wrap(async (req, res) => {
  const cats = await Category.find().sort({ order: 1, name: 1 }).lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json(cats.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })));
}));
router.post('/categories', wrap(async (req, res) => {
  const d = cleanCat(req.body, res); if (res.headersSent) return;
  res.status(201).json(await Category.create({ ...d, slug: makeSlug(d.name) }));
}));
router.put('/categories/:id', wrap(async (req, res) => {
  const d = cleanCat(req.body, res); if (res.headersSent) return;
  const c = await Category.findByIdAndUpdate(req.params.id, d, { new: true });
  if (!c) return res.status(404).json({ message: 'Category not found' });
  res.json(c);
}));
router.delete('/categories/:id', wrap(async (req, res) => {
  const n = await Product.countDocuments({ category: req.params.id });
  if (n) return bad(res, `This category has ${n} product(s). Move or delete them first.`);
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
}));

/* ---------- Banners ---------- */
const cleanBanner = (b, res) => {
  const title = str(b.title); if (!title) return bad(res, 'Banner title is required');
  const image = str(b.image); if (!isHttpUrl(image)) return bad(res, 'Banner image must be a valid http(s) URL');
  const link = str(b.link) || '/shop';
  if (!(link.startsWith('/') || isHttpUrl(link))) return bad(res, 'Link must start with / or http(s)://');
  const placement = ['hero', 'side', 'trio', 'duo', 'trio2'].includes(b.placement) ? b.placement : 'hero';
  const bgColor = /^#[0-9a-fA-F]{6}$/.test(str(b.bgColor)) ? str(b.bgColor) : '';
  return { placement, bgColor, title, titleBn: str(b.titleBn), subtitle: str(b.subtitle), subtitleBn: str(b.subtitleBn), image, ctaText: str(b.ctaText) || 'Shop now', ctaTextBn: str(b.ctaTextBn) || 'এখনই দেখুন', link, order: num(b.order, 0), active: b.active !== false };
};
router.get('/banners', wrap(async (req, res) => res.json(await Banner.find().sort({ order: 1 }).lean())));
router.post('/banners', wrap(async (req, res) => { const d = cleanBanner(req.body, res); if (res.headersSent) return; res.status(201).json(await Banner.create(d)); }));
router.put('/banners/:id', wrap(async (req, res) => {
  const d = cleanBanner(req.body, res); if (res.headersSent) return;
  const b = await Banner.findByIdAndUpdate(req.params.id, d, { new: true });
  if (!b) return res.status(404).json({ message: 'Banner not found' });
  res.json(b);
}));
router.delete('/banners/:id', wrap(async (req, res) => { await Banner.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); }));

/* ---------- Subscribers ---------- */
router.get('/subscribers', wrap(async (req, res) => res.json(await Subscriber.find().sort({ createdAt: -1 }).limit(5000).lean())));
router.delete('/subscribers/:id', wrap(async (req, res) => { await Subscriber.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); }));

/* ---------- Settings (site + ads) ---------- */
const SLOTS = ['homeMid', 'homeBottom', 'shopGrid', 'productSide', 'productBottom', 'footerTop'];
router.get('/settings', wrap(async (req, res) => res.json((await Setting.findOne({ key: 'main' }).lean()) || {})));
router.put('/settings', wrap(async (req, res) => {
  const b = req.body || {};
  const color = (v, d) => (/^#[0-9a-fA-F]{6}$/.test(str(v)) ? str(v) : d);
  const s = {
    siteName: str(b.siteName) || 'Kenakata', tagline: str(b.tagline), taglineBn: str(b.taglineBn), logoUrl: str(b.logoUrl),
    primaryColor: color(b.primaryColor, '#1f2a5c'), accentColor: color(b.accentColor, '#f5a524'),
    announcement: str(b.announcement), announcementBn: str(b.announcementBn), currency: str(b.currency) || '৳',
    contactEmail: str(b.contactEmail), phone: str(b.phone), address: str(b.address),
    social: { facebook: str(b.social?.facebook), instagram: str(b.social?.instagram), youtube: str(b.social?.youtube), tiktok: str(b.social?.tiktok) },
    topNote: str(b.topNote), topNoteBn: str(b.topNoteBn),
    home: {
      about: {
        enabled: b.home?.about?.enabled !== false, label: str(b.home?.about?.label), labelBn: str(b.home?.about?.labelBn), title: str(b.home?.about?.title), titleBn: str(b.home?.about?.titleBn),
        text: str(b.home?.about?.text), textBn: str(b.home?.about?.textBn), bullets: arr(b.home?.about?.bullets).slice(0, 8),
        image1: str(b.home?.about?.image1), image2: str(b.home?.about?.image2), ctaText: str(b.home?.about?.ctaText), ctaLink: str(b.home?.about?.ctaLink) || '/about',
      },
      newsletter: { enabled: b.home?.newsletter?.enabled !== false, title: str(b.home?.newsletter?.title), titleBn: str(b.home?.newsletter?.titleBn), subtitle: str(b.home?.newsletter?.subtitle), subtitleBn: str(b.home?.newsletter?.subtitleBn), image: str(b.home?.newsletter?.image) },
      testimonials: (Array.isArray(b.home?.testimonials) ? b.home.testimonials : []).map((t) => ({ name: str(t.name), text: str(t.text), rating: Math.min(Math.max(num(t.rating, 5), 1), 5), avatar: str(t.avatar) })).filter((t) => t.name && t.text).slice(0, 12),
    },
    disclosure: str(b.disclosure), disclosureBn: str(b.disclosureBn), seoTitle: str(b.seoTitle), seoDescription: str(b.seoDescription),
    ads: { enabled: !!b.ads?.enabled, gridEvery: Math.min(Math.max(num(b.ads?.gridEvery, 8), 4), 24), slots: {} },
  };
  if (s.logoUrl && !isHttpUrl(s.logoUrl)) return bad(res, 'Logo must be a valid http(s) URL');
  for (const u of [s.home.about.image1, s.home.about.image2, s.home.newsletter.image, ...s.home.testimonials.map((t) => t.avatar)]) if (u && !isHttpUrl(u)) return bad(res, 'Image links must start with http:// or https://');
  SLOTS.forEach((k) => {
    const x = b.ads?.slots?.[k] || {};
    s.ads.slots[k] = { enabled: !!x.enabled, code: String(x.code || '').slice(0, 20000), height: Math.min(Math.max(num(x.height, 90), 50), 700) };
  });
  const doc = await Setting.findOneAndUpdate({ key: 'main' }, { $set: s }, { new: true, upsert: true, setDefaultsOnInsert: true });
  res.json(doc);
}));

module.exports = router;
