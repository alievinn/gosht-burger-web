// Ziyaretçi kaydı: her sayfa açılışında site buraya POST atar.
// Şehir/ülke bilgisi Vercel'in ücretsiz konum başlıklarından okunur.
// IP adresi SAKLANMAZ (KVKK).
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore/lite';

// --- Koruma: yalnızca kendi sitemiz + hız sınırı ---
const ALLOWED = [/^https:\/\/(www\.)?goshtburger\.com$/, /^https:\/\/gosht-burger-web[a-z0-9-]*\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];

const gHeader = (req: any, name: string): string => {
  const v = req.headers?.[name];
  return (Array.isArray(v) ? v[0] : v) || '';
};

const fromOurSite = (req: any): boolean => {
  const origin = gHeader(req, 'origin');
  if (origin) return ALLOWED.some(r => r.test(origin));
  const ref = gHeader(req, 'referer');
  try { return !!ref && ALLOWED.some(r => r.test(new URL(ref).origin)); } catch { return false; }
};

const clientIp = (req: any): string =>
  gHeader(req, 'x-real-ip') || gHeader(req, 'x-forwarded-for').split(',')[0].trim() || 'unknown';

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



const firebaseConfig = {
  apiKey: 'AIzaSyCul1YZODlCWmHDrELouCoye5o1Iuq3SlQ',
  authDomain: 'gosht-burger-web.firebaseapp.com',
  projectId: 'gosht-burger-web',
  storageBucket: 'gosht-burger-web.firebasestorage.app',
  messagingSenderId: '743576429134',
  appId: '1:743576429134:web:0bd96e92553648733d191f',
};

const app = getApps().find(a => a.name === 'tracker') || initializeApp(firebaseConfig, 'tracker');
const db = getFirestore(app);

const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|lighthouse|headless|curl|wget|python|axios/i;

const header = (req: any, name: string): string => {
  const v = req.headers?.[name];
  const s = Array.isArray(v) ? v[0] : v;
  if (!s) return '';
  try { return decodeURIComponent(String(s)); } catch { return String(s); }
};

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).end();

  if (!fromOurSite(req)) return res.status(204).end();
  if (rateLimited('track:' + clientIp(req), 30, 60_000)) return res.status(204).end();

  const ua = header(req, 'user-agent');
  if (!ua || BOT_RE.test(ua)) return res.status(204).end();

  let body: any = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }

  // İstanbul saatine göre tarih ve saat
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find(p => p.type === t)?.value || '';
  const date = `${get('year')}-${get('month')}-${get('day')}`;
  const hour = Number(get('hour')) % 24;

  const width = Number(body.w) || 0;
  const device = /ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) || (width && width < 768) ? 'mobile' : 'desktop';

  let source = 'Doğrudan';
  const ref = clip(body.ref, 300);
  const utm = clip(body.utm, 60);
  if (utm) source = utm;
  else if (ref) {
    try {
      const host = new URL(ref).hostname.replace(/^www\./, '');
      if (!host.includes('goshtburger.com')) {
        source = /instagram/.test(host) ? 'Instagram'
          : /google\./.test(host) ? 'Google'
          : /tiktok/.test(host) ? 'TikTok'
          : /facebook|fb\./.test(host) ? 'Facebook'
          : /yandex/.test(host) ? 'Yandex'
          : /bing/.test(host) ? 'Bing'
          : /t\.co$|twitter|x\.com/.test(host) ? 'X (Twitter)'
          : /wa\.me|whatsapp/.test(host) ? 'WhatsApp'
          : host;
      }
    } catch { /* geçersiz referrer */ }
  }

  try {
    await addDoc(collection(db, 'visits'), {
      visitorId: clip(body.vid, 40) || 'anon',
      newSession: !!body.ns,
      path: clip(body.path, 120) || '/',
      source,
      device,
      city: header(req, 'x-vercel-ip-city') || 'Bilinmiyor',
      region: header(req, 'x-vercel-ip-country-region'),
      country: header(req, 'x-vercel-ip-country') || '??',
      lang: clip(body.lang, 12),
      date,
      hour,
      createdAt: serverTimestamp(),
    });
    return res.status(204).end();
  } catch (e: any) {
    console.error('track error', e?.code || e?.message || e);
    return res.status(500).json({ error: 'track_failed' });
  }
}
