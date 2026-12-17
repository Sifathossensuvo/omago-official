import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ChevronLeft, ChevronRight, SearchX, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { timeLeft } from '../lib/utils';

export function Stars({ value = 0, count, size = 13 }) {
  const { num, dec, t } = useApp();
  const v = Math.round(Number(value) || 0);
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted" aria-label={`${dec(value)} / 5`}>
      <span className="inline-flex gap-[1.5px]">
        {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= v ? 'fill-[#ffb400] text-[#ffb400]' : 'fill-line text-line'} />)}
      </span>
      {count ? <span>({num(count)})</span> : null}
      <span className="sr-only">{t('reviews')}</span>
    </span>
  );
}

// Centered heading: small green label above a bold title (matches the design)
export function SectionHead({ label, title, className = '', right }) {
  return (
    <div className={`relative mb-6 text-center sm:mb-8 ${className}`}>
      {label && <p className="text-sm font-semibold text-brand">{label}</p>}
      <h2 className="h-section mt-0.5 break-words text-ink">{title}</h2>
      {right && <div className="mt-3 flex justify-center sm:absolute sm:bottom-1 sm:right-0 sm:mt-0">{right}</div>}
    </div>
  );
}

export function Section({ title, label, to, children, className = '' }) {
  const { t } = useApp();
  return (
    <section className={`container-x py-6 sm:py-10 ${className}`}>
      <SectionHead label={label} title={title} right={to && <Link to={to} className="flex items-center gap-0.5 text-sm font-bold text-brand hover:underline">{t('viewAll')}<ChevronRight size={16} /></Link>} />
      {children}
    </section>
  );
}

// Horizontal product carousel with arrows (arrows show on hover for desktop, swipe on touch)
export function Rail({ children, className = '', cols = 'auto-cols-[46%] sm:auto-cols-[31%] md:auto-cols-[24%] lg:auto-cols-[19.2%] xl:auto-cols-[15.7%]' }) {
  const ref = useRef(null);
  const [can, setCan] = useState({ l: false, r: false });
  const check = () => { const e = ref.current; if (!e) return; setCan({ l: e.scrollLeft > 4, r: e.scrollLeft + e.clientWidth < e.scrollWidth - 4 }); };
  useEffect(() => { check(); const e = ref.current; if (!e) return undefined; const ro = new ResizeObserver(check); ro.observe(e); return () => ro.disconnect(); });
  const go = (d) => { const e = ref.current; if (e) e.scrollBy({ left: d * e.clientWidth * 0.85, behavior: 'smooth' }); };
  return (
    <div className={`group/rail relative ${className}`}>
      <div ref={ref} onScroll={check} className={`no-scrollbar grid snap-x snap-mandatory grid-flow-col ${cols} gap-3 overflow-x-auto scroll-smooth pb-1 sm:gap-5 [&>*]:snap-start`}>{children}</div>
      {can.l && <button onClick={() => go(-1)} aria-label="Previous" className="absolute -left-3 top-[38%] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink shadow-lift transition hover:bg-brand hover:text-brand-ink sm:grid lg:opacity-0 lg:group-hover/rail:opacity-100"><ChevronLeft size={20} /></button>}
      {can.r && <button onClick={() => go(1)} aria-label="Next" className="absolute -right-3 top-[38%] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink shadow-lift transition hover:bg-brand hover:text-brand-ink sm:grid lg:opacity-0 lg:group-hover/rail:opacity-100"><ChevronRight size={20} /></button>}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card overflow-hidden p-3 sm:p-4">
      <div className="skeleton aspect-square rounded-lg" />
      <div className="space-y-2 pt-3"><div className="skeleton h-4 w-full rounded" /><div className="skeleton h-4 w-2/3 rounded" /><div className="skeleton h-3 w-1/3 rounded" /><div className="flex items-end justify-between pt-2"><div className="skeleton h-5 w-16 rounded" /><div className="skeleton h-10 w-10 rounded-md" /></div></div>
    </div>
  );
}
export const GridSkeleton = ({ n = 8 }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">{Array.from({ length: n }, (_, i) => <CardSkeleton key={i} />)}</div>
);

export function Empty({ title, hint, action }) {
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-sunken text-muted"><SearchX /></div>
      <h3 className="text-lg font-bold">{title}</h3>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBox({ error, onRetry }) {
  const { t } = useApp();
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center px-6 py-10 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-sale/10 text-sale"><AlertTriangle /></div>
      <p className="text-sm text-muted">{error?.message || t('error')}</p>
      {onRetry && <button className="btn btn-brand mt-4" onClick={onRetry}>{t('retry')}</button>}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  const { t, num } = useApp();
  if (pages <= 1) return null;
  const list = [];
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) list.push(i); else if (list[list.length - 1] !== '…') list.push('…');
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
      <button className="btn btn-outline !h-10 !w-10 !p-0" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={t('prev')}><ChevronLeft size={16} /></button>
      {list.map((p, i) => p === '…' ? <span key={`d${i}`} className="px-1 text-muted">…</span> : (
        <button key={p} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined} className={`h-10 min-w-10 rounded-full px-3 text-sm font-bold transition ${p === page ? 'bg-brand text-brand-ink' : 'border border-line bg-surface hover:bg-sunken'}`}>{num(p)}</button>
      ))}
      <button className="btn btn-outline !h-10 !w-10 !p-0" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label={t('next')}><ChevronRight size={16} /></button>
    </nav>
  );
}

// variant "light" = white boxes on a dark/brand background, "coral" = the red boxes used in Deal of the week
export function Countdown({ end, onDone, variant = 'light' }) {
  const { num, t } = useApp();
  const [left, setLeft] = useState(() => timeLeft(end));
  useEffect(() => {
    setLeft(timeLeft(end));
    const id = setInterval(() => { const l = timeLeft(end); setLeft(l); if (!l) { clearInterval(id); if (onDone) onDone(); } }, 1000);
    return () => clearInterval(id);
  }, [end, onDone]);
  if (!left) return null;
  const pad = (v) => (v < 10 ? `${num(0)}${num(v)}` : num(v));
  const cls = variant === 'coral' ? 'bg-coral text-white' : 'bg-white/15 text-inherit backdrop-blur';
  const box = (v, l) => (
    <div className={`min-w-[50px] rounded-md px-1.5 py-1.5 text-center ${cls}`}>
      <div className="text-base font-bold leading-none tabular-nums">{pad(v)}</div>
      <div className="mt-1 text-[10px] opacity-80">{l}</div>
    </div>
  );
  return <div className="flex gap-2" role="timer">{box(left.d, t('days'))}{box(left.h, t('hrs'))}{box(left.m, t('mins'))}{box(left.s, t('secs'))}</div>;
}
