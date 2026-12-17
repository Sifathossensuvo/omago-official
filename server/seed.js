// Adds demo data so the store looks alive on first run. Safe to run once; use `npm run seed -- --reset` to wipe and re-create demo data.
require('dotenv').config();
const mongoose = require('mongoose');
const { Category, Product, Banner } = require('./models');
const { makeSlug } = require('./utils/helpers');

const img = (seed, w = 800, h = 800) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const cats = [
  ['Electronics', 'ইলেকট্রনিক্স', '🎧'], ['Fashion', 'ফ্যাশন', '👕'], ['Home & Living', 'হোম ও লিভিং', '🛋️'],
  ['Beauty', 'বিউটি', '💄'], ['Sports & Fitness', 'স্পোর্টস ও ফিটনেস', '🏏'], ['Kids & Toys', 'শিশু ও খেলনা', '🧸'],
];
const items = [
  ['Wireless Noise-Cancelling Headphones', 'ওয়্যারলেস নয়েজ-ক্যান্সেলিং হেডফোন', 0, 4990, 7500, 'SoundPeak'],
  ['Smart Fitness Watch Pro', 'স্মার্ট ফিটনেস ওয়াচ প্রো', 0, 3290, 4999, 'FitLoop'],
  ['Portable Bluetooth Speaker', 'পোর্টেবল ব্লুটুথ স্পিকার', 0, 1850, 2600, 'BoomBox'],
  ['20000mAh Power Bank', '২০০০০ এমএএইচ পাওয়ার ব্যাংক', 0, 1650, 2200, 'VoltOne'],
  ['Classic Cotton Panjabi', 'ক্লাসিক কটন পাঞ্জাবি', 1, 1490, 1990, 'Dhoroni'],
  ['Everyday Canvas Sneakers', 'এভরিডে ক্যানভাস স্নিকার্স', 1, 1790, 2490, 'StrideCo'],
  ['Leather Slim Wallet', 'লেদার স্লিম ওয়ালেট', 1, 690, 990, 'Hide&Co'],
  ['Minimal Ceramic Table Lamp', 'মিনিমাল সিরামিক টেবিল ল্যাম্প', 2, 1250, 1750, 'Lumo'],
  ['Memory Foam Pillow Set', 'মেমোরি ফোম বালিশ সেট', 2, 1990, 2800, 'DreamNest'],
  ['Non-stick Cookware Set (5 pcs)', 'নন-স্টিক কুকওয়্যার সেট (৫ পিস)', 2, 3450, 4800, 'ChefMate'],
  ['Vitamin C Face Serum', 'ভিটামিন সি ফেস সিরাম', 3, 890, 1290, 'GlowLab'],
  ['Hydrating Matte Lip Set', 'হাইড্রেটিং ম্যাট লিপ সেট', 3, 760, 1100, 'Rouge'],
  ['Adjustable Dumbbell Pair', 'অ্যাডজাস্টেবল ডাম্বেল জোড়া', 4, 2990, 3900, 'IronEdge'],
  ['Non-slip Yoga Mat', 'নন-স্লিপ যোগা ম্যাট', 4, 950, 1400, 'FlexZone'],
  ['Cricket Bat (English Willow)', 'ক্রিকেট ব্যাট (ইংলিশ উইলো)', 4, 5200, 6800, 'Willowby'],
  ['Wooden Building Blocks (100 pcs)', 'কাঠের বিল্ডিং ব্লক (১০০ পিস)', 5, 980, 1350, 'TinyBuild'],
  ['Remote Control Racing Car', 'রিমোট কন্ট্রোল রেসিং কার', 5, 1590, 2200, 'Zoomy'],
  ['Mechanical Gaming Keyboard', 'মেকানিক্যাল গেমিং কিবোর্ড', 0, 3890, 5200, 'KeyForge'],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (process.argv.includes('--reset')) { await Promise.all([Category.deleteMany({}), Product.deleteMany({}), Banner.deleteMany({})]); }
  else if (await Product.countDocuments()) { console.log('Products already exist. Use --reset to wipe and re-create demo data.'); return mongoose.disconnect(); }

  const c = await Category.insertMany(cats.map(([name, nameBn, icon], i) => ({ name, nameBn, icon, order: i, slug: makeSlug(name), image: img('cat' + i, 600, 400) })));
  const B = (placement, order, title, titleBn, subtitle, subtitleBn, seed, w, h, extra = {}) => ({ placement, order, title, titleBn, subtitle, subtitleBn, image: img(seed, w, h), ctaText: 'Shop Now', ctaTextBn: 'এখনই দেখুন', link: '/shop', ...extra });
  await Banner.insertMany([
    B('hero', 0, 'Big *winter* savings are here', 'শীতের বড় *সেভিংস* শুরু', 'Hand-picked deals', 'বাছাই করা অফার', 'hero1', 1700, 1020, { link: '/shop?flash=1', bgColor: '#eef1f5' }),
    B('hero', 1, 'Upgrade your *everyday* tech', 'প্রতিদিনের *টেক* আপগ্রেড করুন', 'Smart picks', 'স্মার্ট বাছাই', 'hero2', 1700, 1020, { bgColor: '#eef1f5' }),
    B('hero', 2, 'Make your home feel *new*', 'ঘরকে দিন *নতুন* রূপ', 'Home & living', 'হোম ও লিভিং', 'hero3', 1700, 1020, { bgColor: '#eef1f5' }),
    B('side', 0, 'Sweet *Fresh* Gadgets Daily', 'প্রতিদিন নতুন *গ্যাজেট*', 'Only this week', 'শুধু এই সপ্তাহে', 'side1', 600, 500, { bgColor: '#ece5d9' }),
    B('side', 1, 'Nutritious Style Everyday', 'প্রতিদিনের স্টাইল', '-12% Off', '-১২% ছাড়', 'side2', 600, 500, { bgColor: '#e4efd5' }),
    B('trio', 0, 'Fresh *Nutritious* Crisp Deals', 'সেরা *অফার* এক জায়গায়', 'Biggest Deals', 'সেরা ডিল', 'trio1', 1040, 700),
    B('trio', 1, 'Save Big On Top Picks', 'সেরা পণ্যে বড় সাশ্রয়', '-20% Off', '-২০% ছাড়', 'trio2', 1040, 700),
    B('trio', 2, 'Experience The *Best* Fashion', 'সেরা *ফ্যাশন* অভিজ্ঞতা', 'Up To 50% Off', '৫০% পর্যন্ত ছাড়', 'trio3', 1040, 700),
    B('duo', 0, 'Fresh Picks Big *Discount* For Offer Sale', 'বড় *ছাড়ে* বাছাই করা পণ্য', 'Biggest Deals', 'সেরা ডিল', 'duo1', 700, 600, { bgColor: '#e4efd5' }),
    B('duo', 1, 'Daily New Deals Added From Morning To Night', 'সকাল থেকে রাত নতুন ডিল যোগ হয়', 'Get All Latest Offers In Your Store', 'সব নতুন অফার এক জায়গায়', 'duo2', 900, 600, { bgColor: '#ece5d9' }),
    B('trio2', 0, 'Nature\'s Best *Fresh* Every Day', 'প্রতিদিন সেরা *মান*', 'Only this week', 'শুধু এই সপ্তাহে', 'tb1', 1040, 700),
    B('trio2', 1, 'Smart Living Home Delivered With Love', 'আপনার জন্য স্মার্ট লিভিং', 'Top Picks', 'সেরা বাছাই', 'tb2', 1040, 700),
    B('trio2', 2, 'Healthy Lifestyle *Organic* Juicy Every Fruits', 'স্বাস্থ্যকর জীবনযাপন', 'New Arrival', 'নতুন এসেছে', 'tb3', 1040, 700),
  ]);
  const inDays = (d) => new Date(Date.now() + d * 864e5);
  await Product.insertMany(items.map(([name, nameBn, ci, price, oldPrice, brand], i) => ({
    name, nameBn, slug: makeSlug(name), brand, price, oldPrice, discount: Math.round(((oldPrice - price) / oldPrice) * 100),
    category: c[ci]._id, images: [img(`p${i}a`), img(`p${i}b`), img(`p${i}c`)],
    description: `${name} by ${brand}. Built for daily use, with quality materials and a design that lasts.\n\nA great pick if you want reliable performance without overpaying.`,
    descriptionBn: `${brand} এর ${nameBn}। প্রতিদিনের ব্যবহারের জন্য তৈরি, মানসম্মত উপাদান ও টেকসই ডিজাইন।\n\nঅতিরিক্ত দাম না দিয়ে নির্ভরযোগ্য পণ্য চাইলে দারুণ পছন্দ।`,
    specs: [{ key: 'Brand', value: brand }, { key: 'Warranty', value: '6 months' }, { key: 'Origin', value: 'Imported' }],
    tags: [brand.toLowerCase(), cats[ci][0].toLowerCase()],
    buyLink: 'https://example.com/?replace-with-your-partner-link', rating: +(4 + (i % 10) / 10).toFixed(1), reviewCount: 20 + i * 13,
    featured: i % 3 === 0, trending: i % 2 === 0, flashDeal: i % 4 === 1, flashEndsAt: i % 4 === 1 ? inDays(3) : null, active: true,
  })));
  console.log('Demo data added. Replace the placeholder Buy Now links from the admin panel.');
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
