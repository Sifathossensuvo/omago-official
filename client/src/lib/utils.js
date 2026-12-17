export const hexToRgb = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null; const n = parseInt(m[1], 16); return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`; };
export const readableOn = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '255 255 255'; const n = parseInt(m[1], 16); const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; return l > 0.6 ? '20 20 30' : '255 255 255'; };
export const cn = (...a) => a.filter(Boolean).join(' ');
export const timeLeft = (end) => { const ms = new Date(end).getTime() - Date.now(); if (isNaN(ms) || ms <= 0) return null; const s = Math.floor(ms / 1000); return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }; };
export const FALLBACK_IMG = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23e9ebf5'/%3E%3Cpath d='M130 150h140l-14 110H144z' fill='%23c9cde3'/%3E%3C/svg%3E";
export const onImgError = (e) => { if (e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG; };

// "Fresh *Nutritious* Crisp" -> parts with highlighted words
export const splitHighlight = (text = '') => String(text).split(/(\*[^*]+\*)/g).filter(Boolean).map((p) => (p.startsWith('*') && p.endsWith('*') && p.length > 2 ? { hl: true, t: p.slice(1, -1) } : { hl: false, t: p }));
export const stripHighlight = (text = '') => String(text).replace(/\*/g, '');
