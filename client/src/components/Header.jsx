import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Heart, Moon, Sun, Menu, X, Languages, Home, LayoutGrid, ShoppingBag, Clock, ChevronDown, ChevronRight, PhoneCall, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAsync } from '../lib/hooks';
import { api } from '../lib/api';

export function Logo({ className = '' }) {
  const { settings } = useApp();
  const name = settings?.siteName || 'Kenakata';
  return (
    <Link to="/" className={`flex min-w-0 items-center gap-2 ${className}`} aria-label={name}>
      {settings?.logoUrl ? <img src={settings.logoUrl} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover sm:h-10 sm:w-10" /> : (
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-brand-ink sm:h-10 sm:w-10"><ShoppingBag size={20} strokeWidth={2.4} /></span>
      )}
      <span className="truncate text-[22px] font-bold tracking-tight text-ink sm:text-[28px]">{name}</span>
    </Link>
  );
}

// Vertical category list used in the home sidebar and in the header dropdown
export function CategoryList({ cats = [], onPick, className = '' }) {
  const { t, loc } = useApp();
  const shown = cats.slice(0, 10);
  return (
    <ul className={`rounded-[10px] border border-line bg-surface py-2.5 ${className}`}>
      {shown.map((c) => (
        <li key={c._id} className="px-5">
          <Link to={`/shop?category=${c.slug}`} onClick={onPick} className="flex items-center gap-3 border-b border-line py-[9px] text-[15px] font-semibold text-ink transition hover:text-brand">
            <span className="grid w-6 shrink-0 place-items-center text-lg grayscale transition group-hover:grayscale-0">{c.icon}</span>
            <span className="min-w-0 flex-1 truncate">{loc(c, 'name')}</span>
            <ChevronRight size={15} className="shrink-0 text-muted" />
          </Link>
        </li>
      ))}
      <li className="px-5">
        <Link to="/shop" onClick={onPick} className="flex items-center gap-3 py-[9px] text-[15px] font-semibold text-ink transition hover:text-brand">
          <span className="grid w-6 shrink-0 place-items-center text-muted"><LayoutGrid size={18} /></span>
          <span className="flex-1">{cats.length > 10 ? t('more') : t('allCategories')}</span><ChevronDown size={15} className="text-muted" />
        </Link>
      </li>
    </ul>
  );
}

function Circle({ children, badge, className = '', ...rest }) {
  return (
    <button {...rest} className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand hover:text-brand sm:h-[46px] sm:w-[46px] ${className}`}>
      {children}
      {badge > 0 && <span className="absolute -right-1.5 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1 text-[13px] font-semibold text-brand-ink">{badge}</span>}
    </button>
  );
}

export default function Header() {
  const { settings, t, lang, setLang, dark, toggleDark, wishlist, num, loc } = useApp();
  const nav = useNavigate();
  const location = useLocation();
  const [sp] = useSearchParams();
  const [q, setQ] = useState(sp.get('q') || '');
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const ddRef = useRef(null);
  const { data: cats } = useAsync(() => api.categories().catch(() => []), []);
  const list = cats || [];

  useEffect(() => { setOpen(false); setDd(false); }, [location.pathname, location.search]);
  useEffect(() => { setQ(new URLSearchParams(location.search).get('q') || ''); }, [location.search]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  useEffect(() => {
    const h = (e) => { if (ddRef.current && !ddRef.current.contains(e.target)) setDd(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);

  const submit = (e) => { e.preventDefault(); const v = q.trim(); nav(v ? `/shop?q=${encodeURIComponent(v)}` : '/shop'); };
  const ann = loc(settings, 'announcement');
  const note = loc(settings, 'topNote');
  const toggleLang = () => setLang(lang === 'en' ? 'bn' : 'en');

  const SearchBox = (
    <form onSubmit={submit} role="search" className="flex w-full min-w-0">
      <input value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 rounded-l-full border-0 bg-sunken px-5 py-3 text-sm font-medium text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-brand/30 sm:px-7 sm:py-3.5" placeholder={t('search')} aria-label={t('search')} />
      <button type="submit" aria-label={t('searchBtn')} className="grid shrink-0 place-items-center rounded-r-full bg-brand px-5 text-brand-ink transition hover:brightness-95 sm:px-9"><Search size={20} /></button>
    </form>
  );

  return (
    <>
      {/* promo strip + info strip (scroll away) */}
      {ann && (
        <div className="bg-sunken">
          <div className="container-x flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-1.5 text-center text-[13px] font-semibold text-ink sm:py-2 sm:text-sm">
            <span>{ann}</span>
            <Link to="/shop?flash=1" className="rounded-full bg-accent px-3.5 py-0.5 text-[13px] font-semibold text-white transition hover:brightness-95 sm:py-[3px]">{t('shopNow')}</Link>
          </div>
        </div>
      )}
      <div className="hidden border-b border-line bg-surface lg:block">
        <div className="container-x flex items-center justify-between py-1.5 text-[15px] text-ink">
          <span className="flex items-center gap-2"><Clock size={15} />{note}</span>
          <div className="flex items-center gap-0 divide-x divide-line">
            <button onClick={toggleLang} className="flex items-center gap-1 pr-5 transition hover:text-brand" aria-label={t('language')}>{lang === 'en' ? 'English' : 'বাংলা'}<ChevronDown size={14} /></button>
            <Link to="/wishlist" className="px-5 transition hover:text-brand">{t('wishlist')}</Link>
            <Link to="/about" className="px-5 transition hover:text-brand">{t('aboutUs')}</Link>
            <Link to="/contact" className="pl-5 transition hover:text-brand">{t('contact')}</Link>
          </div>
        </div>
      </div>

      {/* sticky main header */}
      <header className="sticky top-0 z-50 border-b border-line bg-surface">
        <div className="container-x flex items-center gap-2 py-2.5 sm:gap-4 lg:gap-8 lg:py-[18px]">
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink hover:bg-sunken lg:hidden" onClick={() => setOpen(true)} aria-label={t('menu')}><Menu size={24} /></button>
          <Logo className="lg:w-[260px] lg:shrink-0" />
          <div className="hidden min-w-0 flex-1 lg:block">{SearchBox}</div>
          {settings?.phone && (
            <a href={`tel:${settings.phone}`} className="hidden shrink-0 items-center gap-2.5 xl:flex" aria-label={t('callAnytime')}>
              <PhoneCall size={24} className="text-ink" />
              <span className="leading-tight"><span className="block text-[15px] text-ink">{t('callAnytime')}</span><span className="block text-xl font-bold text-brand">{settings.phone}</span></span>
            </a>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3.5 lg:ml-0">
            <Circle onClick={toggleLang} aria-label={t('language')}><Languages size={20} /></Circle>
            <Circle onClick={toggleDark} aria-label={t('darkMode')}>{dark ? <Sun size={20} /> : <Moon size={20} />}</Circle>
            <Link to="/wishlist" aria-label={t('wishlist')} className="relative hidden h-[46px] w-[46px] shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand hover:text-brand sm:grid">
              <Heart size={21} />
              {wishlist.length > 0 && <span className="absolute -right-1.5 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1 text-[13px] font-semibold text-brand-ink">{num(wishlist.length)}</span>}
            </Link>
          </div>
        </div>
        <div className="container-x pb-2.5 lg:hidden">{SearchBox}</div>

        {/* green navigation bar */}
        <nav className="hidden bg-brand lg:block" aria-label={t('categories')}>
          <div className="container-x flex items-stretch">
            <div className="relative w-[280px] shrink-0 py-2" ref={ddRef} onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
              <button onClick={() => setDd((x) => !x)} aria-expanded={dd} className="flex w-full items-center gap-2.5 rounded-full bg-accent px-5 py-2.5 text-base font-bold text-white transition hover:brightness-95">
                <LayoutGrid size={22} /><span className="flex-1 text-left">{t('shopByCategories')}</span><ChevronDown size={16} className={`transition ${dd ? 'rotate-180' : ''}`} />
              </button>
              {dd && <div className="absolute left-0 top-full z-50 w-[280px] animate-pop pt-1 shadow-lift"><CategoryList cats={list} onPick={() => setDd(false)} /></div>}
            </div>
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-8 overflow-x-auto px-6 text-base font-bold text-white">
              {list.slice(0, 6).map((c, i) => <Link key={c._id} to={`/shop?category=${c.slug}`} className={`whitespace-nowrap py-4 transition hover:opacity-80 ${i >= 3 ? 'hidden xl:block' : ''}`}>{loc(c, 'name')}</Link>)}
              <NavLink to="/shop" end className="whitespace-nowrap py-4 transition hover:opacity-80">{t('shop')}</NavLink>
            </div>
            <Link to="/shop?flash=1" className="flex shrink-0 items-center gap-2 pl-4 text-base font-bold text-white transition hover:opacity-80"><Flame size={22} className="fill-white" />{t('hotDeals')}</Link>
          </div>
        </nav>

        {open && (
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="animate-rise absolute inset-y-0 left-0 flex w-[84%] max-w-sm flex-col bg-surface shadow-lift">
              <div className="flex items-center justify-between border-b border-line p-4"><Logo /><button className="grid h-10 w-10 place-items-center rounded-full hover:bg-sunken" onClick={() => setOpen(false)} aria-label={t('close')}><X size={22} /></button></div>
              <div className="flex-1 overflow-y-auto p-3">
                <Link to="/shop?flash=1" className="mb-2 flex items-center gap-3 rounded-full bg-brand px-4 py-3 font-bold text-brand-ink"><Flame size={18} className="fill-current" />{t('hotDeals')}</Link>
                <Link to="/shop" className="flex items-center gap-3 rounded-lg px-3 py-3 font-semibold hover:bg-sunken"><LayoutGrid size={18} />{t('allCategories')}</Link>
                <div className="my-2 border-t border-line" />
                {list.map((c) => <Link key={c._id} to={`/shop?category=${c.slug}`} className="flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-semibold hover:bg-sunken"><span className="w-6 text-center text-lg">{c.icon}</span>{loc(c, 'name')}</Link>)}
                <div className="my-2 border-t border-line" />
                <Link to="/about" className="block rounded-lg px-3 py-3 text-sm font-semibold hover:bg-sunken">{t('aboutUs')}</Link>
                <Link to="/contact" className="block rounded-lg px-3 py-3 text-sm font-semibold hover:bg-sunken">{t('contact')}</Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export function MobileTabBar() {
  const { t, wishlist, num } = useApp();
  const cls = ({ isActive }) => `relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${isActive ? 'text-brand' : 'text-muted'}`;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Primary">
      <NavLink to="/" end className={cls}><Home size={20} />{t('home')}</NavLink>
      <NavLink to="/shop" className={cls}><LayoutGrid size={20} />{t('shop')}</NavLink>
      <NavLink to="/wishlist" className={cls}><Heart size={20} />{t('wishlist')}{wishlist.length > 0 && <span className="absolute right-[calc(50%-22px)] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-brand-ink">{num(wishlist.length)}</span>}</NavLink>
    </nav>
  );
}
