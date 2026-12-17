import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, BadgePercent, Gift, ShieldCheck, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAsync, useBuy, useSeo } from '../lib/hooks';
import { api } from '../lib/api';
import { onImgError, splitHighlight } from '../lib/utils';
import { SectionHead, Section, ErrorBox, GridSkeleton, Countdown, Rail, Stars } from '../components/ui';
import ProductCard from '../components/ProductCard';
import AdSlot from '../components/AdSlot';
import { CategoryList } from '../components/Header';

const DEFAULT_ABOUT = {
  label: 'About us', labelBn: 'আমাদের সম্পর্কে', title: 'We Believe In Finding The Best Deals For You', titleBn: 'আমরা আপনার জন্য সেরা ডিল খুঁজে আনি',
  text: 'Our team hand-picks quality products from trusted partner stores and brings them together in one clean, fast place, so you can compare, choose and save without endless searching.',
  textBn: 'আমাদের টিম বিশ্বস্ত পার্টনার স্টোর থেকে মানসম্মত পণ্য বাছাই করে এক জায়গায় সাজিয়ে রাখে, যাতে আপনি সহজে তুলনা করে সাশ্রয়ে কিনতে পারেন।',
  bullets: ['Hand-picked products', 'Honest prices and ratings', 'New deals every day'], ctaText: 'Read More', ctaLink: '/about',
};

function Title({ text, hl = 'text-accent' }) {
  return splitHighlight(text).map((p, i) => (p.hl ? <span key={i} className={hl}>{p.t}</span> : <span key={i}>{p.t}</span>));
}
function BLink({ to, className, children, ...rest }) {
  return /^https?:/i.test(to || '') ? <a href={to} target="_blank" rel="noopener noreferrer" className={className} {...rest}>{children}</a> : <Link to={to || '/shop'} className={className} {...rest}>{children}</Link>;
}
const cta = (b, lang) => (lang === 'bn' ? b.ctaTextBn || b.ctaText : b.ctaText) || 'Shop Now';

/* ---------- Hero slider ---------- */
function Hero({ banners }) {
  const { loc, lang, settings, t } = useApp();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const touch = useRef(null);
  const n = banners.length;
  const go = useCallback((d) => setI((x) => (x + d + n) % n), [n]);
  useEffect(() => { if (n < 2 || hover) return undefined; const id = setInterval(() => go(1), 6500); return () => clearInterval(id); }, [n, hover, go]);
  useEffect(() => { if (i >= n) setI(0); }, [n, i]);

  if (!n) {
    return (
      <div className="relative flex min-h-[240px] items-center overflow-hidden rounded-[10px] bg-sunken p-6 sm:min-h-[340px] sm:p-12 lg:min-h-[510px]">
        <div><p className="font-semibold text-brand">{settings?.siteName}</p><h1 className="mt-1 max-w-xl text-3xl font-bold leading-tight text-ink sm:text-5xl">{loc(settings, 'tagline')}</h1>
          <Link to="/shop" className="btn btn-brand mt-6 !px-8 !py-3">{t('startShopping')}</Link></div>
      </div>
    );
  }
  return (
    <div className="relative h-[250px] overflow-hidden rounded-[10px] sm:h-[360px] lg:h-[510px]" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (touch.current === null) return; const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); touch.current = null; }} aria-roledescription="carousel">
      <div className="flex h-full transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {banners.map((b, k) => {
          const bg = b.bgColor || '#eef1f5';
          return (
            <div key={b._id} className="relative h-full w-full shrink-0 text-[#243846]" style={{ backgroundColor: bg }} aria-hidden={k !== i}>
              <img src={b.image} alt="" onError={onImgError} loading={k === 0 ? 'eager' : 'lazy'} className="absolute inset-y-0 right-0 h-full w-full object-cover object-right sm:w-[72%]" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${bg} 0%, ${bg}F2 38%, ${bg}99 58%, ${bg}00 82%)` }} />
              <div className="relative flex h-full max-w-[620px] flex-col justify-center px-6 pb-6 sm:px-12 sm:pb-0 lg:px-[52px]">
                {loc(b, 'subtitle') && <p className="text-sm font-semibold text-brand sm:text-lg">{loc(b, 'subtitle')}</p>}
                <h1 className="mt-1 line-clamp-3 break-words text-[26px] font-bold leading-[1.12] sm:mt-2 sm:text-[40px] lg:text-[52px]"><Title text={loc(b, 'title')} hl="text-brand" /></h1>
                <BLink to={b.link} tabIndex={k === i ? 0 : -1} className="btn btn-brand mt-4 w-fit !px-8 !py-3 sm:mt-7">{cta(b, lang)}</BLink>
              </div>
            </div>
          );
        })}
      </div>
      {n > 1 && <div className="absolute bottom-4 left-6 flex gap-1.5 sm:bottom-5 sm:left-12 lg:left-[52px]">{banners.map((b, k) => <button key={b._id} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-[10px] rounded-full transition-all ${k === i ? 'w-10 bg-brand' : 'w-[10px] bg-white shadow'}`} />)}</div>}
    </div>
  );
}

function SideBanner({ b }) {
  const { loc, lang } = useApp();
  const bg = b.bgColor || '#ece5d9';
  return (
    <div className="relative h-[200px] overflow-hidden rounded-[10px] text-[#243846] sm:h-[220px] xl:h-[245px]" style={{ backgroundColor: bg }}>
      <img src={b.image} alt="" loading="lazy" onError={onImgError} className="absolute inset-y-0 right-0 h-full w-[52%] object-cover" />
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${bg} 38%, ${bg}CC 55%, ${bg}00 80%)` }} />
      <div className="relative flex h-full max-w-[75%] flex-col justify-center px-6 sm:max-w-[68%] sm:px-[30px]">
        {loc(b, 'subtitle') && <p className="text-[15px] font-semibold text-sale">{loc(b, 'subtitle')}</p>}
        <h3 className="mt-1 line-clamp-3 break-words text-[22px] font-bold leading-[1.2] sm:text-[26px]"><Title text={loc(b, 'title')} hl="text-brand" /></h3>
        <BLink to={b.link} className="btn btn-brand mt-3 w-fit !px-6 !py-2 !text-[15px]">{cta(b, lang)}</BLink>
      </div>
    </div>
  );
}

function ImageBanner({ b }) {
  const { loc, lang } = useApp();
  return (
    <div className="relative h-[220px] overflow-hidden rounded-[10px] bg-[#2b3a42] text-white sm:h-[300px] xl:h-[350px]">
      <img src={b.image} alt="" loading="lazy" onError={onImgError} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-transparent" />
      <div className="relative flex h-full max-w-[72%] flex-col justify-center px-6 sm:px-9">
        {loc(b, 'subtitle') && <p className="text-[15px] font-semibold">{loc(b, 'subtitle')}</p>}
        <h3 className="mt-1.5 line-clamp-4 break-words text-2xl font-bold leading-[1.2] sm:text-[30px]"><Title text={loc(b, 'title')} /></h3>
        <BLink to={b.link} className="btn btn-brand mt-4 w-fit !px-6 !py-2 !text-[15px]">{cta(b, lang)}</BLink>
      </div>
    </div>
  );
}

function WideBanner({ b }) {
  const { loc, lang } = useApp();
  const bg = b.bgColor || '#ece5d9';
  return (
    <div className="relative h-[220px] overflow-hidden rounded-[10px] text-[#243846] sm:h-[260px] lg:h-[305px]" style={{ backgroundColor: bg }}>
      <img src={b.image} alt="" loading="lazy" onError={onImgError} className="absolute inset-y-0 right-0 h-full w-[55%] object-cover" />
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${bg} 36%, ${bg}CC 54%, ${bg}00 78%)` }} />
      <div className="relative flex h-full max-w-[78%] flex-col justify-center px-6 sm:px-9">
        {loc(b, 'subtitle') && <p className="text-[15px] font-semibold text-sale">{loc(b, 'subtitle')}</p>}
        <h3 className="mt-1.5 line-clamp-3 break-words text-2xl font-bold leading-[1.2] sm:text-[30px]"><Title text={loc(b, 'title')} hl="text-accent" /></h3>
        <BLink to={b.link} className="btn btn-brand mt-4 w-fit !px-6 !py-2 !text-[15px]">{cta(b, lang)}</BLink>
      </div>
    </div>
  );
}

/* ---------- Feature strip ---------- */
function Features() {
  const { t } = useApp();
  const items = [[PackageCheck, t('feat1'), t('feat1b')], [BadgePercent, t('feat2'), t('feat2b')], [Gift, t('feat3'), t('feat3b')], [ShieldCheck, t('feat4'), t('feat4b')]];
  return (
    <div className="container-x py-4 sm:py-6"><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      {items.map(([Icon, a, b]) => (
        <div key={a} className="flex min-w-0 items-center gap-4 rounded-[10px] bg-sunken px-5 py-5 sm:py-6">
          <Icon size={40} strokeWidth={1.4} className="shrink-0 text-brand" />
          <div className="min-w-0"><p className="truncate text-[15px] font-bold text-ink">{a}</p><p className="text-[14px] leading-5 text-ink/80">{b}</p></div>
        </div>
      ))}
    </div></div>
  );
}

/* ---------- Deal of the week + category tabs ---------- */
function DealBlock({ deal, cats }) {
  const { t, price, num, loc } = useApp();
  const buy = useBuy();
  const tabs = cats.filter((c) => c.productCount > 0).slice(0, 4);
  const [tab, setTab] = useState(tabs[0]?.slug || '');
  useEffect(() => { if (!tab && tabs[0]) setTab(tabs[0].slug); }, [tabs, tab]);
  const { data, loading } = useAsync(() => (tab ? api.products({ category: tab, limit: 10 }).catch(() => ({ items: [] })) : Promise.resolve({ items: [] })), [tab]);
  const live = deal && deal.flashEndsAt && new Date(deal.flashEndsAt) > new Date();
  if (!deal && !tabs.length) return null;
  return (
    <section className="container-x py-6 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[400px_minmax(0,1fr)]">
        {deal && (
          <div className="rounded-[10px] border-[10px] border-beige bg-surface px-5 py-6 text-center">
            <p className="text-sm font-semibold text-brand">{t('trendingItem')}</p>
            <h2 className="text-[28px] font-bold leading-tight text-ink sm:text-[32px]">{t('dealOfWeek')}</h2>
            <Link to={`/product/${deal.slug}`} className="relative mx-auto mt-4 block aspect-square w-full max-w-[260px] overflow-hidden rounded-lg bg-white">
              <img src={deal.images?.[0]} alt={loc(deal, 'name')} onError={onImgError} loading="lazy" className="h-full w-full object-contain" />
              {deal.discount > 0 && <span className="absolute right-1 top-1 grid h-14 w-14 place-items-center rounded-full bg-accent text-sm font-bold text-white">-{num(deal.discount)}%</span>}
            </Link>
            <Link to={`/product/${deal.slug}`} className="mt-4 line-clamp-2 block break-words text-[15px] font-semibold text-ink hover:text-brand">{loc(deal, 'name')}</Link>
            <div className="mt-1.5 flex justify-center"><Stars value={deal.rating} /></div>
            <div className="mt-2 flex items-baseline justify-center gap-2"><span className="text-xl font-bold text-sale">{price(deal.price)}</span>{deal.oldPrice > 0 && <span className="text-base text-muted line-through">{price(deal.oldPrice)}</span>}</div>
            {live && <div className="mt-4 flex justify-center"><Countdown end={deal.flashEndsAt} variant="coral" /></div>}
            <button onClick={() => buy(deal.slug)} className="btn btn-brand mt-5 !px-8">{t('buyNow')}</button>
          </div>
        )}
        <div className={`min-w-0 ${deal ? '' : 'lg:col-span-2'}`}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-sm font-semibold text-brand">{t('myCollection')}</p><h2 className="text-2xl font-bold text-ink sm:text-[32px]">{t('shopByCategories')}</h2></div>
            <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto" role="tablist">
              {tabs.map((c) => <button key={c._id} role="tab" aria-selected={tab === c.slug} onClick={() => setTab(c.slug)} className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold transition ${tab === c.slug ? 'bg-brand text-brand-ink' : 'bg-sunken text-ink hover:bg-line'}`}>{loc(c, 'name')}</button>)}
            </div>
          </div>
          {loading || !data ? <GridSkeleton n={4} /> : data.items.length === 0 ? <p className="py-10 text-center text-muted">{t('noResults')}</p> : <Rail cols="auto-cols-[46%] sm:auto-cols-[31%] lg:auto-cols-[24%] xl:auto-cols-[19%]">{data.items.map((p) => <ProductCard key={p._id} p={p} />)}</Rail>}
        </div>
      </div>
    </section>
  );
}

/* ---------- Testimonials ---------- */
function Testimonials({ items }) {
  const { t } = useApp();
  if (!items.length) return null;
  return (
    <Section label={t('testimonial')} title={t('testimonialsTitle')}>
      <Rail cols="auto-cols-[88%] sm:auto-cols-[48%] lg:auto-cols-[32%] xl:auto-cols-[24.2%]">
        {items.map((x, i) => (
          <figure key={i} className="flex min-w-0 flex-col rounded-[10px] bg-sunken p-5">
            <div className="flex gap-0.5">{[1, 2, 3, 4, 5].map((s) => <Star key={s} size={16} className={s <= (x.rating || 5) ? 'fill-[#ffb400] text-[#ffb400]' : 'fill-line text-line'} />)}</div>
            <blockquote className="mt-3 line-clamp-5 flex-1 break-words text-[14px] leading-6 text-ink">{x.text}</blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              {x.avatar ? <img src={x.avatar} alt="" onError={onImgError} className="h-8 w-8 rounded-full object-cover" /> : <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-bold text-brand-ink">{(x.name || '?')[0]}</span>}
              <span className="truncate text-sm font-semibold text-ink">{x.name}</span>
            </figcaption>
          </figure>
        ))}
      </Rail>
    </Section>
  );
}

/* ---------- Brands ---------- */
function Brands({ brands }) {
  const { t, num } = useApp();
  if (!brands.length) return null;
  return (
    <section className="bg-tint py-8 sm:py-12"><div className="container-x">
      <SectionHead label={t('topBrands')} title={t('popularBrands')} />
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {brands.map((b) => <Link key={b.name} to={`/shop?q=${encodeURIComponent(b.name)}`} className="min-w-[120px] max-w-full rounded-[10px] border border-transparent bg-surface px-6 py-4 text-center transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift sm:min-w-[150px]"><span className="block truncate text-lg font-bold text-ink">{b.name}</span><span className="text-xs text-muted">{num(b.count)} {t('items')}</span></Link>)}
      </div>
    </div></section>
  );
}

/* ---------- About ---------- */
function About({ cfg, fallbackImgs }) {
  const { loc, t } = useApp();
  const c = { ...DEFAULT_ABOUT, ...Object.fromEntries(Object.entries(cfg || {}).filter(([, v]) => (Array.isArray(v) ? v.length : v))) };
  if (cfg && cfg.enabled === false) return null;
  const i1 = c.image1 || fallbackImgs[0]; const i2 = c.image2 || fallbackImgs[1];
  const paras = loc(c, 'text').split(/\n+/).filter(Boolean);
  return (
    <section className="container-x py-8 sm:py-12">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative mx-auto h-[300px] w-full max-w-[640px] sm:h-[420px] lg:h-[500px]">
          {i1 && <img src={i1} alt="" loading="lazy" onError={onImgError} className="absolute left-0 top-0 h-[66%] w-[72%] rounded-[10px] bg-sunken object-cover" />}
          {i2 && <img src={i2} alt="" loading="lazy" onError={onImgError} className="absolute bottom-0 right-0 h-[66%] w-[66%] rounded-[10px] border-4 border-surface bg-sunken object-cover shadow-lift" />}
        </div>
        <div>
          <p className="text-lg font-semibold text-brand">{loc(c, 'label')}</p>
          <h2 className="mt-1 break-words text-3xl font-bold leading-tight text-ink sm:text-4xl">{loc(c, 'title')}</h2>
          <div className="mt-4 space-y-3 text-[15px] leading-7 text-ink/90">{paras.map((x, i) => <p key={i}>{x}</p>)}</div>
          {c.bullets?.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-[15px] text-ink">{c.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>}
          <BLink to={c.ctaLink} className="btn btn-brand mt-6 !px-8 !py-3">{c.ctaText || t('readMore')}</BLink>
        </div>
      </div>
    </section>
  );
}

/* ---------- Newsletter ---------- */
function Newsletter({ cfg }) {
  const { loc, t, toast } = useApp();
  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  if (cfg && cfg.enabled === false) return null;
  const title = loc(cfg || {}, 'title') || t('joinNewsletter');
  const sub = loc(cfg || {}, 'subtitle') || '';
  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return toast(t('emailInvalid'), 'error');
    if (!agree) return toast(t('agreeFirst'), 'error');
    setBusy(true);
    try { await api.subscribe(email.trim()); toast(t('subscribed')); setEmail(''); setAgree(false); } catch (x) { toast(x.message, 'error'); } finally { setBusy(false); }
  };
  const img = cfg?.image;
  return (
    <section className="container-x py-6 sm:py-10">
      <div className="relative overflow-hidden rounded-[10px] bg-beige">
        <div className={`grid grid-cols-1 items-center ${img ? 'lg:grid-cols-2' : ''}`}>
          <div className={`min-w-0 px-6 py-10 sm:px-12 sm:py-14 lg:px-[60px] ${img ? '' : 'text-center'}`}>
            <h2 className="break-words text-2xl font-bold leading-tight text-[#243846] dark:text-ink sm:text-[40px]">{title}</h2>
            {sub && <p className="mt-3 text-[15px] text-[#243846] dark:text-ink">{sub}</p>}
            <form onSubmit={submit} className={`mt-6 max-w-[520px] ${img ? '' : 'mx-auto'}`} noValidate>
              <div className="flex overflow-hidden rounded-full bg-white shadow-card">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('emailPlaceholder')} aria-label={t('emailPlaceholder')} className="min-w-0 flex-1 border-0 bg-transparent px-5 py-3.5 text-sm text-[#243846] outline-none placeholder:text-[#808080]" />
                <button disabled={busy} className="shrink-0 bg-brand px-6 text-sm font-bold text-brand-ink transition hover:brightness-95 disabled:opacity-60 sm:px-8">{t('subscribe')}</button>
              </div>
             <label className={`mt-3 flex cursor-pointer items-start gap-2 text-sm text-[#243846] dark:text-ink ${img ? '' : 'justify-center text-left'}`}><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--brand))]" /><span>{t('agreeTerms')}</span></label>
            </form>
          </div>
          {img && <div className="hidden h-full min-h-[300px] items-end justify-center lg:flex"><img src={img} alt="" loading="lazy" onError={onImgError} className="max-h-[400px] w-auto max-w-full object-contain object-bottom" /></div>}
        </div>
      </div>
    </section>
  );
}

/* ---------- Page ---------- */
export default function Home() {
  const { t, loc, settings } = useApp();
  useSeo();
  const { data, loading, error, reload } = useAsync(() => api.home(), []);
  const { data: best } = useAsync(() => api.products({ sort: 'popular', limit: 12 }).catch(() => ({ items: [] })), []);
  const { data: brands } = useAsync(() => api.brands().catch(() => []), []);

  if (error) return <div className="container-x py-16"><ErrorBox error={error} onRetry={reload} /></div>;
  if (loading || !data) return <div className="container-x py-5"><div className="skeleton h-[250px] rounded-[10px] sm:h-[360px] lg:h-[510px]" /><div className="py-8"><GridSkeleton n={8} /></div></div>;

  const by = (p) => data.banners.filter((b) => (b.placement || 'hero') === p);
  const hero = by('hero'); const side = by('side').slice(0, 2); const trio = by('trio').slice(0, 3); const duo = by('duo').slice(0, 2); const trio2 = by('trio2').slice(0, 3);
  const flash = data.flash.filter((p) => !p.flashEndsAt || new Date(p.flashEndsAt) > new Date());
  const deal = flash[0] || data.featured[0] || data.latest[0] || null;
  const home = settings?.home || {};
  const testimonials = (home.testimonials || []).filter((x) => x.name && x.text);
  const fallbackImgs = [data.latest[0]?.images?.[0], data.latest[1]?.images?.[0]];
  const RailOf = ({ items }) => <Rail>{items.map((p) => <ProductCard key={p._id} p={p} />)}</Rail>;

  return (
    <div>
      <section className="container-x pt-4 sm:pt-5">
        <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="hidden lg:block"><CategoryList cats={data.categories} /></aside>
          <div className={`grid min-w-0 gap-5 ${side.length ? 'xl:grid-cols-[minmax(0,1fr)_400px]' : ''}`}>
            <Hero banners={hero} />
            {side.length > 0 && <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto sm:grid sm:grid-cols-2 sm:gap-5 xl:grid-cols-1">{side.map((b) => <div key={b._id} className="w-[88%] shrink-0 snap-start sm:w-auto"><SideBanner b={b} /></div>)}</div>}
          </div>
        </div>
      </section>

      {data.categories.length > 0 && (
        <Section label={t('latestCollection')} title={t('shopByCategory')}>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
            {data.categories.map((c) => (
              <Link key={c._id} to={`/shop?category=${c.slug}`} className="group flex w-[calc((100%-1.5rem)/3)] min-w-0 flex-col items-center rounded-[10px] bg-sunken px-2 py-4 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:w-[calc((100%-3.75rem)/4)] sm:py-5 md:w-[calc((100%-5rem)/5)] lg:w-[calc((100%-6.25rem)/6)] xl:w-[calc((100%-10rem)/9)]">
                {c.image ? <img src={c.image} alt="" loading="lazy" onError={onImgError} className="h-14 w-14 rounded-full object-cover transition group-hover:scale-110 sm:h-20 sm:w-20" /> : <span className="grid h-14 w-14 place-items-center text-4xl transition group-hover:scale-110 sm:h-20 sm:w-20 sm:text-5xl">{c.icon}</span>}
                <span className="mt-3 w-full truncate text-[13px] font-bold text-ink sm:text-sm">{loc(c, 'name')}</span>
                <span className="text-xs text-muted">{c.productCount || 0} {t('items')}</span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {trio.length > 0 && <div className="container-x py-3 sm:py-5"><div className="grid gap-4 sm:gap-5 md:grid-cols-3">{trio.map((b) => <ImageBanner key={b._id} b={b} />)}</div></div>}

      {data.latest.length > 0 && <Section label={t('trendingItem')} title={t('newProducts')} to="/shop"><RailOf items={data.latest} /></Section>}
      {data.featured.length > 0 && <Section label={t('trendingItem')} title={t('featuredProducts')} to="/shop?featured=1"><RailOf items={data.featured} /></Section>}

      <div className="container-x py-2"><AdSlot name="homeMid" /></div>

      {duo.length > 0 && <div className="container-x py-3 sm:py-5"><div className={`grid gap-4 sm:gap-5 ${duo.length > 1 ? 'lg:grid-cols-[1fr_1.7fr]' : ''}`}>{duo.map((b) => <WideBanner key={b._id} b={b} />)}</div></div>}

      <Features />
      <DealBlock deal={deal} cats={data.categories} />
      <Testimonials items={testimonials} />

      {best?.items?.length > 0 && <Section label={t('trendingItem')} title={t('bestsellers')} to="/shop?sort=popular"><RailOf items={best.items} /></Section>}

      {trio2.length > 0 && <div className="container-x py-3 sm:py-5"><div className="grid gap-4 sm:gap-5 md:grid-cols-3">{trio2.map((b) => <ImageBanner key={b._id} b={b} />)}</div></div>}

      <div className="container-x py-2"><AdSlot name="homeBottom" /></div>

      <Brands brands={brands || []} />
      <About cfg={home.about} fallbackImgs={fallbackImgs} />
      <Newsletter cfg={home.newsletter} />
    </div>
  );
}
