import React from 'react';
import { Phone, Navigation, MessageCircle, ShoppingBag } from 'lucide-react';
import { Branch } from '../types';

interface Props {
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  branches: Branch[];
}

// Telefonda ekranın altında sabit duran hızlı eylem çubuğu
export const MobileActionBar: React.FC<Props> = ({ cartCount, cartTotal, onOpenCart, branches }) => {
  const b: any = branches.find((x: any) => x.isActive !== false) || {};
  const phone = String(b.phone || '05078641672').replace(/\D/g, '');
  const tel = '+90' + phone.replace(/^90/, '').replace(/^0/, '');
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Gosht Burger ' + (b.address || 'Gap Mah. Cafeler Cd.') + ' Batman')}`;
  const item = 'flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold uppercase tracking-wider text-stone-300 active:scale-95 transition-transform';

  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-[60] border-t border-white/10 bg-stone-950/90 backdrop-blur-xl"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="grid grid-cols-[1fr_1fr_1fr_1.5fr] items-center gap-1 px-2 py-1.5">
        <a href={`tel:${tel}`} className={item} aria-label="Restoranı ara">
          <Phone size={19} className="text-red-500" /> Ara
        </a>
        <a href={maps} target="_blank" rel="noopener noreferrer" className={item} aria-label="Yol tarifi al">
          <Navigation size={19} className="text-red-500" /> Yol Tarifi
        </a>
        <button type="button" onClick={() => window.dispatchEvent(new Event('gosht:open-chat'))} className={item} aria-label="Asistana sor">
          <MessageCircle size={19} className="text-red-500" /> Asistan
        </button>
        <button type="button" onClick={onOpenCart}
          className="relative flex items-center justify-center gap-2 rounded-xl bg-red-900 px-3 py-3 text-white shadow-lg shadow-red-900/30 active:scale-95 transition-transform"
          aria-label="Sepeti aç">
          <ShoppingBag size={18} />
          <span className="text-[11px] font-bold uppercase tracking-wider">
            {cartCount > 0 ? `${cartTotal.toLocaleString('tr-TR')} TL` : 'Sepet'}
          </span>
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1 min-w-5 h-5 px-1 rounded-full bg-amber-400 text-stone-950 text-[10px] font-black flex items-center justify-center">{cartCount}</span>
          )}
        </button>
      </div>
    </div>
  );
};
