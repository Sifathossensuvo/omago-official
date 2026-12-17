import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, Music2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAsync } from '../lib/hooks';
import { api } from '../lib/api';
import { Logo } from './Header';
import AdSlot from './AdSlot';

export default function Footer() {
  const { settings, t, loc } = useApp();
  const { data: cats } = useAsync(() => api.categories().catch(() => []), []);
  const s = settings?.social || {};
  const soc = [[s.facebook, Facebook, 'Facebook'], [s.instagram, Instagram, 'Instagram'], [s.youtube, Youtube, 'YouTube'], [s.tiktok, Music2, 'TikTok']].filter((x) => x[0]);
  const link = 'block py-[7px] text-[15px] text-ink transition hover:text-brand';
  const h = 'mb-5 text-lg font-bold text-ink';
  return (
    <footer className="mt-8 border-t border-line bg-surface pb-16 lg:pb-0">
      <div className="container-x pt-6"><AdSlot name="footerTop" /></div>
      <div className="container-x grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:py-14">
        <div>
          <Logo className="mb-5" />
          <p className="mb-3 max-w-xs text-[15px] leading-6 text-ink">{loc(settings, 'tagline')}</p>
          {settings?.address && <p className="text-[15px] leading-6 text-ink">{settings.address}</p>}
          {settings?.contactEmail && <a className="mt-2 block break-all text-[15px] text-ink hover:text-brand" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}
          {settings?.phone && <div className="mt-4"><p className="text-[15px] text-ink">{t('callUs')} 24x7</p><a href={`tel:${settings.phone}`} className="text-2xl font-bold text-brand">{settings.phone}</a></div>}
          {soc.length > 0 && <div className="mt-5 flex gap-2.5">{soc.map(([href, Icon, name]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="grid h-[34px] w-[34px] place-items-center rounded-full bg-sunken text-ink transition hover:bg-brand hover:text-brand-ink"><Icon size={16} /></a>)}</div>}
        </div>
        <div><h3 className={h}>{t('productsCol')}</h3>
          <Link className={link} to="/shop?sort=discount">{t('pricesDrop')}</Link><Link className={link} to="/shop">{t('newProducts')}</Link><Link className={link} to="/shop?sort=popular">{t('bestSellers')}</Link><Link className={link} to="/shop?flash=1">{t('flashDeals')}</Link>
        </div>
        <div><h3 className={h}>{t('ourCompany')}</h3>
          <Link className={link} to="/about">{t('about')}</Link><Link className={link} to="/contact">{t('contact')}</Link><Link className={link} to="/terms">{t('terms')}</Link><Link className={link} to="/privacy">{t('privacy')}</Link><Link className={link} to="/disclosure">{t('disclosure')}</Link>
        </div>
        <div><h3 className={h}>{t('trendingCategory')}</h3>
          {(cats || []).slice(0, 7).map((c) => <Link key={c._id} className={link} to={`/shop?category=${c.slug}`}>{loc(c, 'name')}</Link>)}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x space-y-1.5 py-5 text-center text-[13px] text-muted">
          <p className="mx-auto max-w-4xl">{loc(settings, 'disclosure')}</p>
          <p>© {new Date().getFullYear()} {settings?.siteName || 'Kenakata'}. {t('rights')}</p>
        </div>
      </div>
    </footer>
  );
}
