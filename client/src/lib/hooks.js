import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';
import { useApp } from '../context/AppContext';

export function useSeo(title, description) {
  const { settings } = useApp();
  useEffect(() => {
    const name = settings?.siteName || 'Kenakata';
    document.title = title ? `${title} | ${name}` : settings?.seoTitle || `${name}${settings?.tagline ? ' - ' + settings.tagline : ''}`;
    const d = description || settings?.seoDescription || settings?.tagline || '';
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
    m.setAttribute('content', d.slice(0, 160));
  }, [title, description, settings]);
}

// Loads data with loading / error state and a manual reload.
export function useAsync(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn); fnRef.current = fn;
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current().then((data) => alive && setState({ data, loading: false, error: null }), (error) => alive && setState({ data: null, loading: false, error }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, reload: useCallback(() => setTick((x) => x + 1), []) };
}

// Opens the partner store. The tab is opened synchronously so popup blockers allow it.
export function useBuy() {
  const { toast, t } = useApp();
  return useCallback((slug) => {
    const w = window.open('about:blank', '_blank');
    if (w) { try { w.opener = null; w.document.title = t('openingStore'); w.document.body.innerHTML = `<p style="font-family:system-ui;padding:24px;color:#555">${t('openingStore')}</p>`; } catch { /* cross-origin guard */ } }
    api.click(slug).then(({ url }) => {
      if (w && !w.closed) w.location.replace(url); else window.location.assign(url);
    }).catch(() => { if (w) w.close(); toast(t('error'), 'error'); });
  }, [toast, t]);
}
