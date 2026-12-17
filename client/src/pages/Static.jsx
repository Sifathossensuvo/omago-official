import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSeo } from '../lib/hooks';

const copy = (name, en) => en.replaceAll('{name}', name);
const PAGES = {
  about: {
    en: ['About us', 'Welcome to {name}.\n\nWe hand-pick products across electronics, fashion, home, beauty and more, and bring them together in one clean, fast store so you can discover great deals without endless searching.\n\nEvery product page links you to a trusted partner store where you complete your purchase. We keep the catalogue fresh with new deals every day.'],
    bn: ['আমাদের সম্পর্কে', '{name}-এ স্বাগতম।\n\nআমরা ইলেকট্রনিক্স, ফ্যাশন, হোম, বিউটিসহ নানা ধরনের পণ্য বাছাই করে এক জায়গায় সাজিয়ে রাখি, যাতে আপনি সহজে ভালো ডিল খুঁজে পান।\n\nপ্রতিটি পণ্যের পেজ থেকে আপনি বিশ্বস্ত পার্টনার স্টোরে গিয়ে কেনাকাটা সম্পন্ন করবেন। প্রতিদিন নতুন ডিল যোগ হয়।'],
  },
  privacy: {
    en: ['Privacy policy', 'We respect your privacy.\n\nWhat we store: your language, theme and wishlist are saved only in your own browser. We do not ask you to create an account.\n\nWhat we measure: we count page views and Buy Now clicks per product to understand which items are useful. This does not identify you personally.\n\nAdvertising: our pages may show ads from third-party networks, which can use cookies to show relevant ads. Please read their policies for details.\n\nPartner stores: when you leave to buy a product, the partner store’s own privacy policy applies.\n\nQuestions? Use the contact page.'],
    bn: ['গোপনীয়তা নীতি', 'আমরা আপনার গোপনীয়তাকে সম্মান করি।\n\nআমরা কী সংরক্ষণ করি: আপনার ভাষা, থিম ও উইশলিস্ট শুধু আপনার নিজের ব্রাউজারে থাকে। আমরা অ্যাকাউন্ট খুলতে বলি না।\n\nআমরা কী পরিমাপ করি: কোন পণ্য কাজে লাগছে বুঝতে পেজ ভিউ ও Buy Now ক্লিক গণনা করি। এতে আপনাকে ব্যক্তিগতভাবে চেনা যায় না।\n\nবিজ্ঞাপন: আমাদের পেজে তৃতীয় পক্ষের বিজ্ঞাপন দেখা যেতে পারে, যারা প্রাসঙ্গিক বিজ্ঞাপন দেখাতে কুকি ব্যবহার করতে পারে।\n\nপার্টনার স্টোর: পণ্য কিনতে অন্য সাইটে গেলে সেই সাইটের গোপনীয়তা নীতি প্রযোজ্য হবে।\n\nপ্রশ্ন থাকলে যোগাযোগ পেজ দেখুন।'],
  },
  terms: {
    en: ['Terms of use', 'By using {name} you agree to these terms.\n\n1. Information: we work to keep prices and details accurate, but they are set by partner stores and can change without notice. Always confirm the final price on the partner store.\n\n2. Purchases: orders, payments, delivery, warranty and returns are handled by the partner store you buy from, not by {name}.\n\n3. Use of the site: do not misuse the site, attempt to disrupt it, or copy its content without permission.\n\n4. Changes: we may update these terms at any time.'],
    bn: ['ব্যবহারের শর্ত', '{name} ব্যবহার করলে আপনি এই শর্তগুলো মেনে নিচ্ছেন।\n\n১. তথ্য: আমরা দাম ও তথ্য সঠিক রাখার চেষ্টা করি, তবে এগুলো পার্টনার স্টোর নির্ধারণ করে এবং আগাম না জানিয়ে বদলাতে পারে। চূড়ান্ত দাম পার্টনার স্টোরে যাচাই করুন।\n\n২. কেনাকাটা: অর্ডার, পেমেন্ট, ডেলিভারি, ওয়ারেন্টি ও রিটার্ন সংশ্লিষ্ট পার্টনার স্টোর দেখে, {name} নয়।\n\n৩. সাইট ব্যবহার: সাইটের অপব্যবহার, বিঘ্ন ঘটানো বা অনুমতি ছাড়া কনটেন্ট কপি করা যাবে না।\n\n৪. পরিবর্তন: আমরা যেকোনো সময় এই শর্ত হালনাগাদ করতে পারি।'],
  },
  disclosure: {
    en: ['Partner disclosure', '{name} showcases products from partner stores. When you press Buy Now you are taken to the partner store to complete your purchase.\n\nWe may earn a commission from qualifying purchases and we may show advertising. This never adds to the price you pay, and it helps us keep the store free to use.'],
    bn: ['পার্টনার সংক্রান্ত তথ্য', '{name} পার্টনার স্টোরের পণ্য প্রদর্শন করে। Buy Now চাপলে কেনাকাটা সম্পন্ন করতে আপনাকে পার্টনার স্টোরে নেওয়া হয়।\n\nযোগ্য কেনাকাটা থেকে আমরা কমিশন পেতে পারি এবং বিজ্ঞাপন দেখাতে পারি। এতে আপনার দামে কোনো বাড়তি খরচ যোগ হয় না, আর এটি আমাদের স্টোর বিনামূল্যে চালু রাখতে সাহায্য করে।'],
  },
};

export function StaticPage({ id }) {
  const { lang, settings } = useApp();
  const [title, body] = PAGES[id][lang];
  const name = settings?.siteName || 'Kenakata';
  useSeo(title);
  return (
    <div className="container-x py-10"><article className="card mx-auto max-w-3xl p-6 sm:p-10">
      <h1 className="mb-5 text-3xl font-bold tracking-tight">{title}</h1>
      <div className="space-y-4 whitespace-pre-line text-[15px] leading-7 text-muted">{copy(name, body)}</div>
    </article></div>
  );
}

export function Contact() {
  const { t, settings } = useApp();
  useSeo(t('contact'));
  const rows = [[Mail, settings?.contactEmail, settings?.contactEmail && `mailto:${settings.contactEmail}`], [Phone, settings?.phone, settings?.phone && `tel:${settings.phone}`], [MapPin, settings?.address, null]].filter((r) => r[1]);
  return (
    <div className="container-x py-10"><div className="card mx-auto max-w-xl p-6 sm:p-10">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">{t('contact')}</h1>
      {rows.length ? <ul className="space-y-4">{rows.map(([Icon, text, href], i) => <li key={i} className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sunken text-brand"><Icon size={18} /></span>{href ? <a className="mt-2 break-all font-medium hover:text-brand" href={href}>{text}</a> : <span className="mt-2 font-medium">{text}</span>}</li>)}</ul> : <p className="text-muted">{settings?.siteName}</p>}
    </div></div>
  );
}

export function NotFound() {
  const { t } = useApp();
  useSeo(t('notFound'));
  return (
    <div className="container-x py-20 text-center">
      <div className="text-7xl font-bold text-brand">404</div>
      <h1 className="mt-3 text-2xl font-bold">{t('notFound')}</h1>
      <p className="mx-auto mt-2 max-w-sm text-muted">{t('notFoundHint')}</p>
      <Link to="/" className="btn btn-brand mt-6">{t('backHome')}</Link>
    </div>
  );
}
