import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api';
import { dict } from '../lib/i18n';
import { hexToRgb, readableOn } from '../lib/utils';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
const snap = (p) => ({ _id: p._id, slug: p.slug, name: p.name, nameBn: p.nameBn, price: p.price, oldPrice: p.oldPrice, discount: p.discount, images: (p.images || []).slice(0, 2), brand: p.brand, rating: p.rating, reviewCount: p.reviewCount, category: p.category && { name: p.category.name, nameBn: p.category.nameBn, slug: p.category.slug }, trending: p.trending, flashDeal: p.flashDeal, flashEndsAt: p.flashEndsAt });

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [lang, setLangState] = useState(() => (localStorage.getItem('kk_lang') === 'bn' ? 'bn' : 'en'));
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [wishlist, setWishlist] = useState(() => read('kk_wish', []));
  const [recent, setRecent] = useState(() => read('kk_recent', []));
  const [toasts, setToasts] = useState([]);
  const tid = useRef(0);

  useEffect(() => { api.settings().then(setSettings).catch(() => setSettings({})); }, []);
  useEffect(() => { document.documentElement.lang = lang; localStorage.setItem('kk_lang', lang); }, [lang]);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('kk_theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => write('kk_wish', wishlist), [wishlist]);
  useEffect(() => write('kk_recent', recent), [recent]);

  // Apply brand colours from admin settings. The old default blue/orange from earlier versions is ignored so the theme stays green/yellow.
  useEffect(() => {
    if (!settings) return;
    const OLD = ['#1f2a5c', '#f5a524'];
    const useP = settings.primaryColor && !OLD.includes(settings.primaryColor.toLowerCase());
    const useA = settings.accentColor && !OLD.includes(settings.accentColor.toLowerCase());
    let css = ':root{';
    if (useP && hexToRgb(settings.primaryColor)) css += `--brand:${hexToRgb(settings.primaryColor)};--brand-ink:${readableOn(settings.primaryColor)};`;
    if (useA && hexToRgb(settings.accentColor)) css += `--accent:${hexToRgb(settings.accentColor)};--accent-ink:${readableOn(settings.accentColor)};`;
    css += '}';
    let el = document.getElementById('kk-brand');
    if (!el) { el = document.createElement('style'); el.id = 'kk-brand'; document.head.appendChild(el); }
    el.textContent = css;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', useP ? settings.primaryColor : '#2db57f');
  }, [settings]);

  const t = useCallback((k) => dict[lang][k] ?? dict.en[k] ?? k, [lang]);
  const nf = useMemo(() => new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 0 }), [lang]);
  const cur = settings?.currency || '৳';
  const price = useCallback((n) => `${cur}${nf.format(Math.round(Number(n) || 0))}`, [cur, nf]);
  const num = useCallback((n) => nf.format(Number(n) || 0), [nf]);
  const df = useMemo(() => new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), [lang]);
  const dec = useCallback((n) => df.format(Number(n) || 0), [df]);
  const loc = useCallback((o, f) => (o ? (lang === 'bn' && o[`${f}Bn`] ? o[`${f}Bn`] : o[f]) || '' : ''), [lang]);

  const toast = useCallback((msg, type = 'info') => {
    const id = ++tid.current;
    setToasts((x) => [...x.slice(-2), { id, msg, type }]);
    setTimeout(() => setToasts((x) => x.filter((i) => i.id !== id)), 2800);
  }, []);

  const toggleWish = useCallback((p) => {
    setWishlist((w) => {
      const has = w.some((i) => i.slug === p.slug);
      toast(has ? dict[lang].removed : dict[lang].added);
      return has ? w.filter((i) => i.slug !== p.slug) : [snap(p), ...w].slice(0, 100);
    });
  }, [lang, toast]);
  const isWished = useCallback((slug) => wishlist.some((i) => i.slug === slug), [wishlist]);
  const pushRecent = useCallback((p) => setRecent((r) => [snap(p), ...r.filter((i) => i.slug !== p.slug)].slice(0, 12)), []);

  const value = { settings, lang, setLang: (l) => setLangState(l === 'bn' ? 'bn' : 'en'), dark, toggleDark: () => setDark((d) => !d), t, price, num, dec, loc, toast, toasts, wishlist, toggleWish, isWished, recent, pushRecent };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
