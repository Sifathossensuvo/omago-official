import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useApp } from '../context/AppContext';
import { useAsync } from '../lib/hooks';
import { onImgError } from '../lib/utils';
import { ErrorBox } from '../components/ui';
import { Field, Modal, PageHead, Spinner, Toggle } from './kit';

export function Categories() {
  const { toast } = useApp();
  const { data, loading, error, reload } = useAsync(() => adminApi.list('categories'), []);
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { if (edit._id) await adminApi.update('categories', edit._id, edit); else await adminApi.create('categories', edit); toast('Saved'); setEdit(null); reload(); } catch (x) { toast(x.message, 'error'); } finally { setBusy(false); }
  };
  const del = async (c) => { if (!window.confirm(`Delete category "${c.name}"?`)) return; try { await adminApi.remove('categories', c._id); toast('Deleted'); reload(); } catch (x) { toast(x.message, 'error'); } };
  const s = (k) => (e) => setEdit((x) => ({ ...x, [k]: e.target.value }));
  return (
    <div>
      <PageHead title="Categories" sub="Group your products"><button className="btn btn-brand" onClick={() => setEdit({ name: '', nameBn: '', icon: '🛍️', image: '', order: 0, active: true })}><Plus size={16} />Add category</button></PageHead>
      {error ? <ErrorBox error={error} onRetry={reload} /> : loading ? <Spinner /> : data.length === 0 ? <div className="card p-10 text-center text-muted">No categories yet.</div> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((c) => (
            <div key={c._id} className="card flex items-center gap-3 p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sunken text-2xl">{c.icon}</span>
              <div className="min-w-0 flex-1"><div className="truncate font-bold">{c.name}</div><div className="truncate text-xs text-muted">{c.nameBn || '-'} · {c.productCount} products{!c.active && ' · hidden'}</div></div>
              <button className="btn btn-ghost !p-2" onClick={() => setEdit(c)} aria-label="Edit"><Pencil size={16} /></button>
              <button className="btn btn-danger !p-2" onClick={() => del(c)} aria-label="Delete"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      )}
      {edit && (
        <Modal title={edit._id ? 'Edit category' : 'Add category'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-4">
            <Field label="Name *"><input className="input" required value={edit.name} onChange={s('name')} /></Field>
            <Field label="Name in Bangla"><input className="input" value={edit.nameBn} onChange={s('nameBn')} /></Field>
            <div className="grid grid-cols-2 gap-3"><Field label="Icon (emoji)"><input className="input" value={edit.icon} onChange={s('icon')} maxLength={4} /></Field><Field label="Order" hint="Smaller shows first"><input className="input" type="number" value={edit.order} onChange={s('order')} /></Field></div>
           <Field label="Image link (optional)" hint="Shown on the home page category cards. A square image works best. Leave empty to show the icon instead."><input className="input" type="url" placeholder="https://..." value={edit.image || ''} onChange={s('image')} /></Field>
            <Toggle label="Visible in store" checked={edit.active} onChange={(v) => setEdit((x) => ({ ...x, active: v }))} />
            <button className="btn btn-brand w-full" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function Banners() {
  const { toast } = useApp();
  const { data, loading, error, reload } = useAsync(() => adminApi.list('banners'), []);
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { if (edit._id) await adminApi.update('banners', edit._id, edit); else await adminApi.create('banners', edit); toast('Saved'); setEdit(null); reload(); } catch (x) { toast(x.message, 'error'); } finally { setBusy(false); }
  };
  const del = async (b) => { if (!window.confirm(`Delete banner "${b.title}"?`)) return; try { await adminApi.remove('banners', b._id); toast('Deleted'); reload(); } catch (x) { toast(x.message, 'error'); } };
  const s = (k) => (e) => setEdit((x) => ({ ...x, [k]: e.target.value }));
  return (
    <div>
      <PageHead title="Banners" sub="Big slider on the home page"><button className="btn btn-brand" onClick={() => setEdit({ placement: 'hero', bgColor: '', title: '', titleBn: '', subtitle: '', subtitleBn: '', image: '', ctaText: 'Shop Now', ctaTextBn: 'এখনই দেখুন', link: '/shop', order: 0, active: true })}><Plus size={16} />Add banner</button></PageHead>
      {error ? <ErrorBox error={error} onRetry={reload} /> : loading ? <Spinner /> : data.length === 0 ? <div className="card p-10 text-center text-muted">No banners yet.</div> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.map((b) => (
            <div key={b._id} className="card overflow-hidden">
              <img src={b.image} alt="" onError={onImgError} className="h-36 w-full object-cover" style={{ backgroundColor: b.bgColor || undefined }} />
              <div className="flex items-center gap-2 p-4"><div className="min-w-0 flex-1"><div className="truncate font-bold">{b.title.replace(/\*/g, '')}</div><div className="truncate text-xs text-muted">{({ hero: 'Hero slider', side: 'Side banner', trio: 'Trio row', duo: 'Duo row', trio2: 'Trio row 2' })[b.placement || 'hero']} · {b.link}{!b.active && ' · hidden'}</div></div>
                <button className="btn btn-ghost !p-2" onClick={() => setEdit(b)} aria-label="Edit"><Pencil size={16} /></button><button className="btn btn-danger !p-2" onClick={() => del(b)} aria-label="Delete"><Trash2 size={16} /></button></div>
            </div>
          ))}
        </div>
      )}
      {edit && (
        <Modal wide title={edit._id ? 'Edit banner' : 'Add banner'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2" label="Where to show this banner" hint="Hero = big slider · Side = small banners next to the slider (2 max) · Trio = row of 3 image banners · Duo = row of 2 wide banners · Trio 2 = second row of 3 lower on the page"><select className="input" value={edit.placement || 'hero'} onChange={s('placement')}><option value="hero">Hero slider (big)</option><option value="side">Side banners (next to slider)</option><option value="trio">Trio row (3 banners)</option><option value="duo">Duo row (2 wide banners)</option><option value="trio2">Trio row 2 (3 banners, lower)</option></select></Field>
            <Field className="sm:col-span-2" label="Image link *" hint="Hero: about 1700x1020 · Side: 600x500 · Trio: 1040x700 · Duo: 900x600. For Hero, Side and Duo the image sits on the right side."><input className="input" type="url" required value={edit.image} onChange={s('image')} /></Field>
            <Field label="Background colour" hint="For Hero, Side and Duo. Leave empty for the default."><div className="flex gap-2"><input type="color" className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-surface p-1" value={edit.bgColor || '#ece5d9'} onChange={s('bgColor')} /><input className="input" placeholder="#ece5d9" value={edit.bgColor || ''} onChange={s('bgColor')} /></div></Field>
            <div className="hidden sm:block" />
            <Field label="Title *" hint="Put *stars* around words to highlight them, e.g. Fresh *Organic* Fruits"><input className="input" required value={edit.title} onChange={s('title')} /></Field>
            <Field label="Title in Bangla"><input className="input" value={edit.titleBn} onChange={s('titleBn')} /></Field>
            <Field label="Small label above title" hint="Example: Only this week, -20% Off"><input className="input" value={edit.subtitle} onChange={s('subtitle')} /></Field>
            <Field label="Small label in Bangla"><input className="input" value={edit.subtitleBn} onChange={s('subtitleBn')} /></Field>
            <Field label="Button text"><input className="input" value={edit.ctaText} onChange={s('ctaText')} /></Field>
            <Field label="Button text in Bangla"><input className="input" value={edit.ctaTextBn} onChange={s('ctaTextBn')} /></Field>
            <Field label="Button link" hint="Example: /shop?flash=1 or https://..."><input className="input" value={edit.link} onChange={s('link')} /></Field>
            <Field label="Order" hint="Smaller shows first"><input className="input" type="number" value={edit.order} onChange={s('order')} /></Field>
            <div className="sm:col-span-2"><Toggle label="Visible in store" checked={edit.active} onChange={(v) => setEdit((x) => ({ ...x, active: v }))} /></div>
            <button className="btn btn-brand sm:col-span-2" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
