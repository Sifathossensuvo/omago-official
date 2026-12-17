import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBuy } from '../lib/hooks';
import { onImgError } from '../lib/utils';
import { Stars } from './ui';

export default function ProductCard({ p }) {
  const { t, price, num, loc, toggleWish, isWished } = useApp();
  const buy = useBuy();
  const wished = isWished(p.slug);
  const name = loc(p, 'name');
  return (
    <article className="group relative flex h-full min-w-0 flex-col rounded-[10px] border border-line bg-surface p-3 transition duration-300 hover:border-brand/50 hover:shadow-lift sm:p-4">
      <div className="relative">
        <Link to={`/product/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-lg bg-white" aria-label={name}>
          <img src={p.images?.[0]} alt={name} loading="lazy" decoding="async" onError={onImgError} className="h-full w-full object-contain transition duration-500 group-hover:scale-105" />
        </Link>
        {p.discount > 0 && <span className="pointer-events-none absolute left-0 top-0 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold leading-none text-white sm:text-xs">-{num(p.discount)}%</span>}
        <button onClick={() => toggleWish(p)} aria-pressed={wished} aria-label={t('wishlist')} className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-full border border-line bg-surface/95 transition hover:scale-110 active:scale-95 sm:h-9 sm:w-9">
          <Heart size={15} className={wished ? 'fill-sale text-sale' : 'text-ink'} />
        </button>
      </div>
      <div className="mt-3 flex min-w-0 flex-1 flex-col">
        <Link to={`/product/${p.slug}`} className="line-clamp-2 min-h-[2.5rem] break-words text-[14px] font-semibold leading-5 text-ink transition hover:text-brand sm:text-[15px]">{name}</Link>
        <span className="mt-1 block min-h-[20px] truncate text-[13px] leading-5 text-muted sm:text-sm">{p.brand || (p.category ? loc(p.category, 'name') : '')}</span>
        <div className="mt-0.5"><Stars value={p.rating} /></div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="min-w-0">
            <div className="text-base font-semibold leading-tight text-sale sm:text-lg">{price(p.price)}</div>
            {p.oldPrice > 0 && <div className="text-xs text-muted line-through sm:text-[13px]">{price(p.oldPrice)}</div>}
          </div>
          <button onClick={() => buy(p.slug)} aria-label={`${t('buyNow')}: ${name}`} title={t('buyNow')} className="grid h-10 w-10 shrink-0 place-items-center rounded-[5px] bg-sunken text-brand transition hover:bg-brand hover:text-brand-ink sm:h-11 sm:w-11"><ShoppingCart size={20} /></button>
        </div>
      </div>
    </article>
  );
}
