import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useSiteContent } from '../content/siteContent';

// Öne çıkan burgerler bandı + çıtır tavuk ürünleri tanıtımı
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
              className="group relative flex flex-col sm:flex-row items-stretch overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-orange-400 to-orange-500 shadow-2xl shadow-black/40">
              <div className="flex flex-col justify-center gap-3 p-7 md:p-8 sm:w-1/2 order-2 sm:order-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-900">{p.eyebrow}</span>
                <h3 className="font-serif text-3xl md:text-4xl text-stone-950 leading-none">{p.title}</h3>
                <p className="text-stone-900/80 text-sm leading-relaxed">{p.text}</p>
                <span className="mt-2 inline-flex items-center gap-2 self-start rounded-full bg-red-900 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors group-hover:bg-red-800">
                  Menüde Gör <ArrowRight size={14} />
                </span>
              </div>
              <div className="sm:w-1/2 order-1 sm:order-2 flex items-center justify-center p-4">
                <img src={p.image} alt={p.title} loading="lazy"
                  className="max-h-64 sm:max-h-72 w-auto object-contain transition-transform duration-700 group-hover:scale-105" />
              </div>
            </a>
          ))}
        </div>
        )}
      </div>
    </section>
  );
};
