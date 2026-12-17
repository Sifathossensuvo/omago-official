const c = (v) => `rgb(var(${v}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { tint: c('--tint'), beige: c('--beige'), bg: c('--bg'), surface: c('--surface'), sunken: c('--sunken'), ink: c('--ink'), muted: c('--muted'), line: c('--line'), brand: c('--brand'), 'brand-ink': c('--brand-ink'), accent: c('--accent'), 'accent-ink': c('--accent-ink'), sale: '#fb3737', coral: '#ff5959', ok: '#2db57f' },
      fontFamily: { sans: ['Quicksand', '"Hind Siliguri"', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgb(var(--shadow) / .04)', lift: '0 10px 30px -10px rgb(var(--shadow) / .22)' },
      keyframes: { shimmer: { '100%': { transform: 'translateX(100%)' } }, rise: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } }, pop: { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'none' } } },
      animation: { rise: 'rise .35s ease-out both', pop: 'pop .2s ease-out both' },
    },
  },
  plugins: [],
};
