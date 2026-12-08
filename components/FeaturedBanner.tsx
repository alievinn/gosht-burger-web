import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useSiteContent } from '../content/siteContent';

// Öne çıkan burgerler bandı + çıtır tavuk ürünleri tanıtımı
// Eski turuncu arka planlı görseller, arka planı temizlenmiş sürümleriyle değiştirilir.
const cleanImage = (src: string) => src.replace(/citir-(kova|tavuk)-promo\.webp$/, 'citir-$1-sade.webp');
export const FeaturedBanner: React.FC = () => {
  const { featured } = useSiteContent();
  if (!featured.enabled) return null;
  return (
    <section aria-label="Öne çıkan lezzetler" className="bg-stone-950 pt-16 md:pt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-6 md:space-y-8">
        {featured.bannerImage && <a href="#menu" className="group block relative overflow-hidden rounded-3xl border border-white/5 shadow-2xl shadow-black/50">
          <img
            src={featured.bannerImage}
            alt={featured.bannerAlt}
            loading="lazy"
            className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.02]"
          />
        </a>}

        {featured.showCards && featured.cards.length > 0 && (
        <div className={`grid grid-cols-1 gap-6 md:gap-8 ${featured.cards.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {featured.cards.map((p, i) => (
            <a key={i} href="#menu"
              className="group relative flex flex-col sm:flex-row items-stretch overflow-hidden rounded-3xl border border-white/5 bg-stone-900 shadow-2xl shadow-black/40 transition-colors hover:border-red-900/40">
              <div className="relative z-10 flex flex-col justify-center gap-3 p-6 md:p-8 sm:w-1/2 order-2 sm:order-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-500">{p.eyebrow}</span>
                <h3 className="font-serif text-3xl md:text-4xl text-white leading-none">{p.title}</h3>
                <p className="text-stone-400 text-sm font-light leading-relaxed">{p.text}</p>
                <span className="mt-2 inline-flex items-center gap-2 self-start rounded-full bg-red-900 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors group-hover:bg-red-800">
                  Menüde Gör <ArrowRight size={14} />
                </span>
              </div>
              <div className="relative sm:w-1/2 order-1 sm:order-2 flex items-center justify-center p-6 pb-0 sm:p-6">
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(127,29,29,0.35),transparent_65%)]" />
                <img src={cleanImage(p.image)} alt={p.title} loading="lazy"
                  className="relative max-h-56 sm:max-h-64 w-auto object-contain drop-shadow-[0_20px_25px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:scale-105" />
              </div>
            </a>
          ))}
        </div>
        )}
      </div>
    </section>
  );
};
