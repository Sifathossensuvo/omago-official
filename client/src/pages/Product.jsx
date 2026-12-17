import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ShoppingBag, Share2, ShieldCheck, ExternalLink, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAsync, useBuy, useSeo } from '../lib/hooks';
import { api } from '../lib/api';
import { onImgError } from '../lib/utils';
import { Stars, Section, ErrorBox, Empty, Rail } from '../components/ui';
import ProductCard from '../components/ProductCard';
import AdSlot from '../components/AdSlot';

function Skeleton() {
  return <div className="container-x grid gap-8 py-8 lg:grid-cols-2"><div className="skeleton aspect-square rounded-[10px]" /><div className="space-y-4"><div className="skeleton h-5 w-1/4 rounded" /><div className="skeleton h-9 w-full rounded" /><div className="skeleton h-9 w-2/3 rounded" /><div className="skeleton h-14 w-full rounded-[10px]" /></div></div>;
}

export default function Product() {
  const { slug } = useParams();
  const { t, price, num, loc, toggleWish, isWished, pushRecent, recent, toast } = useApp();
  const buy = useBuy();
  const [img, setImg] = useState(0);
  const { data: p, loading, error, reload } = useAsync(() => api.product(slug), [slug]);
  const { data: related } = useAsync(() => api.related(slug).catch(() => []), [slug]);
  useSeo(p ? loc(p, 'name') : t('shop'), p ? loc(p, 'description').replace(/\s+/g, ' ') : '');
  useEffect(() => { setImg(0); window.scrollTo({ top: 0 }); }, [slug]);
  useEffect(() => { if (p) pushRecent(p); }, [p, pushRecent]);

  if (loading) return <Skeleton />;
  if (error) return <div className="container-x py-16">{error.status === 404 ? <Empty title={t('productGone')} action={<Link to="/shop" className="btn btn-brand">{t('startShopping')}</Link>} /> : <ErrorBox error={error} onRetry={reload} />}</div>;
  if (!p) return null;

  const name = loc(p, 'name');
  const desc = loc(p, 'description');
  const wished = isWished(p.slug);
  const share = async () => {
    const url = window.location.href;
    try { if (navigator.share) await navigator.share({ title: name, url }); else { await navigator.clipboard.writeText(url); toast(t('copied')); } } catch { /* cancelled */ }
  };
  const seen = recent.filter((r) => r.slug !== p.slug).slice(0, 6);

  return (
    <div className="pb-24 sm:pb-0">
      <div className="container-x pt-5">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-brand">{t('home')}</Link>/<Link to="/shop" className="hover:text-brand">{t('shop')}</Link>
          {p.category && <>/<Link to={`/shop?category=${p.category.slug}`} className="hover:text-brand">{loc(p.category, 'name')}</Link></>}
        </nav>
      </div>

      <div className="container-x grid gap-6 py-5 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="min-w-0 lg:sticky lg:top-36 lg:self-start">
          <div className="card relative aspect-square overflow-hidden"><img key={img} src={p.images[img]} alt={name} onError={onImgError} className="animate-pop h-full w-full object-cover" />
            {p.discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1.5 text-sm font-bold text-white shadow">-{num(p.discount)}%</span>}
          </div>
          {p.images.length > 1 && (
            <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {p.images.map((src, i) => <button key={i} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-20 sm:w-20 ${i === img ? 'border-brand' : 'border-transparent opacity-70 hover:opacity-100'}`}><img src={src} alt="" loading="lazy" onError={onImgError} className="h-full w-full object-cover" /></button>)}
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <div>
            {p.brand && <span className="text-sm font-semibold text-brand">{p.brand}</span>}
            <h1 className="mt-1 break-words text-xl font-bold leading-tight tracking-tight sm:text-3xl">{name}</h1>
            <div className="mt-2"><Stars value={p.rating} count={p.reviewCount} size={16} /></div>
          </div>
          <div className="card flex flex-wrap items-end gap-x-3 gap-y-1 p-4">
            <span className="text-2xl font-bold text-sale sm:text-3xl">{price(p.price)}</span>
            {p.oldPrice > 0 && <><span className="pb-1 text-base text-muted line-through">{price(p.oldPrice)}</span><span className="mb-1 rounded-lg bg-sale/10 px-2 py-0.5 text-xs font-bold text-sale">{num(p.discount)}% {t('off')}</span></>}
            <span className="ml-auto flex items-center gap-1 pb-1 text-xs font-semibold text-ok"><Check size={14} />{t('inStock')}</span>
          </div>
          <div className="hidden gap-3 sm:flex">
            <button onClick={() => buy(p.slug)} className="btn btn-brand flex-1 !py-4 !text-base"><ShoppingBag size={19} />{t('buyNow')}<ExternalLink size={15} className="opacity-60" /></button>
            <button onClick={() => toggleWish(p)} aria-pressed={wished} aria-label={t('wishlist')} className="btn btn-outline !px-4"><Heart size={19} className={wished ? 'fill-sale text-sale' : ''} /></button>
            <button onClick={share} aria-label={t('share')} className="btn btn-outline !px-4"><Share2 size={19} /></button>
          </div>
          <div className="flex gap-2 sm:hidden">
            <button onClick={() => toggleWish(p)} className="btn btn-outline flex-1"><Heart size={17} className={wished ? 'fill-sale text-sale' : ''} />{t('wishlist')}</button>
            <button onClick={share} className="btn btn-outline flex-1"><Share2 size={17} />{t('share')}</button>
          </div>
          <p className="flex items-start gap-2 text-xs text-muted"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-ok" />{t('redirectNote')}</p>

          <AdSlot name="productSide" />

          {desc && <div><h2 className="mb-2 text-lg font-bold">{t('description')}</h2><p className="whitespace-pre-line text-sm leading-7 text-muted">{desc}</p></div>}
          {p.specs?.length > 0 && (
            <div><h2 className="mb-2 text-lg font-bold">{t('specifications')}</h2>
              <dl className="card divide-y divide-line overflow-hidden text-sm">{p.specs.map((s, i) => <div key={i} className="grid grid-cols-[40%_1fr] gap-3 px-4 py-2.5 even:bg-sunken/50"><dt className="font-medium text-muted">{s.key}</dt><dd className="font-semibold">{s.value}</dd></div>)}</dl>
            </div>
          )}
        </div>
      </div>

      <div className="container-x"><AdSlot name="productBottom" /></div>

      {related?.length > 0 && <Section title={t('relatedProducts')}><Rail>{related.map((r) => <ProductCard key={r._id} p={r} />)}</Rail></Section>}
      {seen.length > 0 && <Section title={t('recentlyViewed')}><Rail>{seen.map((r) => <ProductCard key={r.slug} p={r} />)}</Rail></Section>}

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-surface/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:hidden">
        <div className="min-w-0"><div className="text-lg font-bold leading-none text-sale">{price(p.price)}</div>{p.oldPrice > 0 && <div className="mt-1 text-xs text-muted line-through">{price(p.oldPrice)}</div>}</div>
        <button onClick={() => buy(p.slug)} className="btn btn-brand flex-1 !py-3.5"><ShoppingBag size={18} />{t('buyNow')}</button>
      </div>
    </div>
  );
}
