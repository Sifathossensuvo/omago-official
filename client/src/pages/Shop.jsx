import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAsync, useSeo } from '../lib/hooks';
import { api } from '../lib/api';
import { Empty, ErrorBox, GridSkeleton, Pagination } from '../components/ui';
import ProductGrid from '../components/ProductGrid';

export default function Shop() {
  const { t, loc, num } = useApp();
  const [sp, setSp] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const get = (k) => sp.get(k) || '';
  const page = Math.max(parseInt(get('page')) || 1, 1);
  const [min, setMin] = useState(get('min'));
  const [max, setMax] = useState(get('max'));
  useEffect(() => { setMin(sp.get('min') || ''); setMax(sp.get('max') || ''); }, [sp]);

  const { data: cats } = useAsync(() => api.categories().catch(() => []), []);
  const params = useMemo(() => Object.fromEntries([...sp.entries()].filter(([k]) => ['q', 'category', 'min', 'max', 'sort', 'flash', 'trending', 'featured', 'page'].includes(k))), [sp]);
  const key = sp.toString();
  const { data, loading, error, reload } = useAsync(() => api.products({ ...params, limit: 12 }), [key]);

  const activeCat = (cats || []).find((c) => c.slug === get('category'));
  const title = get('q') ? `“${get('q')}”` : activeCat ? loc(activeCat, 'name') : get('flash') ? t('flashDeals') : get('trending') ? t('trending') : get('featured') ? t('featured') : t('allCategories');
  useSeo(title);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [page]);
  useEffect(() => { setDrawer(false); }, [key]);

  const set = (patch) => { const n = new URLSearchParams(sp); Object.entries({ page: '', ...patch }).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); setSp(n); };
  const hasFilters = ['category', 'min', 'max', 'flash', 'trending', 'featured', 'q'].some((k) => get(k));

  const Filters = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-sm font-bold">{t('categories')}</h3>
        <ul className="space-y-0.5">
          <li><button onClick={() => set({ category: '' })} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${!get('category') ? 'bg-brand font-semibold text-brand-ink' : 'hover:bg-sunken'}`}>{t('allCategories')}</button></li>
          {(cats || []).map((c) => <li key={c._id}><button onClick={() => set({ category: c.slug })} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${get('category') === c.slug ? 'bg-brand font-semibold text-brand-ink' : 'hover:bg-sunken'}`}><span>{c.icon}</span>{loc(c, 'name')}</button></li>)}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold">{t('priceRange')}</h3>
        <div className="flex items-center gap-2">
          <input className="input !px-3" inputMode="numeric" placeholder={t('min')} value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ''))} aria-label={t('min')} />
          <span className="text-muted">–</span>
          <input className="input !px-3" inputMode="numeric" placeholder={t('max')} value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))} aria-label={t('max')} />
        </div>
        <button className="btn btn-brand mt-2 w-full" onClick={() => { set({ min, max }); setDrawer(false); }}>{t('apply')}</button>
      </div>
      <div className="space-y-2">
        {[['flash', t('flashDeals')], ['trending', t('trending')], ['featured', t('featured')]].map(([k, label]) => (
          <label key={k} className="flex cursor-pointer items-center gap-2.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-[rgb(var(--brand))]" checked={get(k) === '1'} onChange={(e) => set({ [k]: e.target.checked ? '1' : '' })} />{label}</label>
        ))}
      </div>
      {hasFilters && <button className="btn btn-outline w-full" onClick={() => { setSp(new URLSearchParams()); setDrawer(false); }}>{t('clear')}</button>}
    </div>
  );

  return (
    <div className="container-x py-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <nav className="mb-1 text-xs text-muted"><Link to="/" className="hover:text-brand">{t('home')}</Link> / {t('shop')}</nav>
          <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {data && <p className="mt-0.5 text-sm text-muted">{num(data.total)} {t('results')}</p>}
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button className="btn btn-outline flex-1 sm:flex-none lg:hidden" onClick={() => setDrawer(true)}><SlidersHorizontal size={16} />{t('filters')}</button>
          <select className="input min-w-0 flex-1 !py-2.5 sm:!w-auto sm:flex-none" value={get('sort') || 'newest'} onChange={(e) => set({ sort: e.target.value === 'newest' ? '' : e.target.value })} aria-label={t('sortBy')}>
            <option value="newest">{t('newest')}</option><option value="popular">{t('popular')}</option><option value="price_asc">{t('priceLow')}</option><option value="price_desc">{t('priceHigh')}</option><option value="discount">{t('biggestDiscount')}</option>
          </select>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className="card hidden h-fit p-4 lg:sticky lg:top-40 lg:block">{Filters}</aside>
        <div className="min-w-0">
          {error ? <ErrorBox error={error} onRetry={reload} />
            : loading || !data ? <GridSkeleton n={9} />
            : data.items.length === 0 ? <Empty title={t('noResults')} hint={t('noResultsHint')} action={hasFilters && <button className="btn btn-brand" onClick={() => setSp(new URLSearchParams())}>{t('clear')}</button>} />
            : <><ProductGrid items={data.items} withAds adSlot="shopGrid" /><Pagination page={data.page} pages={data.pages} onChange={(p) => set({ page: p > 1 ? String(p) : '' })} /></>}
        </div>
      </div>
      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <div className="animate-rise absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{t('filters')}</h2><button className="btn btn-ghost !p-2" onClick={() => setDrawer(false)} aria-label={t('close')}><X size={18} /></button></div>
            {Filters}
          </div>
        </div>
      )}
    </div>
  );
}
