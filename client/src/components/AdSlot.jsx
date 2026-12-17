import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

// Ads render inside a sandboxed iframe with a reserved height, so they can never shift the page layout
// or run scripts against the store itself. Loaded only when scrolled near the viewport.
export default function AdSlot({ name, className = '' }) {
  const { settings, t } = useApp();
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  const slot = settings?.ads?.slots?.[name];
  const on = !!(settings?.ads?.enabled && slot?.enabled && slot?.code?.trim());

  useEffect(() => {
    if (!on || !ref.current) return undefined;
    if (!('IntersectionObserver' in window)) { setShow(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [on]);

  if (!on) return null;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}body{display:flex;justify-content:center;align-items:center;min-height:${slot.height}px}</style></head><body>${slot.code}</body></html>`;
  return (
    <aside ref={ref} className={`w-full ${className}`} aria-label={t('sponsored')}>
      <div className="mb-1 text-center text-[10px] text-muted/70">{t('sponsored')}</div>
      <div className="overflow-hidden rounded-xl border border-line bg-sunken/50" style={{ height: slot.height }}>
        {show && <iframe title={t('sponsored')} srcDoc={doc} loading="lazy" scrolling="no" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" className="h-full w-full border-0" />}
      </div>
    </aside>
  );
}
