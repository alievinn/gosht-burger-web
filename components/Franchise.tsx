import React, { useState, useEffect } from 'react';
import {
  TrendingUp, ShieldCheck, Users, BookOpen, ArrowRight, Truck, Megaphone,
  ChefHat, PartyPopper, Palette, GraduationCap, MapPin, Handshake, Heart, Target, Plus, MessageCircle,
} from 'lucide-react';
import { SiteSettings } from '../types';
import { motion } from 'motion/react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useSiteContent } from '../content/siteContent';
import { useIsMobile } from './useIsMobile';

interface FranchiseProps {
  onOpenFranchise: () => void;
}

const WHY_ICONS = [ShieldCheck, TrendingUp, BookOpen, Users];
const SUPPORT_ICONS = [GraduationCap, Truck, ChefHat, Megaphone, Palette, PartyPopper];
const PARTNER_ICONS = [Heart, Target, MapPin, Handshake];

export const Franchise: React.FC<FranchiseProps> = ({ onOpenFranchise }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { franchisePage: fp } = useSiteContent();
  const isMobile = useIsMobile();
  const [showAllSupport, setShowAllSupport] = useState(false);

  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'siteConfig');
    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => { if (snapshot.exists()) setSettings(snapshot.data() as SiteSettings); },
      (e) => console.error('Error fetching franchise settings:', e)
    );
    return () => unsubscribe();
  }, []);

  const fade = isMobile ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6 } };

  return (
    <section id="franchise" className="relative overflow-hidden bg-stone-950 py-16 md:py-32 scroll-mt-28">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px w-full bg-gradient-to-r from-transparent via-stone-800 to-transparent" />
      <div className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-red-900/10 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8">
        {/* Başlık + görsel */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div {...fade}>
            <div className="mb-5 flex items-center gap-3">
              <div className="h-px w-8 bg-red-600" />
              <span className="text-[11px] font-bold uppercase tracking-[0.35em] text-red-500">{settings?.franchiseLabel || 'İş Ortaklığı'}</span>
            </div>
            <h2 className="font-serif text-5xl leading-[0.95] tracking-tight text-white md:text-7xl">
              {fp.headline}
            </h2>
            <p className="mt-6 font-serif text-xl italic text-stone-300 md:text-2xl">
              {settings?.franchiseQuote || '"Güçlü Bir Marka. Lezzet Odaklı Bir Yatırım."'}
            </p>
            <div className="mt-6 max-w-xl text-base font-light leading-relaxed text-stone-400">
              {settings?.franchiseText
                ? <div className="whitespace-pre-wrap">{settings.franchiseText}</div>
                : <p>Gosht Burger; dinamik kimliği, yüksek müşteri memnuniyeti ve istikrarlı büyüme potansiyeliyle yatırımcılara sürdürülebilir bir iş modeli sunar.</p>}
            </div>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <button onClick={onOpenFranchise}
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-red-900 px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-xl shadow-red-900/30 transition-all hover:bg-red-800 active:scale-95">
                Başvuru Yapın <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
              <a href={`https://wa.me/905078641672?text=${encodeURIComponent(fp.whatsappText)}`}
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 rounded-full border border-white/15 px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-stone-300 transition-all hover:border-white/40 hover:text-white">
                <MessageCircle size={16} /> WhatsApp ile Bilgi Al
              </a>
            </div>
          </motion.div>

          <motion.div {...fade} className="relative">
            <div className="overflow-hidden rounded-3xl border border-white/5 shadow-2xl shadow-black/60">
              <img src={fp.image || settings?.franchiseImage || '/images/one-cikan-burgerler.webp'} alt="Gosht Burger imza ürünleri" loading="lazy"
                width={1280} height={720} className="aspect-video w-full object-cover" />
            </div>
            <div style={{ gridTemplateColumns: `repeat(${Math.max(1, fp.stats.length)}, minmax(0, 1fr))` }} className="mt-4 grid divide-x divide-white/10 rounded-2xl border border-white/10 bg-stone-900/80 py-4 text-center">
              {fp.stats.map((st, i) => (
                <div key={i} className="px-2">
                  <p className="font-serif text-lg text-white md:text-2xl">{st.value}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-widest text-stone-500">{st.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Neden GOSHT */}
        <motion.div {...fade} className="mt-16 md:mt-28">
          <h3 className="mb-10 font-serif text-3xl tracking-tight text-white md:text-4xl">{settings?.franchiseWhyTitle || 'Neden Gosht Burger?'}</h3>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {fp.why.map(({ title, desc }, i) => { const Icon = WHY_ICONS[i % WHY_ICONS.length]; return (
              <div key={i} className="group rounded-2xl border border-white/5 bg-stone-900/60 p-7 transition-all hover:-translate-y-1 hover:border-red-900/40">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-red-900/30 bg-red-950/40">
                  <Icon size={22} className="text-red-500" />
                </div>
                <h4 className="mb-2 font-medium text-white">{title}</h4>
                <p className="text-sm font-light leading-relaxed text-stone-500">{desc}</p>
              </div>
            ); })}
          </div>
        </motion.div>

        {/* Destek paketi + aradığımız ortak */}
        {(fp.showSupport || fp.showPartner) && (
        <div className="mt-16 md:mt-24 grid grid-cols-1 gap-5 md:gap-8 lg:grid-cols-5">
          {fp.showSupport && <motion.div {...fade} className={`rounded-3xl border border-white/5 bg-stone-900/50 p-6 md:p-10 ${fp.showPartner ? 'lg:col-span-3' : 'lg:col-span-5'}`}>
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-500">Merkez desteği</span>
            <h3 className="mt-3 mb-6 md:mb-8 font-serif text-2xl md:text-3xl text-white">Size sunduklarımız</h3>
            <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
              {fp.support.map(({ title, desc }, i) => { const Icon = SUPPORT_ICONS[i % SUPPORT_ICONS.length]; return (
                <div key={i} className={`flex gap-4 ${!showAllSupport && i >= 3 ? 'hidden sm:flex' : ''}`}>
                  <Icon size={20} className="mt-0.5 shrink-0 text-amber-500" />
                  <div>
                    <h4 className="mb-1 text-sm font-semibold text-white">{title}</h4>
                    <p className="text-sm font-light leading-relaxed text-stone-500">{desc}</p>
                  </div>
                </div>
              ); })}
            </div>
            {fp.support.length > 3 && (
              <button onClick={() => setShowAllSupport(v => !v)} aria-expanded={showAllSupport}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-xs font-bold uppercase tracking-widest text-stone-300 sm:hidden">
                {showAllSupport ? 'Daha az göster' : `Tümünü gör (${fp.support.length})`}
                <Plus size={14} className={`transition-transform ${showAllSupport ? 'rotate-45' : ''}`} />
              </button>
            )}
          </motion.div>}
          {fp.showPartner && <motion.div {...fade} className={`rounded-3xl bg-gradient-to-br from-red-900 via-red-950 to-stone-950 p-6 md:p-10 ${fp.showSupport ? 'lg:col-span-2' : 'lg:col-span-5'}`}>
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-300">İş ortağı profili</span>
            <h3 className="mt-3 mb-6 md:mb-8 font-serif text-2xl md:text-3xl text-white">Kimlerle çalışıyoruz?</h3>
            <ul className="space-y-5">
              {fp.partner.map((text, i) => { const Icon = PARTNER_ICONS[i % PARTNER_ICONS.length]; return (
                <li key={i} className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10"><Icon size={16} className="text-white" /></span>
                  <span className="pt-1.5 text-sm leading-relaxed text-red-50/90">{text}</span>
                </li>
              ); })}
            </ul>
          </motion.div>}
        </div>
        )}

        {/* Süreç */}
        <motion.div {...fade} className="mt-16 md:mt-24">
          <h3 className="mb-8 md:mb-12 font-serif text-2xl tracking-tight text-white md:text-4xl">Başvuru süreci</h3>
          <ol className={`grid grid-cols-1 gap-8 md:gap-6 ${({ 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4', 5: 'md:grid-cols-5', 6: 'md:grid-cols-3' } as Record<number, string>)[fp.steps.length] || 'md:grid-cols-4'}`}>
            {fp.steps.map((s, i) => (
              <li key={i} className="relative">
                <div className="mb-5 flex items-center gap-4">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border font-serif text-lg ${i === 0 ? 'border-red-700 bg-red-900 text-white' : 'border-white/10 bg-stone-900 text-stone-300'}`}>{i + 1}</span>
                  {i < fp.steps.length - 1 && <span className="hidden h-px flex-1 bg-gradient-to-r from-stone-700 to-transparent md:block" />}
                </div>
                <h4 className="mb-2 font-medium text-white">{s.title}</h4>
                <p className="text-sm font-light leading-relaxed text-stone-500">{s.desc}</p>
              </li>
            ))}
          </ol>
        </motion.div>

        {/* SSS */}
        {fp.showFaq && <motion.div {...fade} className="mt-16 md:mt-24 grid grid-cols-1 gap-6 md:gap-10 lg:grid-cols-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-500">Merak edilenler</span>
            <h3 className="mt-3 font-serif text-3xl text-white md:text-4xl">Sıkça sorulan sorular</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-stone-500">Aklınızdaki diğer sorular için başvuru formunu doldurun ya da WhatsApp'tan yazın.</p>
          </div>
          <div className="divide-y divide-white/5 border-y border-white/5 lg:col-span-2">
            {fp.faq.map((f, i) => (
              <div key={i}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left">
                  <span className="text-sm font-medium text-white md:text-base">{f.q}</span>
                  <Plus size={18} className={`shrink-0 text-red-500 transition-transform duration-300 ${openFaq === i ? 'rotate-45' : ''}`} />
                </button>
                {openFaq === i && <p className="pb-5 pr-10 text-sm font-light leading-relaxed text-stone-400">{f.a}</p>}
              </div>
            ))}
          </div>
        </motion.div>}
      </div>
    </section>
  );
};
