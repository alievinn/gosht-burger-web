import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { enableAnalytics } from '../services/firebase';

export type LegalDoc = 'kvkk' | 'cerez';

const CONSENT_KEY = 'gosht_consent';

const readConsent = (): string | null => {
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
};

// KVKK Aydınlatma Metni ve Çerez Politikası (taslak: hukuki kontrolden geçirilmesi önerilir)
const DOCS: Record<LegalDoc, { title: string; body: { h?: string; p: string }[] }> = {
  kvkk: {
    title: 'KVKK Aydınlatma Metni',
    body: [
      { p: '6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, veri sorumlusu sıfatıyla Gosht Burger ("GOSHT") olarak kişisel verilerinizi aşağıda açıklanan kapsamda işlemekteyiz.' },
      { h: 'İşlenen kişisel veriler', p: 'Sipariş, sadakat programı, iletişim ve franchise başvuru formları aracılığıyla paylaştığınız ad-soyad, telefon numarası, e-posta adresi, teslimat adresi ve sipariş bilgileri; site kullanımına ilişkin anonim istatistik verileri (şehir, ülke, cihaz türü, ziyaret saati). IP adresiniz ziyaret istatistiklerinde saklanmaz.' },
      { h: 'İşleme amaçları', p: 'Siparişlerinizin alınması, hazırlanması ve teslimi; sadakat puanlarınızın takibi; talep, öneri ve şikâyetlerinizin yanıtlanması; franchise başvurularının değerlendirilmesi; hizmet kalitesinin ve web sitesinin geliştirilmesi; yasal yükümlülüklerin yerine getirilmesi.' },
      { h: 'Hukuki sebepler', p: 'Kişisel verileriniz KVKK m.5/2 kapsamında bir sözleşmenin kurulması veya ifası, hukuki yükümlülüğün yerine getirilmesi ve meşru menfaat hukuki sebeplerine; analitik çerezler bakımından ise açık rızanıza dayanılarak işlenir.' },
      { h: 'Aktarım', p: 'Verileriniz, hizmetin sunulması için gerekli olduğu ölçüde barındırma ve altyapı hizmeti aldığımız tedarikçilerle (ör. Google Firebase, Vercel) ve yasal zorunluluk hâlinde yetkili kamu kurumlarıyla paylaşılabilir. Bu tedarikçilerin sunucuları yurt dışında bulunabilir.' },
      { h: 'Haklarınız', p: 'KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, işlemeye itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı goshtburger1@gmail.com adresine veya Gap Mah. 2511 Sk. Cafeler Cd., Merkez / Batman adresine iletebilirsiniz.' },
    ],
  },
  cerez: {
    title: 'Çerez Politikası',
    body: [
      { p: 'Web sitemizde, sitenin çalışması için zorunlu olan tarayıcı depolama alanlarını (sepetiniz, oturum bilgisi gibi) ve yalnızca onay vermeniz hâlinde Google Analytics (Firebase) analitik çerezlerini kullanırız.' },
      { h: 'Zorunlu', p: 'Sepet içeriği, sadakat oturumu ve tercihlerinizin hatırlanması için kullanılır. Bu alanlar olmadan site düzgün çalışmaz.' },
      { h: 'Analitik (isteğe bağlı)', p: 'Ziyaretçi sayısını ve site kullanımını anlamamıza yardımcı olur. "Yalnızca zorunlu" seçeneğini seçerseniz analitik çerezler yüklenmez. Anonim ziyaret sayımı (şehir, ülke, saat) çerez kullanmadan yapılır.' },
      { h: 'Tercihinizi değiştirme', p: 'Tarayıcınızın ayarlarından site verilerini silerek tercihinizi sıfırlayabilir ve bu bildirimi yeniden görebilirsiniz.' },
    ],
  },
};

export const LegalModal: React.FC<{ doc: LegalDoc | null; onClose: () => void }> = ({ doc, onClose }) => {
  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, onClose]);
  if (!doc) return null;
  const d = DOCS[doc];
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

  useEffect(() => { if (consent === 'all') enableAnalytics(); }, [consent]);

  if (consent) return null;
  const choose = (v: 'all' | 'essential') => {
    try { localStorage.setItem(CONSENT_KEY, v); } catch { /* yoksay */ }
    setConsent(v);
  };
  return (
    <div className="fixed inset-x-0 bottom-0 z-[110] p-4 md:p-6">
      <div className="mx-auto flex max-w-4xl flex-col gap-4 rounded-2xl border border-white/10 bg-stone-900/95 p-5 shadow-2xl backdrop-blur-md md:flex-row md:items-center md:gap-6">
        <p className="flex-1 text-sm leading-relaxed text-stone-300">
          Sitemizi geliştirmek için, onay verirseniz analitik çerezler kullanıyoruz. Ayrıntılar için{' '}
          <button onClick={() => onOpenDoc('cerez')} className="text-white underline underline-offset-2 hover:text-red-400">Çerez Politikası</button> ve{' '}
          <button onClick={() => onOpenDoc('kvkk')} className="text-white underline underline-offset-2 hover:text-red-400">KVKK Aydınlatma Metni</button>.
        </p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => choose('essential')} className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-stone-300 hover:border-white/40 hover:text-white">Yalnızca zorunlu</button>
          <button onClick={() => choose('all')} className="rounded-xl bg-red-900 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-red-800">Kabul et</button>
        </div>
      </div>
    </div>
  );
};
