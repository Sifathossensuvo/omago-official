const mongoose = require('mongoose');
const { Schema } = mongoose;
const opts = { timestamps: true };

const User = mongoose.model('User', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name: { type: String, default: 'Admin' },
}, opts));

const Category = mongoose.model('Category', new Schema({
  name: { type: String, required: true, trim: true },
  nameBn: { type: String, default: '', trim: true },
  slug: { type: String, required: true, unique: true },
  icon: { type: String, default: '🛍️' },
  image: { type: String, default: '' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, opts));

const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
  nameBn: { type: String, default: '', trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, default: '' },
  descriptionBn: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 },
  images: { type: [String], default: [] },
  category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
  brand: { type: String, default: '', trim: true },
  tags: { type: [String], default: [] },
  specs: { type: [{ key: String, value: String, _id: false }], default: [] },
  buyLink: { type: String, required: true, trim: true },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 },
  featured: { type: Boolean, default: false },
  trending: { type: Boolean, default: false },
  flashDeal: { type: Boolean, default: false },
  flashEndsAt: { type: Date, default: null },
  active: { type: Boolean, default: true, index: true },
  clicks: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
}, opts);
productSchema.index({ name: 'text', nameBn: 'text', brand: 'text', tags: 'text' });
const Product = mongoose.model('Product', productSchema);

const Banner = mongoose.model('Banner', new Schema({
  title: { type: String, required: true },
  titleBn: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  subtitleBn: { type: String, default: '' },
  image: { type: String, required: true },
  ctaText: { type: String, default: 'Shop now' },
  ctaTextBn: { type: String, default: 'এখনই দেখুন' },
  link: { type: String, default: '/shop' },
  placement: { type: String, enum: ['hero', 'side', 'trio', 'duo', 'trio2'], default: 'hero' },
  bgColor: { type: String, default: '' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, opts));

const slot = () => ({ enabled: { type: Boolean, default: false }, code: { type: String, default: '' }, height: { type: Number, default: 90 } });
const Setting = mongoose.model('Setting', new Schema({
  key: { type: String, default: 'main', unique: true },
  siteName: { type: String, default: 'Kenakata' },
  tagline: { type: String, default: 'Everything you love, in one place' },
  taglineBn: { type: String, default: 'যা কিছু ভালোবাসেন, সব এক জায়গায়' },
  logoUrl: { type: String, default: '' },
  primaryColor: { type: String, default: '#2db57f' },
  accentColor: { type: String, default: '#fdc040' },
  announcement: { type: String, default: 'New deals added every day' },
  announcementBn: { type: String, default: 'প্রতিদিন যোগ হচ্ছে নতুন অফার' },
  currency: { type: String, default: '৳' },
  contactEmail: { type: String, default: '' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  social: { facebook: { type: String, default: '' }, instagram: { type: String, default: '' }, youtube: { type: String, default: '' }, tiktok: { type: String, default: '' } },
  disclosure: { type: String, default: 'We showcase products from partner stores. Purchases are completed on the partner store, which handles payment, delivery and returns.' },
  disclosureBn: { type: String, default: 'আমরা পার্টনার স্টোরের পণ্য দেখাই। কেনাকাটা পার্টনার স্টোরে সম্পন্ন হয়, পেমেন্ট, ডেলিভারি ও রিটার্ন তারাই দেখে।' },
  topNote: { type: String, default: 'Hand-picked deals, updated every day' },
  topNoteBn: { type: String, default: 'প্রতিদিন হালনাগাদ করা বাছাই করা ডিল' },
  home: {
    about: {
      enabled: { type: Boolean, default: true },
      label: { type: String, default: 'About us' }, labelBn: { type: String, default: 'আমাদের সম্পর্কে' },
      title: { type: String, default: 'We Believe In Finding The Best Deals For You' }, titleBn: { type: String, default: 'আমরা আপনার জন্য সেরা ডিল খুঁজে আনি' },
      text: { type: String, default: 'Our team hand-picks quality products from trusted partner stores and brings them together in one clean, fast place, so you can compare, choose and save without endless searching.' },
      textBn: { type: String, default: 'আমাদের টিম বিশ্বস্ত পার্টনার স্টোর থেকে মানসম্মত পণ্য বাছাই করে এক জায়গায় সাজিয়ে রাখে, যাতে আপনি সহজে তুলনা করে সাশ্রয়ে কিনতে পারেন।' },
      bullets: { type: [String], default: ['Hand-picked products', 'Honest prices and ratings', 'New deals every day'] },
      image1: { type: String, default: '' }, image2: { type: String, default: '' },
      ctaText: { type: String, default: 'Read More' }, ctaLink: { type: String, default: '/about' },
    },
    newsletter: {
      enabled: { type: Boolean, default: true },
      title: { type: String, default: 'Join our newsletter' }, titleBn: { type: String, default: 'আমাদের নিউজলেটারে যোগ দিন' },
      subtitle: { type: String, default: 'Get all latest information on events, sales and offers' }, subtitleBn: { type: String, default: 'নতুন অফার ও সেলের খবর সবার আগে পান' },
      image: { type: String, default: '' },
    },
    testimonials: { type: [{ name: String, text: String, rating: { type: Number, default: 5 }, avatar: { type: String, default: '' }, _id: false }], default: [] },
  },
  seoTitle: { type: String, default: '' },
  seoDescription: { type: String, default: '' },
  ads: {
    enabled: { type: Boolean, default: false },
    slots: { homeMid: slot(), homeBottom: slot(), shopGrid: slot(), productSide: slot(), productBottom: slot(), footerTop: slot() },
    gridEvery: { type: Number, default: 8, min: 4, max: 24 },
  },
}, opts));

const Subscriber = mongoose.model('Subscriber', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
}, opts));

module.exports = { User, Category, Product, Banner, Setting, Subscriber };
