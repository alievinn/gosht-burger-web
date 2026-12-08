import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { enableAnalytics } from '../services/firebase';
import { useSiteContent, parseLegal } from '../content/siteContent';

export type LegalDoc = 'kvkk' | 'cerez';

const CONSENT_KEY = 'gosht_consent';

const readConsent = (): string | null => {
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
};

const TITLES: Record<LegalDoc, string> = { kvkk: 'KVKK Aydınlatma Metni', cerez: 'Çerez Politikası' };

export const LegalModal: React.FC<{ doc: LegalDoc | null; onClose: () => void }> = ({ doc, onClose }) => {
  const { legal } = useSiteContent();
  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, onClose]);
  if (!doc) return null;
  const d = { title: TITLES[doc], body: parseLegal(doc === 'kvkk' ? legal.kvkkText : legal.cookieText) };
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={d.title}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-white/10 bg-stone-900 p-8 md:p-10 shadow-2xl">
        <button onClick={onClose} aria-label="Kapat" className="absolute right-5 top-5 rounded-full p-2 text-stone-400 hover:bg-white/5 hover:text-white"><X size={20} /></button>
        <h2 className="font-serif text-3xl text-white mb-6 pr-10">{d.title}</h2>
        <div className="space-y-5 text-sm leading-relaxed text-stone-400">
          {d.body.map((b, i) => (
            <div key={i}>
              {b.h && <h3 className="mb-1.5 font-semibold text-stone-200">{b.h}</h3>}
              <p>{b.p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CookieBanner: React.FC<{ onOpenDoc: (d: LegalDoc) => void }> = ({ onOpenDoc }) => {
  const [consent, setConsent] = useState<string | null>(() => readConsent());
  const { legal } = useSiteContent();

  useEffect(() => { if (consent === 'all') enableAnalytics(); }, [consent]);

  if (consent || !legal.cookieBanner) return null;
  const choose = (v: 'all' | 'essential') => {
    try { localStorage.setItem(CONSENT_KEY, v); } catch { /* yoksay */ }
    setConsent(v);
  };
  return (
    <div className="fixed inset-x-0 z-[110] px-3 md:p-6 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] lg:bottom-0">
      <div className="mx-auto flex max-w-4xl flex-row items-center gap-3 rounded-2xl border border-white/10 bg-stone-900/95 p-3 shadow-2xl backdrop-blur-md md:gap-6 md:p-5">
        <p className="flex-1 text-[11px] leading-snug text-stone-300 md:text-sm md:leading-relaxed">
          <span className="md:hidden">Onay verirseniz analitik çerez kullanırız. </span>
          <span className="hidden md:inline">Sitemizi geliştirmek için, onay verirseniz analitik çerezler kullanıyoruz. Ayrıntılar için </span>
          <button onClick={() => onOpenDoc('cerez')} className="text-white underline underline-offset-2 hover:text-red-400">Çerez Politikası</button>
          <span className="hidden md:inline"> ve <button onClick={() => onOpenDoc('kvkk')} className="text-white underline underline-offset-2 hover:text-red-400">KVKK Aydınlatma Metni</button></span>.
        </p>
        <div className="flex shrink-0 gap-1.5 md:gap-2">
          <button onClick={() => choose('essential')} className="rounded-lg border border-white/15 px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider text-stone-300 hover:border-white/40 hover:text-white md:rounded-xl md:px-4 md:py-2.5 md:text-xs md:tracking-widest">Reddet</button>
          <button onClick={() => choose('all')} className="rounded-lg bg-red-900 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-red-800 md:rounded-xl md:px-4 md:py-2.5 md:text-xs md:tracking-widest">Kabul</button>
        </div>
      </div>
    </div>
  );
};
