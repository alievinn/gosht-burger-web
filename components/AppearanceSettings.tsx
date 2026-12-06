import React, { useEffect, useRef, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Check, Plus, Trash2, Save, Upload, RotateCcw, Palette, Sun, Moon, Monitor, Image as ImageIcon, Building2, ShieldCheck, ArrowUp, ArrowDown } from 'lucide-react';
import { DEFAULT_CONTENT, SiteContent, THEMES, ThemeId, ColorMode, useSiteContent } from '../content/siteContent';

// ---------- küçük yardımcı bileşenler ----------
const inputCls = 'w-full bg-stone-950 border border-white/5 text-white p-3.5 rounded-xl focus:border-red-900/60 outline-none transition-all text-sm font-light';
const labelCls = 'text-[10px] text-stone-500 uppercase tracking-[0.2em] font-bold block mb-2 ml-1';

const Card: React.FC<{ icon: React.ElementType; title: string; desc?: string; children: React.ReactNode; onSave?: () => void; saving?: boolean; saved?: boolean; onReset?: () => void }> =
  ({ icon: Icon, title, desc, children, onSave, saving, saved, onReset }) => (
  <div className="bg-stone-900 p-6 md:p-10 border border-white/5 rounded-3xl shadow-2xl">
    <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-red-900/20 rounded-xl flex items-center justify-center border border-red-900/30"><Icon size={20} className="text-red-500" /></div>
        <div>
          <h4 className="text-white serif text-2xl tracking-tight">{title}</h4>
          {desc && <p className="text-stone-500 text-xs mt-1">{desc}</p>}
        </div>
      </div>
      <div className="flex gap-2">
        {onReset && <button onClick={onReset} className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-stone-400 hover:text-white text-[10px] uppercase tracking-widest font-bold"><RotateCcw size={14} /> Varsayılan</button>}
        {onSave && <button onClick={onSave} disabled={saving} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all ${saved ? 'bg-emerald-700 text-white' : 'bg-red-900 text-white hover:bg-red-800'} disabled:opacity-50`}>
          {saved ? <Check size={14} /> : <Save size={14} />} {saving ? 'Kaydediliyor…' : saved ? 'Kaydedildi' : 'Kaydet'}
        </button>}
      </div>
    </div>
    <div className="space-y-6">{children}</div>
  </div>
);

const Toggle: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void }> = ({ label, checked, onChange }) => (
  <label className="flex items-center justify-between gap-4 bg-stone-950 border border-white/5 rounded-xl px-4 py-3 cursor-pointer">
    <span className="text-sm text-stone-300">{label}</span>
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-emerald-600' : 'bg-stone-700'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  </label>
);

const Text: React.FC<{ label: string; value: string; onChange: (v: string) => void; area?: boolean; rows?: number; placeholder?: string }> = ({ label, value, onChange, area, rows = 3, placeholder }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {area
      ? <textarea rows={rows} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} className={inputCls + ' resize-y'} />
      : <input value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} className={inputCls} />}
  </div>
);

// Görseli tarayıcıda küçültüp WebP olarak döndürür (Firestore'a hafif kayıt için)
const compressImage = (file: File, maxW = 1400): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = reject;
  reader.onload = () => {
    const img = new Image();
    img.onerror = reject;
    img.onload = () => {
      const scale = Math.min(1, maxW / img.naturalWidth);
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/webp', 0.8));
    };
    img.src = reader.result as string;
  };
  reader.readAsDataURL(file);
});

const ImageField: React.FC<{ label: string; value: string; onChange: (v: string) => void; maxW?: number }> = ({ label, value, onChange, maxW }) => {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="w-full sm:w-40 aspect-video bg-stone-950 border border-white/5 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={24} className="text-stone-700" />}
        </div>
        <div className="flex-1 w-full space-y-2">
          <input value={value.startsWith('data:') ? '(yüklenen görsel)' : value} readOnly={value.startsWith('data:')}
            onChange={e => onChange(e.target.value)} placeholder="/images/... veya https://..." className={inputCls} />
          <div className="flex gap-2">
            <button type="button" onClick={() => ref.current?.click()} disabled={busy}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-800 text-stone-200 hover:bg-stone-700 text-[10px] uppercase tracking-widest font-bold">
              <Upload size={13} /> {busy ? 'Hazırlanıyor…' : 'Görsel Yükle'}
            </button>
            {value.startsWith('data:') && <button type="button" onClick={() => onChange('')} className="px-4 py-2.5 rounded-xl border border-white/10 text-stone-400 hover:text-white text-[10px] uppercase tracking-widest font-bold">Kaldır</button>}
          </div>
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async e => {
            const f = e.target.files?.[0]; if (!f) return;
            setBusy(true);
            try { onChange(await compressImage(f, maxW)); } finally { setBusy(false); e.target.value = ''; }
          }} />
        </div>
      </div>
    </div>
  );
};

// Sıralanabilir liste düzenleyici
function ListEditor<T>({ label, items, onChange, empty, render, max = 12 }: {
  label: string; items: T[]; onChange: (v: T[]) => void; empty: T; render: (item: T, set: (v: T) => void) => React.ReactNode; max?: number;
}) {
  const move = (i: number, d: number) => { const a = [...items]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="space-y-3">
        {items.map((it, i) => (
          <div key={i} className="flex gap-3 items-start bg-stone-950/60 border border-white/5 rounded-2xl p-4">
            <span className="text-stone-600 text-xs font-bold pt-3 w-5 text-center">{i + 1}</span>
            <div className="flex-1 min-w-0 space-y-3">{render(it, v => { const a = [...items]; a[i] = v; onChange(a); })}</div>
            <div className="flex flex-col gap-1">
              <button type="button" onClick={() => move(i, -1)} className="p-2 text-stone-500 hover:text-white" aria-label="Yukarı taşı"><ArrowUp size={14} /></button>
              <button type="button" onClick={() => move(i, 1)} className="p-2 text-stone-500 hover:text-white" aria-label="Aşağı taşı"><ArrowDown size={14} /></button>
              <button type="button" onClick={() => onChange(items.filter((_, k) => k !== i))} className="p-2 text-stone-500 hover:text-red-400" aria-label="Sil"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {items.length < max && (
          <button type="button" onClick={() => onChange([...items, empty])}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-white/15 text-stone-400 hover:text-white hover:border-white/30 text-[10px] uppercase tracking-widest font-bold">
            <Plus size={13} /> Ekle
          </button>
        )}
      </div>
    </div>
  );
}

const TitleDesc: React.FC<{ v: { title: string; desc: string }; set: (v: { title: string; desc: string }) => void }> = ({ v, set }) => (
  <>
    <input value={v.title} onChange={e => set({ ...v, title: e.target.value })} placeholder="Başlık" className={inputCls} />
    <textarea rows={2} value={v.desc} onChange={e => set({ ...v, desc: e.target.value })} placeholder="Açıklama" className={inputCls + ' resize-y'} />
  </>
);

// ---------- ana bileşen ----------
type SectionKey = 'theme' | 'featured' | 'franchisePage' | 'legal';

export const AppearanceSettings: React.FC = () => {
  const live = useSiteContent();
  const [draft, setDraft] = useState<SiteContent>(live);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState<SectionKey | null>(null);
  const [saved, setSaved] = useState<SectionKey | null>(null);
  const [error, setError] = useState('');

  // Firestore'dan ilk veri geldiğinde taslağı doldur (sonraki canlı güncellemeler düzenlemeyi ezmesin)
  useEffect(() => {
    if (!loaded && live !== DEFAULT_CONTENT) { setDraft(live); setLoaded(true); }
  }, [live, loaded]);

  const save = async (key: SectionKey) => {
    setSaving(key); setError('');
    try {
      const payload: Record<string, unknown> = key === 'theme'
        ? { theme: draft.theme, mode: draft.mode, modeToggle: draft.modeToggle }
        : { [key]: draft[key] };
      const size = new Blob([JSON.stringify(payload)]).size;
      if (size > 700_000) throw new Error('Görseller çok büyük. Daha küçük bir görsel yükleyin.');
      await setDoc(doc(db, 'settings', 'siteConfig'), payload, { merge: true });
      setSaved(key); setTimeout(() => setSaved(null), 2500);
    } catch (e: any) {
      setError(e?.message || 'Kaydedilemedi, lütfen tekrar deneyin.');
    } finally { setSaving(null); }
  };

  const upd = <K extends keyof SiteContent>(key: K, patch: Partial<SiteContent[K]>) =>
    setDraft(d => ({ ...d, [key]: typeof d[key] === 'object' ? { ...(d[key] as object), ...patch } : patch } as SiteContent));

  const f = draft.featured, fp = draft.franchisePage, lg = draft.legal;

  return (
    <div className="space-y-10 animate-fade-in">
      {error && <div className="bg-red-950/50 border border-red-900/50 text-red-200 text-sm rounded-2xl px-5 py-4">{error}</div>}

      {/* TEMA */}
      <Card icon={Palette} title="Site Teması" desc="Renk teması ve açık/koyu mod. Kaydettiğinizde tüm siteye anında uygulanır." onSave={() => save('theme')} saving={saving === 'theme'} saved={saved === 'theme'}>
        <div>
          <label className={labelCls}>Varsayılan görünüm</label>
          <div className="grid grid-cols-3 gap-3">
            {([['dark', 'Koyu mod', Moon], ['light', 'Açık mod', Sun], ['auto', 'Cihaza göre', Monitor]] as [ColorMode, string, React.ElementType][]).map(([id, name, Icon]) => {
              const active = draft.mode === id;
              return (
                <button key={id} type="button" onClick={() => setDraft(d => ({ ...d, mode: id }))}
                  className={`flex flex-col items-center gap-2 rounded-2xl border p-4 transition-all ${active ? 'border-white/60 bg-stone-950 ring-2 ring-white/20 text-white' : 'border-white/5 bg-stone-950/60 text-stone-400 hover:border-white/20'}`}>
                  <span className={`flex h-12 w-full items-center justify-center rounded-xl ${id === 'light' ? 'bg-stone-100 text-stone-800' : id === 'dark' ? 'bg-stone-800 text-stone-100' : 'bg-gradient-to-r from-stone-100 to-stone-800 text-stone-500'}`}><Icon size={20} /></span>
                  <span className="text-sm font-medium">{name}</span>
                </button>
              );
            })}
          </div>
          <p className="text-stone-600 text-xs mt-2 ml-1">"Cihaza göre" seçilirse ziyaretçinin telefon/bilgisayar ayarı kullanılır. Admin paneli her zaman koyu görünür.</p>
        </div>
        <Toggle label="Ziyaretçiler menüdeki ☀/☾ düğmesiyle mod değiştirebilsin" checked={draft.modeToggle} onChange={v => setDraft(d => ({ ...d, modeToggle: v }))} />
        <label className={labelCls + ' !mb-0 pt-2'}>Renk teması</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {THEMES.map(t => {
            const active = draft.theme === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setDraft(d => ({ ...d, theme: t.id as ThemeId }))}
                className={`text-left rounded-2xl border p-4 transition-all ${active ? 'border-white/60 bg-stone-950 ring-2 ring-white/20' : 'border-white/5 bg-stone-950/60 hover:border-white/20'}`}>
                <div className="flex h-16 rounded-xl overflow-hidden mb-4" style={{ background: t.swatch[1] }}>
                  <div className="w-1/3 h-full" style={{ background: t.swatch[0] }} />
                  <div className="flex-1 flex flex-col justify-center gap-1.5 px-3">
                    <span className="block h-2 w-3/4 rounded-full bg-white/80" />
                    <span className="block h-2 w-1/2 rounded-full bg-white/30" />
                    <span className="block h-3 w-12 rounded-full mt-1" style={{ background: t.swatch[0] }} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-white font-medium">{t.name}</p>
                  {active && <Check size={16} className="text-emerald-400" />}
                </div>
                <p className="text-stone-500 text-xs mt-1">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* ÖNE ÇIKANLAR */}
      <Card icon={ImageIcon} title="Öne Çıkanlar Bölümü" desc="Ana sayfada açılışın altındaki afiş ve tanıtım kartları."
        onSave={() => save('featured')} saving={saving === 'featured'} saved={saved === 'featured'}
        onReset={() => setDraft(d => ({ ...d, featured: DEFAULT_CONTENT.featured }))}>
        <Toggle label="Bölümü sitede göster" checked={f.enabled} onChange={v => upd('featured', { enabled: v })} />
        <ImageField label="Afiş görseli (önerilen 1280×720)" value={f.bannerImage} onChange={v => upd('featured', { bannerImage: v })} />
        <Text label="Afiş açıklaması (Google ve erişilebilirlik için)" value={f.bannerAlt} onChange={v => upd('featured', { bannerAlt: v })} />
        <Toggle label="Tanıtım kartlarını göster" checked={f.showCards} onChange={v => upd('featured', { showCards: v })} />
        <ListEditor label="Tanıtım kartları" items={f.cards} max={4}
          empty={{ eyebrow: '', title: '', text: '', image: '' }}
          onChange={cards => upd('featured', { cards })}
          render={(c, set) => (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={c.eyebrow} onChange={e => set({ ...c, eyebrow: e.target.value })} placeholder="Üst etiket (ör. Tek kişilik)" className={inputCls} />
                <input value={c.title} onChange={e => set({ ...c, title: e.target.value })} placeholder="Başlık" className={inputCls} />
              </div>
              <textarea rows={2} value={c.text} onChange={e => set({ ...c, text: e.target.value })} placeholder="Kısa açıklama" className={inputCls + ' resize-y'} />
              <ImageField label="Kart görseli" value={c.image} onChange={image => set({ ...c, image })} maxW={900} />
            </>
          )} />
      </Card>

      {/* FRANCHISE */}
      <Card icon={Building2} title="Franchise Sayfası" desc="Franchise bölümündeki tüm metinler, listeler ve görsel."
        onSave={() => save('franchisePage')} saving={saving === 'franchisePage'} saved={saved === 'franchisePage'}
        onReset={() => setDraft(d => ({ ...d, franchisePage: DEFAULT_CONTENT.franchisePage }))}>
        <p className="text-stone-500 text-xs -mt-2">Üst etiket, alıntı ve tanıtım paragrafı "Site Ayarları" sekmesindeki franchise alanlarından gelir.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Text label="Ana başlık" value={fp.headline} onChange={v => upd('franchisePage', { headline: v })} />
          <Text label="WhatsApp hazır mesajı" value={fp.whatsappText} onChange={v => upd('franchisePage', { whatsappText: v })} />
        </div>
        <ImageField label="Bölüm görseli" value={fp.image} onChange={v => upd('franchisePage', { image: v })} />
        <ListEditor label="Görsel altındaki bilgiler" items={fp.stats} max={4} empty={{ value: '', label: '' }}
          onChange={stats => upd('franchisePage', { stats })}
          render={(s, set) => (
            <div className="grid grid-cols-2 gap-3">
              <input value={s.value} onChange={e => set({ ...s, value: e.target.value })} placeholder="Değer (ör. %100)" className={inputCls} />
              <input value={s.label} onChange={e => set({ ...s, label: e.target.value })} placeholder="Etiket (ör. Dana döş)" className={inputCls} />
            </div>
          )} />
        <ListEditor label="Neden Gosht Burger? kartları" items={fp.why} max={8} empty={{ title: '', desc: '' }}
          onChange={why => upd('franchisePage', { why })} render={(v, set) => <TitleDesc v={v} set={set} />} />
        <Toggle label='"Size sunduklarımız" bölümünü göster' checked={fp.showSupport} onChange={v => upd('franchisePage', { showSupport: v })} />
        <ListEditor label="Size sunduklarımız" items={fp.support} empty={{ title: '', desc: '' }}
          onChange={support => upd('franchisePage', { support })} render={(v, set) => <TitleDesc v={v} set={set} />} />
        <Toggle label='"Kimlerle çalışıyoruz?" bölümünü göster' checked={fp.showPartner} onChange={v => upd('franchisePage', { showPartner: v })} />
        <ListEditor label="Kimlerle çalışıyoruz?" items={fp.partner} max={8} empty=""
          onChange={partner => upd('franchisePage', { partner })}
          render={(v, set) => <input value={v} onChange={e => set(e.target.value)} placeholder="Madde" className={inputCls} />} />
        <ListEditor label="Başvuru süreci adımları" items={fp.steps} max={6} empty={{ title: '', desc: '' }}
          onChange={steps => upd('franchisePage', { steps })} render={(v, set) => <TitleDesc v={v} set={set} />} />
        <Toggle label="Sıkça sorulan soruları göster" checked={fp.showFaq} onChange={v => upd('franchisePage', { showFaq: v })} />
        <ListEditor label="Sıkça sorulan sorular" items={fp.faq} empty={{ q: '', a: '' }}
          onChange={faq => upd('franchisePage', { faq })}
          render={(v, set) => (
            <>
              <input value={v.q} onChange={e => set({ ...v, q: e.target.value })} placeholder="Soru" className={inputCls} />
              <textarea rows={2} value={v.a} onChange={e => set({ ...v, a: e.target.value })} placeholder="Cevap" className={inputCls + ' resize-y'} />
            </>
          )} />
      </Card>

      {/* KVKK & ÇEREZ */}
      <Card icon={ShieldCheck} title="KVKK ve Çerez" desc='Başlık yapmak istediğiniz satırın başına "## " yazın, paragrafları boş satırla ayırın.'
        onSave={() => save('legal')} saving={saving === 'legal'} saved={saved === 'legal'}
        onReset={() => setDraft(d => ({ ...d, legal: DEFAULT_CONTENT.legal }))}>
        <Toggle label="Çerez bildirimini göster" checked={lg.cookieBanner} onChange={v => upd('legal', { cookieBanner: v })} />
        <Text label="KVKK Aydınlatma Metni" area rows={12} value={lg.kvkkText} onChange={v => upd('legal', { kvkkText: v })} />
        <Text label="Çerez Politikası" area rows={8} value={lg.cookieText} onChange={v => upd('legal', { cookieText: v })} />
      </Card>
    </div>
  );
};
