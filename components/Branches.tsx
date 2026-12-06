import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Clock, Navigation, MessageCircle } from 'lucide-react';
import { Branch } from '../types';

interface BranchesProps {
  branches: Branch[];
}

// "Her gün 10:00-03:00" gibi metinden açık/kapalı durumunu hesaplar (İstanbul saati)
const openState = (hours?: string): boolean | null => {
  const m = hours?.match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if (!m) return null;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const now = (Number(parts.find(p => p.type === 'hour')?.value) % 24) * 60 + Number(parts.find(p => p.type === 'minute')?.value);
  const open = Number(m[1]) * 60 + Number(m[2]);
  const close = Number(m[3]) * 60 + Number(m[4]);
  return close > open ? now >= open && now < close : now >= open || now < close;
};

const mapsUrl = (b: Branch) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Gosht Burger ' + (b.address || '') + ' Batman')}`;
const waNumber = (phone?: string) => { const d = (phone || '').replace(/\D/g, ''); return d.startsWith('0') ? '9' + d : d.startsWith('90') ? d : '90' + d; };

export const Branches: React.FC<BranchesProps> = ({ branches }) => {
  if (branches.length === 0) return null;

  return (
    <section id="branches" className="py-24 bg-stone-950 relative overflow-hidden scroll-mt-28">
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-red-900/5 rounded-full blur-[120px]"></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <span className="text-brand-red tracking-[0.5em] text-xs uppercase font-bold">Bizi Ziyaret Edin</span>
          <h2 className="text-5xl text-white font-serif mt-4 mb-6 premium-gradient-text">Şubelerimiz</h2>
          <p className="text-stone-400 font-light max-w-xl mx-auto">Gosht Burger lezzetini yakınınızdaki şubemizden deneyimleyin.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {branches.filter(b => b.isActive).map((branch, idx) => (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="bg-stone-900 border border-white/5 rounded-2xl p-8 hover:border-red-900/30 transition-all group"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <h3 className="text-white font-serif text-2xl group-hover:text-red-500 transition-colors">{branch.name}</h3>
                {openState(branch.hours) !== null && (
                  <span className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${openState(branch.hours) ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-stone-500'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${openState(branch.hours) ? 'bg-emerald-400 animate-pulse' : 'bg-stone-500'}`} />
                    {openState(branch.hours) ? 'Şu an açık' : 'Şu an kapalı'}
                  </span>
                )}
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin size={16} className="text-red-600 mt-1 shrink-0" />
                  <p className="text-stone-400 text-sm font-light leading-relaxed">{branch.address}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-red-600 shrink-0" />
                  <a href={`tel:${branch.phone}`} className="text-stone-400 text-sm font-light hover:text-white transition-colors">{branch.phone}</a>
                </div>
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-red-600 shrink-0" />
                  <p className="text-stone-400 text-sm font-light">{branch.hours}</p>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={mapsUrl(branch)} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-red-900 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white hover:bg-red-800 transition-colors">
                  <Navigation size={14} /> Yol Tarifi Al
                </a>
                {branch.phone && (
                  <a href={`https://wa.me/${waNumber(branch.phone)}`} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-stone-300 hover:border-white/30 hover:text-white transition-colors">
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};