import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff, Search } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useApp } from '../context/AppContext';
import { useAsync } from '../lib/hooks';
import { onImgError } from '../lib/utils';
import { Pagination, ErrorBox } from '../components/ui';
import { PageHead, Spinner } from './kit';

export default function Products() {
  const { toast, price } = useApp();
  const [q, setQ] = useState(''); const [dq, setDq] = useState('');
  const [status, setStatus] = useState(''); const [cat, setCat] = useState('');
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState([]);
  useEffect(() => { const id = setTimeout(() => { setDq(q); setPage(1); }, 350); return () => clearTimeout(id); }, [q]);
  const { data: cats } = useAsync(() => adminApi.list('categories'), []);
  const { data, loading, error, reload } = useAsync(() => adminApi.list('products', { q: dq, status, category: cat, page, limit: 15 }), [dq, status, cat, page]);
  useEffect(() => { setSel([]); }, [data]);

  const toggle = async (p) => { try { await adminApi.toggle(p._id); toast(p.active ? 'Product hidden' : 'Product visible'); reload(); } catch (e) { toast(e.message, 'error'); } };
  const del = async (p) => { if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return; try { await adminApi.remove('products', p._id); toast('Product deleted'); reload(); } catch (e) { toast(e.message, 'error'); } };
  const bulk = async () => { if (!window.confirm(`Delete ${sel.length} selected product(s)?`)) return; try { await adminApi.bulkDelete(sel); toast('Deleted'); reload(); } catch (e) { toast(e.message, 'error'); } };
  const allOn = data && data.items.length > 0 && sel.length === data.items.length;

  return (
    <div>
      <PageHead title="Products" sub={data ? `${data.total} total` : ''}><Link to="/admin/products/new" className="btn btn-brand"><Plus size={16} />Add product</Link></PageHead>
      <div className="card mb-4 flex flex-wrap gap-2 p-3">
        <div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input className="input pl-9" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }}><option value="">All categories</option>{(cats || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
        <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All status</option><option value="active">Visible</option><option value="hidden">Hidden</option></select>
        {sel.length > 0 && <button className="btn btn-danger" onClick={bulk}><Trash2 size={16} />Delete {sel.length}</button>}
      </div>
      {error ? <ErrorBox error={error} onRetry={reload} /> : loading && !data ? <Spinner /> : data.items.length === 0 ? (
        <div className="card p-10 text-center text-muted">No products found. <Link className="font-semibold text-brand" to="/admin/products/new">Add your first product</Link></div>
      ) : (
        <div className={`card overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-sunken/60 text-xs text-muted"><tr><th className="w-10 p-3"><input type="checkbox" aria-label="Select all" checked={allOn} onChange={(e) => setSel(e.target.checked ? data.items.map((p) => p._id) : [])} /></th><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Views</th><th className="p-3">Clicks</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-line">
              {data.items.map((p) => (
                <tr key={p._id} className="hover:bg-sunken/40">
                  <td className="p-3"><input type="checkbox" aria-label={`Select ${p.name}`} checked={sel.includes(p._id)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, p._id] : s.filter((x) => x !== p._id)))} /></td>
                  <td className="p-3"><div className="flex items-center gap-3"><img src={p.images?.[0]} alt="" onError={onImgError} className="h-11 w-11 shrink-0 rounded-lg object-cover" /><Link to={`/admin/products/${p._id}`} className="line-clamp-2 max-w-[260px] font-semibold hover:text-brand">{p.name}</Link></div></td>
                  <td className="p-3 text-muted">{p.category?.name || '-'}</td>
                  <td className="p-3 font-semibold">{price(p.price)}</td>
                  <td className="p-3 text-muted">{p.views}</td><td className="p-3 font-semibold">{p.clicks}</td>
                  <td className="p-3"><span className={`rounded-lg px-2 py-1 text-xs font-bold ${p.active ? 'bg-ok/15 text-ok' : 'bg-line text-muted'}`}>{p.active ? 'Visible' : 'Hidden'}</span></td>
                  <td className="p-3"><div className="flex justify-end gap-1">
                    <button className="btn btn-ghost !p-2" onClick={() => toggle(p)} aria-label={p.active ? 'Hide' : 'Show'}>{p.active ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                    <Link className="btn btn-ghost !p-2" to={`/admin/products/${p._id}`} aria-label="Edit"><Pencil size={16} /></Link>
                    <button className="btn btn-danger !p-2" onClick={() => del(p)} aria-label="Delete"><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  );
}
