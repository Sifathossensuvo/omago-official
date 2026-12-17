import { useEffect, useState } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useApp } from '../context/AppContext';
import { useAsync } from '../lib/hooks';
import { ErrorBox } from '../components/ui';
import { Field, PageHead, Spinner, Toggle } from './kit';

const SLOTS = [
  ['homeMid', 'Home page: middle', 'Between Trending and Featured', 90],
  ['homeBottom', 'Home page: bottom', 'After New arrivals', 90],
  ['shopGrid', 'Shop page: inside product list', 'Repeats between rows of products', 90],
  ['productSide', 'Product page: below Buy Now', 'Next to the product details', 250],
  ['productBottom', 'Product page: bottom', 'Before related products', 90],
  ['footerTop', 'Footer: top', 'Just above the footer on every page', 90],
];

export default function SettingsPage() {
  const { toast } = useApp();
  const { data, loading, error, reload } = useAsync(() => adminApi.settings(), []);
  const [f, setF] = useState(null);
  const [tab, setTab] = useState('store');
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  useEffect(() => { if (data) setF({ ...data, topNote: data.topNote ?? '', topNoteBn: data.topNoteBn ?? '', home: { about: { enabled: true, label: '', labelBn: '', title: '', titleBn: '', text: '', textBn: '', bullets: [], image1: '', image2: '', ctaText: '', ctaLink: '', ...data.home?.about }, newsletter: { enabled: true, title: '', titleBn: '', subtitle: '', subtitleBn: '', image: '', ...data.home?.newsletter }, testimonials: data.home?.testimonials || [] }, social: { facebook: '', instagram: '', youtube: '', tiktok: '', ...data.social }, ads: { enabled: false, gridEvery: 8, ...data.ads, slots: { ...Object.fromEntries(SLOTS.map(([k, , , h]) => [k, { enabled: false, code: '', height: h }])), ...data.ads?.slots } } }); }, [data]);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (loading || !f) return <Spinner />;

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const setAbout = (k, v) => setF((x) => ({ ...x, home: { ...x.home, about: { ...x.home.about, [k]: v } } }));
  const setNews = (k, v) => setF((x) => ({ ...x, home: { ...x.home, newsletter: { ...x.home.newsletter, [k]: v } } }));
  const setTest = (i, k, v) => setF((x) => ({ ...x, home: { ...x.home, testimonials: x.home.testimonials.map((t, j) => (j === i ? { ...t, [k]: v } : t)) } }));
  const soc = (k) => (e) => setF((x) => ({ ...x, social: { ...x.social, [k]: e.target.value } }));
  const slot = (k, patch) => setF((x) => ({ ...x, ads: { ...x.ads, slots: { ...x.ads.slots, [k]: { ...x.ads.slots[k], ...patch } } } }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await adminApi.saveSettings(f); toast('Settings saved. Visitors see changes within a minute.'); } catch (x) { toast(x.message, 'error'); } finally { setBusy(false); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    try { await adminApi.password(pw); toast('Password changed'); setPw({ currentPassword: '', newPassword: '' }); } catch (x) { toast(x.message, 'error'); }
  };
  const tabs = [['store', 'Store'], ['home', 'Homepage'], ['ads', 'Ads'], ['security', 'Password']];

  return (
    <div>
      <PageHead title="Settings & Ads" sub="Brand, contact info, advertising and security" />
      <div className="mb-4 flex gap-1 rounded-2xl bg-sunken p-1">{tabs.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${tab === k ? 'bg-surface shadow-card' : 'text-muted'}`}>{l}</button>)}</div>

      {tab !== 'security' && (
        <form onSubmit={save} className="space-y-4">
          {tab === 'store' && <>
            <section className="card grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Store name"><input className="input" value={f.siteName} onChange={set('siteName')} /></Field>
              <Field label="Logo link (optional)"><input className="input" type="url" value={f.logoUrl} onChange={set('logoUrl')} /></Field>
              <Field label="Tagline"><input className="input" value={f.tagline} onChange={set('tagline')} /></Field>
              <Field label="Tagline in Bangla"><input className="input" value={f.taglineBn} onChange={set('taglineBn')} /></Field>
              <Field label="Top promo text" hint="Shown in the first strip with a Shop Now button"><input className="input" value={f.announcement} onChange={set('announcement')} /></Field>
              <Field label="Top promo text in Bangla"><input className="input" value={f.announcementBn} onChange={set('announcementBn')} /></Field>
              <Field label="Info line (next to the clock icon)"><input className="input" value={f.topNote} onChange={set('topNote')} /></Field>
              <Field label="Info line in Bangla"><input className="input" value={f.topNoteBn} onChange={set('topNoteBn')} /></Field>
              <Field label="Main colour"><div className="flex gap-2"><input type="color" className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-surface p-1" value={f.primaryColor} onChange={set('primaryColor')} /><input className="input" value={f.primaryColor} onChange={set('primaryColor')} /></div></Field>
              <Field label="Accent colour (buttons)"><div className="flex gap-2"><input type="color" className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-surface p-1" value={f.accentColor} onChange={set('accentColor')} /><input className="input" value={f.accentColor} onChange={set('accentColor')} /></div></Field>
              <Field label="Currency symbol"><input className="input" maxLength={4} value={f.currency} onChange={set('currency')} /></Field>
            </section>
            <section className="card grid gap-4 p-5 sm:grid-cols-2">
              <h2 className="font-bold sm:col-span-2">Contact & social</h2>
              <Field label="Email"><input className="input" type="email" value={f.contactEmail} onChange={set('contactEmail')} /></Field>
              <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} /></Field>
              <Field label="Address" className="sm:col-span-2"><input className="input" value={f.address} onChange={set('address')} /></Field>
              {['facebook', 'instagram', 'youtube', 'tiktok'].map((k) => <Field key={k} label={`${k[0].toUpperCase()}${k.slice(1)} link`}><input className="input" type="url" value={f.social[k]} onChange={soc(k)} /></Field>)}
            </section>
            <section className="card grid gap-4 p-5">
              <h2 className="font-bold">Partner notice (footer text)</h2>
              <Field label="English"><textarea className="input min-h-[80px]" value={f.disclosure} onChange={set('disclosure')} /></Field>
              <Field label="Bangla"><textarea className="input min-h-[80px]" value={f.disclosureBn} onChange={set('disclosureBn')} /></Field>
            </section>
            <section className="card grid gap-4 p-5">
              <h2 className="font-bold">Search engine (SEO)</h2>
              <Field label="Home page title"><input className="input" value={f.seoTitle} onChange={set('seoTitle')} /></Field>
              <Field label="Home page description"><textarea className="input min-h-[70px]" maxLength={160} value={f.seoDescription} onChange={set('seoDescription')} /></Field>
            </section>
          </>}

          {tab === 'home' && <>
            <section className="card space-y-4 p-5">
              <h2 className="font-bold">About section</h2>
              <Toggle label="Show About section" checked={f.home.about.enabled} onChange={(v) => setAbout('enabled', v)} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Small label"><input className="input" value={f.home.about.label} onChange={(e) => setAbout('label', e.target.value)} /></Field>
                <Field label="Small label in Bangla"><input className="input" value={f.home.about.labelBn} onChange={(e) => setAbout('labelBn', e.target.value)} /></Field>
                <Field label="Heading"><input className="input" value={f.home.about.title} onChange={(e) => setAbout('title', e.target.value)} /></Field>
                <Field label="Heading in Bangla"><input className="input" value={f.home.about.titleBn} onChange={(e) => setAbout('titleBn', e.target.value)} /></Field>
                <Field label="Text" hint="New line = new paragraph"><textarea className="input min-h-[110px]" value={f.home.about.text} onChange={(e) => setAbout('text', e.target.value)} /></Field>
                <Field label="Text in Bangla"><textarea className="input min-h-[110px]" value={f.home.about.textBn} onChange={(e) => setAbout('textBn', e.target.value)} /></Field>
                <Field label="Bullet points" hint="One per line" className="sm:col-span-2"><textarea className="input min-h-[80px]" value={(f.home.about.bullets || []).join('\n')} onChange={(e) => setAbout('bullets', e.target.value.split('\n'))} /></Field>
                <Field label="Image 1 link" hint="Leave empty to use product photos"><input className="input" type="url" value={f.home.about.image1} onChange={(e) => setAbout('image1', e.target.value)} /></Field>
                <Field label="Image 2 link"><input className="input" type="url" value={f.home.about.image2} onChange={(e) => setAbout('image2', e.target.value)} /></Field>
                <Field label="Button text"><input className="input" value={f.home.about.ctaText} onChange={(e) => setAbout('ctaText', e.target.value)} /></Field>
                <Field label="Button link"><input className="input" value={f.home.about.ctaLink} onChange={(e) => setAbout('ctaLink', e.target.value)} placeholder="/about" /></Field>
              </div>
            </section>
            <section className="card space-y-4 p-5">
              <h2 className="font-bold">Newsletter section</h2>
              <Toggle label="Show Newsletter section" hint="Emails collected here appear in the Subscribers page" checked={f.home.newsletter.enabled} onChange={(v) => setNews('enabled', v)} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading"><input className="input" value={f.home.newsletter.title} onChange={(e) => setNews('title', e.target.value)} /></Field>
                <Field label="Heading in Bangla"><input className="input" value={f.home.newsletter.titleBn} onChange={(e) => setNews('titleBn', e.target.value)} /></Field>
                <Field label="Sub text"><input className="input" value={f.home.newsletter.subtitle} onChange={(e) => setNews('subtitle', e.target.value)} /></Field>
                <Field label="Sub text in Bangla"><input className="input" value={f.home.newsletter.subtitleBn} onChange={(e) => setNews('subtitleBn', e.target.value)} /></Field>
                <Field label="Image link (optional)" hint="A cut-out photo with transparent background looks best" className="sm:col-span-2"><input className="input" type="url" value={f.home.newsletter.image} onChange={(e) => setNews('image', e.target.value)} /></Field>
              </div>
            </section>
            <section className="card space-y-3 p-5">
              <div className="flex items-center justify-between"><h2 className="font-bold">Customer reviews</h2><button type="button" className="btn btn-ghost !py-1.5" onClick={() => setF((x) => ({ ...x, home: { ...x.home, testimonials: [...x.home.testimonials, { name: '', text: '', rating: 5, avatar: '' }].slice(0, 12) } }))}><Plus size={15} />Add review</button></div>
              <p className="text-xs text-muted">Only add real reviews from real customers. The section stays hidden while this list is empty.</p>
              {f.home.testimonials.map((t, i) => (
                <div key={i} className="grid gap-3 rounded-[10px] border border-line p-3 sm:grid-cols-[1fr_1fr_90px_auto]">
                  <input className="input" placeholder="Customer name" value={t.name} onChange={(e) => setTest(i, 'name', e.target.value)} aria-label="Customer name" />
                  <input className="input" type="url" placeholder="Photo link (optional)" value={t.avatar} onChange={(e) => setTest(i, 'avatar', e.target.value)} aria-label="Photo link" />
                  <input className="input" type="number" min="1" max="5" value={t.rating} onChange={(e) => setTest(i, 'rating', e.target.value)} aria-label="Rating" />
                  <button type="button" className="btn btn-danger !p-2.5" onClick={() => setF((x) => ({ ...x, home: { ...x.home, testimonials: x.home.testimonials.filter((_, j) => j !== i) } }))} aria-label="Remove review"><Trash2 size={15} /></button>
                  <textarea className="input min-h-[70px] sm:col-span-4" placeholder="What the customer said" value={t.text} onChange={(e) => setTest(i, 'text', e.target.value)} aria-label="Review text" />
                </div>
              ))}
            </section>
          </>}

          {tab === 'ads' && <>
            <section className="card space-y-4 p-5">
              <Toggle label="Show ads on the store" hint="Master switch. Turn off to hide all ads instantly." checked={f.ads.enabled} onChange={(v) => setF((x) => ({ ...x, ads: { ...x.ads, enabled: v } }))} />
              <Field label="Insert an ad after every N products (shop page)" hint="Between 4 and 24. Use a number like 8 or 12 so the grid stays tidy."><input className="input !w-32" type="number" min="4" max="24" value={f.ads.gridEvery} onChange={(e) => setF((x) => ({ ...x, ads: { ...x.ads, gridEvery: e.target.value } }))} /></Field>
              <p className="rounded-xl bg-sunken p-3 text-xs leading-6 text-muted">Paste the ad code from your ad network (for example the banner code from Adsterra) into a spot below. Each ad has a reserved height, so the page never jumps when an ad loads. Always follow your ad network’s rules: never click your own ads and never send fake traffic.</p>
            </section>
            {SLOTS.map(([k, label, where]) => (
              <section key={k} className="card space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">{label}</h2><p className="text-xs text-muted">{where}</p></div></div>
                <Toggle label="Enabled" checked={f.ads.slots[k].enabled} onChange={(v) => slot(k, { enabled: v })} />
                <Field label="Height in pixels" hint="Match your banner size, e.g. 90 for 728x90, 250 for 300x250"><input className="input !w-32" type="number" min="50" max="700" value={f.ads.slots[k].height} onChange={(e) => slot(k, { height: e.target.value })} /></Field>
                <Field label="Ad code"><textarea className="input min-h-[100px] font-mono text-xs" spellCheck={false} placeholder="<script>...</script>" value={f.ads.slots[k].code} onChange={(e) => slot(k, { code: e.target.value })} /></Field>
              </section>
            ))}
          </>}
          <div className="sticky bottom-3 flex justify-end"><button className="btn btn-brand !px-6 !py-3 shadow-lift" disabled={busy}><Save size={16} />{busy ? 'Saving…' : 'Save changes'}</button></div>
        </form>
      )}

      {tab === 'security' && (
        <form onSubmit={changePw} className="card max-w-md space-y-4 p-5">
          <Field label="Current password"><input className="input" type="password" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
          <Field label="New password" hint="At least 8 characters"><input className="input" type="password" autoComplete="new-password" minLength={8} required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
          <button className="btn btn-brand">Change password</button>
        </form>
      )}
    </div>
  );
}
