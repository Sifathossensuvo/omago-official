import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSeo } from '../lib/hooks';
import { Empty } from '../components/ui';
import ProductGrid from '../components/ProductGrid';

export default function Wishlist() {
  const { t, wishlist } = useApp();
  useSeo(t('wishlist'));
  return (
    <div className="container-x py-8">
      <h1 className="mb-5 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl"><Heart className="fill-sale text-sale" />{t('wishlist')}</h1>
      {wishlist.length === 0 ? <Empty title={t('wishlistEmpty')} hint={t('wishlistEmptyHint')} action={<Link to="/shop" className="btn btn-brand">{t('startShopping')}</Link>} /> : <ProductGrid items={wishlist} cols="grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4" />}
    </div>
  );
}
