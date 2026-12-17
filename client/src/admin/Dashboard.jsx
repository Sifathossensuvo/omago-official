import { Link } from 'react-router-dom';
import { Package, MousePointerClick, Eye, Percent, Tags, Image } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useAsync } from '../lib/hooks';
import { onImgError } from '../lib/utils';
import { ErrorBox } from '../components/ui';
import { PageHead, Spinner } from './kit';

export default function Dashboard() {
  const { data: d, loading, error, reload } = useAsync(() => adminApi.stats(), []);
  if (loading) return <Spinner />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  const cards = [[Package, 'Products', `${d.active} / ${d.products}`, 'active / total'], [MousePointerClick, 'Buy Now clicks', d.clicks, 'all time'], [Eye, 'Product views', d.views, 'all time'], [Percent, 'Click rate', `${d.ctr}%`, 'clicks per view'], [Tags, 'Categories', d.categories, ''], [Image, 'Banners', d.banners, '']];
  const maxC = Math.max(1, ...d.byCat.map((c) => c.clicks));
  return (
    <div>
      <PageHead title="Dashboard" sub="How your store is doing"><Link to="/admin/products/new" className="btn btn-brand">Add product</Link></PageHead>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map(([Icon, label, val, sub]) => <div key={label} className="card p-4"><div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-sunken text-brand"><Icon size={18} /></div><div className="text-2xl font-extrabold">{val}</div><div className="text-sm font-semibold">{label}</div>{sub && <div className="text-[11px] text-muted">{sub}</div>}</div>)}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card p-5"><h2 className="mb-4 font-bold">Top products by clicks</h2>
          {d.top.length === 0 ? <p className="text-sm text-muted">No products yet.</p> : <ul className="space-y-3">{d.top.map((p) => <li key={p._id} className="flex items-center gap-3"><img src={p.images?.[0]} alt="" onError={onImgError} className="h-11 w-11 rounded-lg object-cover" /><div className="min-w-0 flex-1"><Link to={`/admin/products/${p._id}`} className="block truncate text-sm font-semibold hover:text-brand">{p.name}</Link><span className="text-xs text-muted">{p.views} views</span></div><span className="rounded-lg bg-accent/20 px-2.5 py-1 text-sm font-bold">{p.clicks}</span></li>)}</ul>}
        </section>
        <section className="card p-5"><h2 className="mb-4 font-bold">Clicks by category</h2>
          {d.byCat.length === 0 ? <p className="text-sm text-muted">No data yet.</p> : <ul className="space-y-3">{d.byCat.map((c, i) => <li key={i}><div className="mb-1 flex justify-between text-sm"><span className="font-medium">{c.name}</span><span className="text-muted">{c.clicks} clicks · {c.count} items</span></div><div className="h-2 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-brand" style={{ width: `${(c.clicks / maxC) * 100}%` }} /></div></li>)}</ul>}
        </section>
        <section className="card p-5 lg:col-span-2"><h2 className="mb-4 font-bold">Recently added</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{d.recent.map((p) => <li key={p._id} className="flex items-center gap-3"><img src={p.images?.[0]} alt="" onError={onImgError} className="h-11 w-11 rounded-lg object-cover" /><div className="min-w-0"><Link to={`/admin/products/${p._id}`} className="block truncate text-sm font-semibold hover:text-brand">{p.name}</Link><span className="text-xs text-muted">{new Date(p.createdAt).toLocaleDateString()}{!p.active && ' · hidden'}</span></div></li>)}</ul>
        </section>
      </div>
    </div>
  );
}
