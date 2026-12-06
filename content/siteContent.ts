// Admin panelinden düzenlenebilen site içerikleri (Firestore: settings/siteConfig)
import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

export type ThemeId = 'klasik' | 'altin' | 'ates' | 'bordo' | 'komur' | 'zumrut';

export const THEMES: { id: ThemeId; name: string; desc: string; swatch: [string, string] }[] = [
  { id: 'klasik', name: 'Klasik Kırmızı', desc: 'GOSHT kırmızısı ve sıcak koyu tonlar', swatch: ['#7f1d1d', '#1c1917'] },
  { id: 'altin', name: 'Altın Premium', desc: 'Altın vurgular, lüks steakhouse havası', swatch: ['#b45309', '#1c1917'] },
  { id: 'ates', name: 'Ateş', desc: 'Közden turuncu, enerjik görünüm', swatch: ['#c2410c', '#1c1917'] },
  { id: 'bordo', name: 'Bordo Lüks', desc: 'Derin bordo, şık ve ağırbaşlı', swatch: ['#9f1239', '#1c1917'] },
  { id: 'komur', name: 'Kömür', desc: 'Soğuk antrasit zemin, kırmızı vurgular', swatch: ['#7f1d1d', '#18181b'] },
  { id: 'zumrut', name: 'Zümrüt', desc: 'Yeşil vurgular, doğal ve taze', swatch: ['#065f46', '#1c1917'] },
];

export interface TitleText { title: string; desc: string }
export interface PromoCard { eyebrow: string; title: string; text: string; image: string }

export type ColorMode = 'dark' | 'light' | 'auto';

export interface SiteContent {
  theme: ThemeId;
  mode: ColorMode;
  modeToggle: boolean;
  featured: {
    enabled: boolean;
    bannerImage: string;
    bannerAlt: string;
    showCards: boolean;
    cards: PromoCard[];
  };
  franchisePage: {
    headline: string;
    image: string;
    whatsappText: string;
    stats: { value: string; label: string }[];
    why: TitleText[];
    showSupport: boolean;
    support: TitleText[];
    showPartner: boolean;
    partner: string[];
    steps: TitleText[];
    showFaq: boolean;
    faq: { q: string; a: string }[];
  };
  legal: {
    cookieBanner: boolean;
    kvkkText: string;
    cookieText: string;
  };
}

export const DEFAULT_CONTENT: SiteContent = {
  theme: 'klasik',
  mode: 'dark',
  modeToggle: true,
  featured: {
    enabled: true,
    bannerImage: '/images/one-cikan-burgerler.webp',
    bannerAlt: 'İmza lezzetler: Smash Burger, GOSHT Special ve Kavurmix Burger',
    showCards: true,
    cards: [
      { eyebrow: 'Tek kişilik', title: 'Çıtır Kova', text: 'Dışı ekstra çıtır, içi sulu tavuk parçaları; çıtır patates ve GOSHT soslarıyla.', image: '/images/citir-kova-promo.webp' },
      { eyebrow: 'Menü', title: 'Çıtır Tavuk Burger', text: 'Cajun baharatlı tenders, ranch ve cheddar sos, iceberg; yanında cajun patates.', image: '/images/citir-tavuk-promo.webp' },
    ],
  },
  franchisePage: {
    headline: "GOSHT'u şehrinize taşıyın.",
    image: '/images/one-cikan-burgerler.webp',
    whatsappText: 'Merhaba, Gosht Burger franchise hakkında bilgi almak istiyorum.',
    stats: [
      { value: '%100', label: 'Dana döş' },
      { value: '10:00–03:00', label: 'Her gün açık' },
      { value: 'Batman', label: "'da doğdu" },
    ],
    why: [
      { title: 'Tanınabilir marka', desc: 'Güçlü ve karakter sahibi bir marka kimliği, imza ürünler ve tutarlı lezzet.' },
      { title: 'Standart süreçler', desc: 'Üretimden servise kadar optimize edilmiş, ölçülebilir bir işleyiş.' },
      { title: 'Tam destek', desc: 'Eğitim, tedarik zinciri ve pazarlamada yanınızda olan bir merkez ekip.' },
      { title: 'Sadık müşteri', desc: 'Genç ve sürekli büyüyen, markayı sahiplenen bir müşteri kitlesi.' },
    ],
    showSupport: true,
    support: [
      { title: 'Eğitim', desc: 'Mutfak, servis ve işletme yönetimi için personel eğitimi.' },
      { title: 'Tedarik zinciri', desc: 'Et, ekmek ve imza soslarda standart kaliteyi koruyan tedarik.' },
      { title: 'Reçete ve standartlar', desc: 'Her şubede aynı lezzet için reçeteler ve operasyon el kitabı.' },
      { title: 'Pazarlama', desc: 'Sosyal medya, kampanya ve lansman iletişiminde destek.' },
      { title: 'Marka kimliği', desc: 'Logo, ambalaj ve görsel kimlik kullanım hakları ve rehberi.' },
      { title: 'Açılış desteği', desc: 'Açılış öncesi hazırlık ve büyük açılış organizasyonu.' },
    ],
    showPartner: true,
    partner: [
      'Restoran işletmeciliğine ve misafir memnuniyetine tutkulu',
      'Marka standartlarına ve reçetelere bağlı kalmaya istekli',
      'Yaya ve araç trafiği yüksek bir lokasyon imkânı olan',
      'Uzun vadeli, güvene dayalı bir iş birliği arayan',
    ],
    steps: [
      { title: 'Başvuru formu', desc: 'Web sitemizdeki formu doldurarak ön başvurunuzu iletin.' },
      { title: 'Ön değerlendirme', desc: 'Franchise ekibimiz sizinle görüşür, marka kriterlerine uygunluğu değerlendirir.' },
      { title: 'Lokasyon ve sözleşme', desc: 'Yer analizi yapılır, resmi süreçler ve sözleşme tamamlanır.' },
      { title: 'Eğitim ve açılış', desc: 'Personel eğitimi verilir, şubeniz büyük açılışla hizmete başlar.' },
    ],
    showFaq: true,
    faq: [
      { q: 'Yatırım bedeli ne kadar?', a: 'Yatırım tutarı lokasyona, metrekareye ve şubenin yapısına göre değişir. Ön görüşmede size özel detaylı bilgi paylaşıyoruz.' },
      { q: 'Daha önce restoran işletmiş olmam gerekiyor mu?', a: 'Sektör deneyimi avantajdır ancak tek kriter değildir. Açılış öncesinde siz ve ekibiniz için eğitim sağlıyoruz.' },
      { q: 'Hangi şehirlerden başvuru kabul ediyorsunuz?', a: 'Tüm şehirlerden gelen başvuruları değerlendiriyoruz. Uygunluk, lokasyon analizi sonucunda netleşir.' },
      { q: 'Başvurudan sonra süreç nasıl ilerliyor?', a: 'Formunuz bize ulaştıktan sonra franchise ekibimiz sizinle iletişime geçer ve ön değerlendirme görüşmesini planlar.' },
    ],
  },
  legal: {
    cookieBanner: true,
    kvkkText: `6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, veri sorumlusu sıfatıyla Gosht Burger ("GOSHT") olarak kişisel verilerinizi aşağıda açıklanan kapsamda işlemekteyiz.

## İşlenen kişisel veriler
Sipariş, sadakat programı, iletişim ve franchise başvuru formları aracılığıyla paylaştığınız ad-soyad, telefon numarası, e-posta adresi, teslimat adresi ve sipariş bilgileri; site kullanımına ilişkin anonim istatistik verileri (şehir, ülke, cihaz türü, ziyaret saati). IP adresiniz ziyaret istatistiklerinde saklanmaz.

## İşleme amaçları
Siparişlerinizin alınması, hazırlanması ve teslimi; sadakat puanlarınızın takibi; talep, öneri ve şikâyetlerinizin yanıtlanması; franchise başvurularının değerlendirilmesi; hizmet kalitesinin ve web sitesinin geliştirilmesi; yasal yükümlülüklerin yerine getirilmesi.

## Hukuki sebepler
Kişisel verileriniz KVKK m.5/2 kapsamında bir sözleşmenin kurulması veya ifası, hukuki yükümlülüğün yerine getirilmesi ve meşru menfaat hukuki sebeplerine; analitik çerezler bakımından ise açık rızanıza dayanılarak işlenir.

## Aktarım
Verileriniz, hizmetin sunulması için gerekli olduğu ölçüde barındırma ve altyapı hizmeti aldığımız tedarikçilerle (ör. Google Firebase, Vercel) ve yasal zorunluluk hâlinde yetkili kamu kurumlarıyla paylaşılabilir. Bu tedarikçilerin sunucuları yurt dışında bulunabilir.

## Haklarınız
KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, işlemeye itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı goshtburger1@gmail.com adresine veya Gap Mah. 2511 Sk. Cafeler Cd., Merkez / Batman adresine iletebilirsiniz.`,
    cookieText: `Web sitemizde, sitenin çalışması için zorunlu olan tarayıcı depolama alanlarını (sepetiniz, oturum bilgisi gibi) ve yalnızca onay vermeniz hâlinde Google Analytics (Firebase) analitik çerezlerini kullanırız.

## Zorunlu
Sepet içeriği, sadakat oturumu ve tercihlerinizin hatırlanması için kullanılır. Bu alanlar olmadan site düzgün çalışmaz.

## Analitik (isteğe bağlı)
Ziyaretçi sayısını ve site kullanımını anlamamıza yardımcı olur. "Yalnızca zorunlu" seçeneğini seçerseniz analitik çerezler yüklenmez. Anonim ziyaret sayımı (şehir, ülke, saat) çerez kullanmadan yapılır.

## Tercihinizi değiştirme
Tarayıcınızın ayarlarından site verilerini silerek tercihinizi sıfırlayabilir ve bu bildirimi yeniden görebilirsiniz.`,
  },
};

// Kayıtlı değerleri varsayılanlarla birleştirir (eksik alanlar varsayılandan gelir)
export const mergeContent = (data: any): SiteContent => {
  const d = data || {};
  const nonEmpty = <T,>(arr: any, def: T[]): T[] => (Array.isArray(arr) && arr.length ? arr : def);
  const f = d.featured || {};
  const fp = d.franchisePage || {};
  const lg = d.legal || {};
  const D = DEFAULT_CONTENT;
  return {
    theme: THEMES.some(t => t.id === d.theme) ? d.theme : D.theme,
    mode: ['dark', 'light', 'auto'].includes(d.mode) ? d.mode : D.mode,
    modeToggle: typeof d.modeToggle === 'boolean' ? d.modeToggle : D.modeToggle,
    featured: {
      ...D.featured, ...f,
      cards: nonEmpty<PromoCard>(f.cards, D.featured.cards),
    },
    franchisePage: {
      ...D.franchisePage, ...fp,
      stats: nonEmpty(fp.stats, D.franchisePage.stats),
      why: nonEmpty(fp.why, D.franchisePage.why),
      support: nonEmpty(fp.support, D.franchisePage.support),
      partner: nonEmpty(fp.partner, D.franchisePage.partner),
      steps: nonEmpty(fp.steps, D.franchisePage.steps),
      faq: nonEmpty(fp.faq, D.franchisePage.faq),
    },
    legal: {
      ...D.legal, ...lg,
      kvkkText: lg.kvkkText?.trim() ? lg.kvkkText : D.legal.kvkkText,
      cookieText: lg.cookieText?.trim() ? lg.cookieText : D.legal.cookieText,
    },
  };
};

// Tek bir Firestore aboneliği, tüm bileşenler paylaşır
let current: SiteContent = DEFAULT_CONTENT;
const listeners = new Set<(c: SiteContent) => void>();
let started = false;
const start = () => {
  if (started) return;
  started = true;
  onSnapshot(doc(db, 'settings', 'siteConfig'), snap => {
    current = mergeContent(snap.exists() ? snap.data() : {});
    listeners.forEach(l => l(current));
  }, err => console.error('siteContent error', err));
};

export const useSiteContent = (): SiteContent => {
  const [c, setC] = useState<SiteContent>(current);
  useEffect(() => {
    start();
    listeners.add(setC);
    setC(current);
    return () => { listeners.delete(setC); };
  }, []);
  return c;
};

// "## Başlık" satırlarını başlık, boş satırla ayrılmış blokları paragraf yapar
export const parseLegal = (text: string): { h?: string; p: string }[] => {
  const out: { h?: string; p: string }[] = [];
  text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).forEach(block => {
    const lines = block.split('\n');
    if (lines[0].startsWith('## ')) out.push({ h: lines[0].slice(3).trim(), p: lines.slice(1).join(' ').trim() });
    else out.push({ p: lines.join(' ') });
  });
  return out;
};

// ---- Açık / koyu mod ----
const MODE_KEY = 'gosht_mode';
const modeListeners = new Set<() => void>();
export const getVisitorMode = (): 'dark' | 'light' | null => {
  try { const v = localStorage.getItem(MODE_KEY); return v === 'dark' || v === 'light' ? v : null; } catch { return null; }
};
export const setVisitorMode = (m: 'dark' | 'light') => {
  try { localStorage.setItem(MODE_KEY, m); } catch { /* yoksay */ }
  modeListeners.forEach(l => l());
};
const systemPrefersLight = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches;

// Sitede geçerli olan modu döndürür: ziyaretçi seçimi (izin varsa) > admin varsayılanı
export const useColorMode = (): { mode: 'dark' | 'light'; toggle: () => void; canToggle: boolean } => {
  const content = useSiteContent();
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force(x => x + 1);
    modeListeners.add(l);
    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    mq?.addEventListener?.('change', l);
    return () => { modeListeners.delete(l); mq?.removeEventListener?.('change', l); };
  }, []);
  const visitor = content.modeToggle ? getVisitorMode() : null;
  const base = content.mode === 'auto' ? (systemPrefersLight() ? 'light' : 'dark') : content.mode;
  const mode = visitor || base;
  return { mode, canToggle: content.modeToggle, toggle: () => setVisitorMode(mode === 'dark' ? 'light' : 'dark') };
};
