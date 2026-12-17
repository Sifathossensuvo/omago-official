import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, Image, Settings, Mail, LogOut, Menu, X, ExternalLink, Store } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { useApp } from '../context/AppContext';
import { Spinner } from './kit';

const links = [['/admin', 'Dashboard', LayoutDashboard, true], ['/admin/products', 'Products', Package], ['/admin/categories', 'Categories', Tags], ['/admin/banners', 'Banners', Image], ['/admin/subscribers', 'Subscribers', Mail], ['/admin/settings', 'Settings & Ads', Settings]];

export default function AdminLayout() {
  const { user, ready, logout } = useAdmin();
  const { settings } = useApp();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => { document.title = `Admin | ${settings?.siteName || 'Kenakata'}`; }, [settings]);
  if (!ready) return <Spinner />;
  if (!user) return <Navigate to="/admin/login" state={{ from: loc.pathname }} replace />;

  const nav = (
    <>
      <div className="flex items-center gap-2.5 px-3 pb-5 pt-1"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-brand-ink"><Store size={18} /></span><div><div className="font-extrabold leading-none">{settings?.siteName || 'Kenakata'}</div><div className="text-[11px] text-muted">Admin panel</div></div></div>
      <nav className="flex-1 space-y-1">
        {links.map(([to, label, Icon, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-brand text-brand-ink' : 'text-muted hover:bg-sunken hover:text-ink'}`}><Icon size={18} />{label}</NavLink>)}
      </nav>
      <div className="space-y-1 border-t border-line pt-3">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-sunken hover:text-ink"><ExternalLink size={18} />View store</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-sale hover:bg-sale/10"><LogOut size={18} />Log out</button>
      </div>
    </>
  );
  return (
    <div className="min-h-screen bg-bg lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface p-4 lg:flex">{nav}</aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
          <button className="btn btn-ghost !p-2.5" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <span className="font-extrabold">{settings?.siteName || 'Kenakata'} Admin</span><span className="w-10" />
        </header>
        {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} /><div className="animate-rise absolute inset-y-0 left-0 flex w-72 flex-col bg-surface p-4"><button className="btn btn-ghost mb-2 !p-2 self-end" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>{nav}</div></div>}
        <main className="mx-auto w-full max-w-[1200px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
