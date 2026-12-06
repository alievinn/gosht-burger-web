import React, { useState, useEffect } from 'react';
import {
  TrendingUp, ShieldCheck, Users, BookOpen, ArrowRight, Truck, Megaphone,
  ChefHat, PartyPopper, Palette, GraduationCap, MapPin, Handshake, Heart, Target, Plus, MessageCircle,
} from 'lucide-react';
import { SiteSettings } from '../types';
import { motion } from 'motion/react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

interface FranchiseProps {
  onOpenFranchise: () => void;
}

const WHY = [
  { icon: ShieldCheck, title: 'Tanınabilir marka', desc: 'Güçlü ve karakter sahibi bir marka kimliği, imza ürünler ve tutarlı lezzet.' },
  { icon: TrendingUp, title: 'Standart süreçler', desc: 'Üretimden servise kadar optimize edilmiş, ölçülebilir bir işleyiş.' },
  { icon: BookOpen, title: 'Tam destek', desc: 'Eğitim, tedarik zinciri ve pazarlamada yanınızda olan bir merkez ekip.' },
  { icon: Users, title: 'Sadık müşteri', desc: 'Genç ve sürekli büyüyen, markayı sahiplenen bir müşteri kitlesi.' },
];

const SUPPORT = [
  { icon: GraduationCap, title: 'Eğitim', desc: 'Mutfak, servis ve işletme yönetimi için personel eğitimi.' },
  { icon: Truck, title: 'Tedarik zinciri', desc: 'Et, ekmek ve imza soslarda standart kaliteyi koruyan tedarik.' },
  { icon: ChefHat, title: 'Reçete ve standartlar', desc: 'Her şubede aynı lezzet için reçeteler ve operasyon el kitabı.' },
  { icon: Megaphone, title: 'Pazarlama', desc: 'Sosyal medya, kampanya ve lansman iletişiminde destek.' },
  { icon: Palette, title: 'Marka kimliği', desc: 'Logo, ambalaj ve görsel kimlik kullanım hakları ve rehberi.' },
  { icon: PartyPopper, title: 'Açılış desteği', desc: 'Açılış öncesi hazırlık ve büyük açılış organizasyonu.' },
];

const PARTNER = [
  { icon: Heart, text: 'Restoran işletmeciliğine ve misafir memnuniyetine tutkulu' },
  { icon: Target, text: 'Marka standartlarına ve reçetelere bağlı kalmaya istekli' },
  { icon: MapPin, text: 'Yaya ve araç trafiği yüksek bir lokasyon imkânı olan' },
  { icon: Handshake, text: 'Uzun vadeli, güvene dayalı bir iş birliği arayan' },
];

const STEPS = [
  { title: 'Başvuru formu', desc: 'Web sitemizdeki formu doldurarak ön başvurunuzu iletin.' },
  { title: 'Ön değerlendirme', desc: 'Franchise ekibimiz sizinle görüşür, marka kriterlerine uygunluğu değerlendirir.' },
  { title: 'Lokasyon ve sözleşme', desc: 'Yer analizi yapılır, resmi süreçler ve sözleşme tamamlanır.' },
  { title: 'Eğitim ve açılış', desc: 'Personel eğitimi verilir, şubeniz büyük açılışla hizmete başlar.' },
];

const FAQ = [
  { q: 'Yatırım bedeli ne kadar?', a: 'Yatırım tutarı lokasyona, metrekareye ve şubenin yapısına göre değişir. Ön görüşmede size özel detaylı bilgi paylaşıyoruz.' },
  { q: 'Daha önce restoran işletmiş olmam gerekiyor mu?', a: 'Sektör deneyimi avantajdır ancak tek kriter değildir. Açılış öncesinde siz ve ekibiniz için eğitim sağlıyoruz.' },
  { q: 'Hangi şehirlerden başvuru kabul ediyorsunuz?', a: 'Tüm şehirlerden gelen başvuruları değerlendiriyoruz. Uygunluk, lokasyon analizi sonucunda netleşir.' },
  { q: 'Başvurudan sonra süreç nasıl ilerliyor?', a: 'Formunuz bize ulaştıktan sonra franchise ekibimiz sizinle iletişime geçer ve ön değerlendirme görüşmesini planlar.' },
];

export const Franchise: React.FC<FranchiseProps> = ({ onOpenFranchise }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'siteConfig');
    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => { if (snapshot.exists()) setSettings(snapshot.data() as SiteSettings); },
      (e) => console.error('Error fetching franchise settings:', e)
    );
    return () => unsubscribe();
  }, []);

  const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6 } };

  return (
    <section id="franchise" className="relative overflow-hidden bg-stone-950 py-24 md:py-32 scroll-mt-28">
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
              {settings?.franchiseTitle && settings.franchiseTitle !== 'Franchise' ? settings.franchiseTitle : <>GOSHT'u <span className="italic text-red-500">şehrinize</span> taşıyın.</>}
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
              <a href="https://wa.me/905078641672?text=Merhaba%2C%20Gosht%20Burger%20franchise%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum."
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 rounded-full border border-white/15 px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-stone-300 transition-all hover:border-white/40 hover:text-white">
                <MessageCircle size={16} /> WhatsApp ile Bilgi Al
              </a>
            </div>
          </motion.div>

          <motion.div {...fade} className="relative">
            <div className="overflow-hidden rounded-3xl border border-white/5 shadow-2xl shadow-black/60">
              <img src={settings?.franchiseImage || '/images/one-cikan-burgerler.webp'} alt="Gosht Burger imza ürünleri" loading="lazy"
                width={1280} height={720} className="aspect-video w-full object-cover" />
            </div>
            <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-stone-900/80 py-4 text-center">
              {[['%100', 'Dana döş'], ['10:00–03:00', 'Her gün açık'], ['Batman', "'da doğdu"]].map(([n, l]) => (
                <div key={l} className="px-2">
                  <p className="font-serif text-lg text-white md:text-2xl">{n}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-widest text-stone-500">{l}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Neden GOSHT */}
        <motion.div {...fade} className="mt-28">
          <h3 className="mb-10 font-serif text-3xl tracking-tight text-white md:text-4xl">{settings?.franchiseWhyTitle || 'Neden Gosht Burger?'}</h3>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="group rounded-2xl border border-white/5 bg-stone-900/60 p-7 transition-all hover:-translate-y-1 hover:border-red-900/40">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-red-900/30 bg-red-950/40">
                  <Icon size={22} className="text-red-500" />
                </div>
                <h4 className="mb-2 font-medium text-white">{title}</h4>
                <p className="text-sm font-light leading-relaxed text-stone-500">{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Destek paketi + aradığımız ortak */}
        <div className="mt-24 grid grid-cols-1 gap-8 lg:grid-cols-5">
          <motion.div {...fade} className="rounded-3xl border border-white/5 bg-stone-900/50 p-8 md:p-10 lg:col-span-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-500">Merkez desteği</span>
            <h3 className="mt-3 mb-8 font-serif text-3xl text-white">Size sunduklarımız</h3>
            <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
              {SUPPORT.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex gap-4">
                  <Icon size={20} className="mt-0.5 shrink-0 text-amber-500" />
                  <div>
                    <h4 className="mb-1 text-sm font-semibold text-white">{title}</h4>
                    <p className="text-sm font-light leading-relaxed text-stone-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div {...fade} className="rounded-3xl bg-gradient-to-br from-red-900 via-red-950 to-stone-950 p-8 md:p-10 lg:col-span-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-300">İş ortağı profili</span>
            <h3 className="mt-3 mb-8 font-serif text-3xl text-white">Kimlerle çalışıyoruz?</h3>
            <ul className="space-y-5">
              {PARTNER.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10"><Icon size={16} className="text-white" /></span>
                  <span className="pt-1.5 text-sm leading-relaxed text-red-50/90">{text}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Süreç */}
        <motion.div {...fade} className="mt-24">
          <h3 className="mb-12 font-serif text-3xl tracking-tight text-white md:text-4xl">Başvuru süreci</h3>
          <ol className="grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="mb-5 flex items-center gap-4">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border font-serif text-lg ${i === 0 ? 'border-red-700 bg-red-900 text-white' : 'border-white/10 bg-stone-900 text-stone-300'}`}>{i + 1}</span>
                  {i < STEPS.length - 1 && <span className="hidden h-px flex-1 bg-gradient-to-r from-stone-700 to-transparent md:block" />}
                </div>
                <h4 className="mb-2 font-medium text-white">{s.title}</h4>
                <p className="text-sm font-light leading-relaxed text-stone-500">{s.desc}</p>
              </li>
            ))}
          </ol>
        </motion.div>

        {/* SSS */}
        <motion.div {...fade} className="mt-24 grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-500">Merak edilenler</span>
            <h3 className="mt-3 font-serif text-3xl text-white md:text-4xl">Sıkça sorulan sorular</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-stone-500">Aklınızdaki diğer sorular için başvuru formunu doldurun ya da WhatsApp'tan yazın.</p>
          </div>
          <div className="divide-y divide-white/5 border-y border-white/5 lg:col-span-2">
            {FAQ.map((f, i) => (
              <div key={f.q}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left">
                  <span className="font-medium text-white">{f.q}</span>
                  <Plus size={18} className={`shrink-0 text-red-500 transition-transform duration-300 ${openFaq === i ? 'rotate-45' : ''}`} />
                </button>
                {openFaq === i && <p className="pb-5 pr-10 text-sm font-light leading-relaxed text-stone-400">{f.a}</p>}
              </div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div {...fade} className="mt-24 flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-stone-900/70 p-8 md:flex-row md:items-center md:p-12">
          <div>
            <h3 className="font-serif text-3xl text-white md:text-4xl">Kendi şehrinizde bir GOSHT açın.</h3>
            <p className="mt-2 text-sm text-stone-500">Ön başvuru birkaç dakika sürer, ekibimiz sizinle iletişime geçer.</p>
          </div>
          <button onClick={onOpenFranchise}
            className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-stone-950 transition-all hover:bg-red-900 hover:text-white">
            Başvuru Yapın <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};
