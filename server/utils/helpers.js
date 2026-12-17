const slugify = (s = '') =>
  String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
const rand = () => Math.random().toString(36).slice(2, 7);
const makeSlug = (text) => `${slugify(text) || 'item'}-${rand()}`;
const isHttpUrl = (u) => { try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:'; } catch { return false; } };
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
module.exports = { slugify, makeSlug, isHttpUrl, wrap };
