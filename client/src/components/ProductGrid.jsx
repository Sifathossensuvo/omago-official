import { Fragment } from 'react';
import { useApp } from '../context/AppContext';
import ProductCard from './ProductCard';
import AdSlot from './AdSlot';

export default function ProductGrid({ items, cols = 'grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4', withAds = false, adSlot = 'shopGrid' }) {
  const { settings } = useApp();
  const every = withAds && settings?.ads?.enabled ? settings.ads.gridEvery || 8 : 0;
  const chunks = [];
  if (every) for (let i = 0; i < items.length; i += every) chunks.push(items.slice(i, i + every)); else chunks.push(items);
  return (
    <div>
      {chunks.map((c, i) => (
        <Fragment key={i}>
          <div className={`grid ${cols}`}>{c.map((p) => <ProductCard key={p._id || p.slug} p={p} />)}</div>
          {every > 0 && i < chunks.length - 1 && i < 3 && <AdSlot name={adSlot} className="my-5" />}
        </Fragment>
      ))}
    </div>
  );
}
