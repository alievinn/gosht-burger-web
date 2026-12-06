import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore/lite';

// --- Koruma: yalnızca kendi sitemiz + hız sınırı ---
const ALLOWED = [/^https:\/\/(www\.)?goshtburger\.com$/, /^https:\/\/gosht-burger-web[a-z0-9-]*\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];

const header = (req: any, name: string): string => {
  const v = req.headers?.[name];
  return (Array.isArray(v) ? v[0] : v) || '';
};

const fromOurSite = (req: any): boolean => {
  const origin = header(req, 'origin');
  if (origin) return ALLOWED.some(r => r.test(origin));
  const ref = header(req, 'referer');
  try { return !!ref && ALLOWED.some(r => r.test(new URL(ref).origin)); } catch { return false; }
};

const clientIp = (req: any): string =>
  header(req, 'x-real-ip') || header(req, 'x-forwarded-for').split(',')[0].trim() || 'unknown';

// Sunucu örneği başına bellek içi sayaç (en iyi çaba; kötüye kullanımı büyük ölçüde keser)
const buckets = new Map<string, number[]>();
const rateLimited = (key: string, limit: number, windowMs: number): boolean => {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter(t => now - t < windowMs);
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) buckets.clear();
  return hits.length > limit;
};



const app = getApps().find(a => a.name === 'chat') || initializeApp({
  apiKey: 'AIzaSyCul1YZODlCWmHDrELouCoye5o1Iuq3SlQ',
  projectId: 'gosht-burger-web',
  appId: '1:743576429134:web:0bd96e92553648733d191f',
}, 'chat');
const db = getFirestore(app);

// Menü ve şube bilgisini veritabanından okur (5 dk önbellek) — asistan güncel bilgi verir
let cache: { at: number; text: string } | null = null;
const businessInfo = async (): Promise<string> => {
  if (cache && Date.now() - cache.at < 5 * 60 * 1000) return cache.text;
  let menu = '', branches = '';
  try {
    const p = await getDocs(collection(db, 'products'));
    menu = p.docs.map(d => d.data()).filter((x: any) => !x.hidden).map((x: any) => {
      const v = Array.isArray(x.variants) && x.variants.length ? x.variants.map((y: any) => `${y.label} ${y.price} TL`).join(' / ') : `${x.price} TL`;
      return `- ${x.name}: ${String(x.description || '').slice(0, 220)} (${v})${x.soldOut ? ' [şu an tükendi]' : ''}`;
    }).join('\n');
    const b = await getDocs(collection(db, 'branches'));
    branches = b.docs.map(d => d.data()).filter((x: any) => x.isActive !== false).map((x: any) => `- ${x.name}: ${x.address}, Tel: ${x.phone}, ${x.hours}`).join('\n');
  } catch { /* veritabanına ulaşılamazsa sabit bilgi kullanılır */ }
  const text = `Menü:\n${menu || '- Menü bilgisi için web sitemizdeki menü bölümüne bakın.'}\n\nŞubeler:\n${branches || '- BATMAN MERKEZ GAP: Gap Mah. 2511 Sk. Cafeler Cd., Özel Bilgin Koleji yanı. Tel: 0507 864 16 72. Her gün 10:00-03:00'}`;
  cache = { at: Date.now(), text };
  return text;
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!fromOurSite(req)) return res.status(403).json({ error: 'forbidden' });
  const ip = clientIp(req);
  if (rateLimited('chat-m:' + ip, 8, 60_000) || rateLimited('chat-d:' + ip, 60, 24 * 3600_000)) {
    return res.status(429).json({ reply: 'Çok fazla mesaj gönderdiniz, lütfen biraz sonra tekrar deneyin.' });
  }

  const raw = req.body?.messages;
  if (!Array.isArray(raw) || !raw.length) return res.status(400).json({ error: 'Missing messages' });
  // Yalnızca son 10 mesaj, kullanıcı/asistan rolleri ve makul uzunluk
  const messages = raw.slice(-10)
    .filter((m: any) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 800) }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length) return res.status(400).json({ error: 'Invalid messages' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API key not configured' });

  const system = `Sen Gosht Burger'in web sitesindeki asistansın. Gosht Burger, Batman'da premium bir burger restoranıdır: her gün taze çekilen %100 dana döş, tereyağlı brioche ve imza GOSHT sosları. Türkçe, kısa ve samimi yanıt ver. Yalnızca aşağıdaki bilgilere dayan; bilmediğin fiyat, ürün veya kampanya uydurma, emin değilsen 0507 864 16 72 numarasını veya WhatsApp'ı öner. Sipariş için sitedeki menüden sepete ekleyebileceklerini söyle. Restoranla ilgisi olmayan isteklere kibarca konuyu restorana getir.\n\n${await businessInfo()}`;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 400, system, messages }),
    });
    const d = await r.json();
    res.json({ reply: d.content?.[0]?.text || 'Şu an yanıt veremiyorum.' });
  } catch { res.status(500).json({ error: 'API error' }); }
}
