import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useApp } from '../context/AppContext';
import { useAsync } from '../lib/hooks';
import { onImgError } from '../lib/utils';
import { ErrorBox } from '../components/ui';
import { Field, PageHead, Spinner, Toggle } from './kit';

const empty = { name: '', nameBn: '', category: '', brand: '', price: '', oldPrice: '', buyLink: '', images: [''], description: '', descriptionBn: '', specs: [], tags: '', rating: 4.5, reviewCount: 0, active: true, featured: false, trending: false, flashDeal: false, flashEndsAt: '' };
const toLocal = (iso) => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

export default function ProductForm() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const nav = useNavigate();
  const { toast } = useApp();
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const { data: cats } = useAsync(() => adminApi.list('categories'), []);
  const { data: loaded, loading, error, reload } = useAsync(() => (isNew ? Promise.resolve(null) : adminApi.get('products', id)), [id]);

  useEffect(() => {
    if (isNew) { setF(empty); return; }
    if (loaded) setF({ ...empty, ...loaded, category: loaded.category || '', price: loaded.price, oldPrice: loaded.oldPrice || '', images: loaded.images?.length ? loaded.images : [''], tags: (loaded.tags || []).join(', '), specs: loaded.specs || [], flashEndsAt: toLocal(loaded.flashEndsAt) });
  }, [loaded, isNew]);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setImg = (i, v) => setF((x) => ({ ...x, images: x.images.map((u, k) => (k === i ? v : u)) }));
  const setSpec = (i, k, v) => setF((x) => ({ ...x, specs: x.specs.map((s, j) => (j === i ? { ...s, [k]: v } : s)) }));

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    const body = { ...f, tags: f.tags.split(',').map((s) => s.trim()).filter(Boolean), images: f.images.map((s) => s.trim()).filter(Boolean), flashEndsAt: f.flashDeal && f.flashEndsAt ? new Date(f.flashEndsAt).toISOString() : null };
    try {
      if (isNew) await adminApi.create('products', body); else await adminApi.update('products', id, body);
      toast(isNew ? 'Product added' : 'Product saved'); nav('/admin/products');
    } catch (x) { toast(x.message, 'error'); } finally { setBusy(false); }
  };

  if (!isNew && loading) return <Spinner />;
  if (!isNew && error) return <ErrorBox error={error} onRetry={reload} />;
  return (
    <form onSubmit={submit}>
      <PageHead title={isNew ? 'Add product' : 'Edit product'}>
        <Link to="/admin/products" className="btn btn-outline"><ArrowLeft size={16} />Back</Link>
        <button className="btn btn-brand" disabled={busy}><Save size={16} />{busy ? 'Saving…' : 'Save product'}</button>
      </PageHead>
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="card grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Product name *"><input className="input" required value={f.name} onChange={set('name')} /></Field>
            <Field label="Name in Bangla (optional)"><input className="input" value={f.nameBn} onChange={set('nameBn')} /></Field>
            <Field label="Category"><select className="input" value={f.category} onChange={set('category')}><option value="">No category</option>{(cats || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></Field>
            <Field label="Brand"><input className="input" value={f.brand} onChange={set('brand')} /></Field>
            <Field label="Selling price *"><input className="input" type="number" min="0" step="any" required value={f.price} onChange={set('price')} /></Field>
            <Field label="Old price (for discount)" hint="Leave empty if there is no discount. Discount % is calculated automatically."><input className="input" type="number" min="0" step="any" value={f.oldPrice} onChange={set('oldPrice')} /></Field>
            <Field label="Buy Now link *" className="sm:col-span-2" hint="Customers go to this link when they press Buy Now. Must start with https://"><input className="input" type="url" required placeholder="https://..." value={f.buyLink} onChange={set('buyLink')} /></Field>
          </section>
          <section className="card space-y-3 p-5">
            <div className="flex items-center justify-between"><h2 className="font-bold">Images *</h2><button type="button" className="btn btn-ghost !py-1.5" onClick={() => setF((x) => ({ ...x, images: [...x.images, ''] }))}><Plus size={15} />Add image</button></div>
            <p className="text-xs text-muted">Paste image links. The first image is the main one.</p>
            {f.images.map((u, i) => (
              <div key={i} className="flex items-center gap-2">
                <img src={u || undefined} alt="" onError={onImgError} className="h-11 w-11 shrink-0 rounded-lg bg-sunken object-cover" />
                <input className="input" type="url" placeholder="https://..." value={u} onChange={(e) => setImg(i, e.target.value)} aria-label={`Image ${i + 1} link`} />
                {f.images.length > 1 && <button type="button" className="btn btn-danger !p-2.5" onClick={() => setF((x) => ({ ...x, images: x.images.filter((_, k) => k !== i) }))} aria-label="Remove image"><Trash2 size={15} /></button>}
              </div>
            ))}
          </section>
          <section className="card grid gap-4 p-5">
            <Field label="Description"><textarea className="input min-h-[120px]" value={f.description} onChange={set('description')} /></Field>
            <Field label="Description in Bangla (optional)"><textarea className="input min-h-[100px]" value={f.descriptionBn} onChange={set('descriptionBn')} /></Field>
          </section>
          <section className="card space-y-3 p-5">
            <div className="flex items-center justify-between"><h2 className="font-bold">Specifications</h2><button type="button" className="btn btn-ghost !py-1.5" onClick={() => setF((x) => ({ ...x, specs: [...x.specs, { key: '', value: '' }] }))}><Plus size={15} />Add row</button></div>
            {f.specs.length === 0 && <p className="text-xs text-muted">Example: Warranty = 1 year</p>}
            {f.specs.map((s, i) => (
              <div key={i} className="flex gap-2"><input className="input" placeholder="Name" value={s.key} onChange={(e) => setSpec(i, 'key', e.target.value)} /><input className="input" placeholder="Value" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} /><button type="button" className="btn btn-danger !p-2.5" onClick={() => setF((x) => ({ ...x, specs: x.specs.filter((_, k) => k !== i) }))} aria-label="Remove row"><Trash2 size={15} /></button></div>
            ))}
          </section>
        </div>
        <div className="space-y-4">
          <section className="card space-y-3 p-5">
            <h2 className="font-bold">Visibility & badges</h2>
            <Toggle label="Visible in store" checked={f.active} onChange={(v) => setF((x) => ({ ...x, active: v }))} />
            <Toggle label="Featured" hint="Shows in Featured picks" checked={f.featured} onChange={(v) => setF((x) => ({ ...x, featured: v }))} />
            <Toggle label="Trending" hint="Shows in Trending now" checked={f.trending} onChange={(v) => setF((x) => ({ ...x, trending: v }))} />
            <Toggle label="Flash deal" hint="Shows in Flash deals with a timer" checked={f.flashDeal} onChange={(v) => setF((x) => ({ ...x, flashDeal: v }))} />
            {f.flashDeal && <Field label="Deal ends at" hint="Leave empty for no end time"><input className="input" type="datetime-local" value={f.flashEndsAt} onChange={set('flashEndsAt')} /></Field>}
          </section>
          <section className="card grid gap-4 p-5">
            <h2 className="font-bold">Extra</h2>
            <Field label="Tags" hint="Separate with commas. Helps search."><input className="input" value={f.tags} onChange={set('tags')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Rating (0-5)"><input className="input" type="number" min="0" max="5" step="0.1" value={f.rating} onChange={set('rating')} /></Field>
              <Field label="Review count"><input className="input" type="number" min="0" value={f.reviewCount} onChange={set('reviewCount')} /></Field>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
