import type { VercelRequest, VercelResponse } from '@vercel/node';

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



const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  // Yalnızca kendi sitemizden, kişi başı sınırlı sayıda bildirim
  if (!fromOurSite(req)) return res.status(403).json({ error: 'forbidden' });
  const ip = clientIp(req);
  if (rateLimited('notify-m:' + ip, 3, 5 * 60_000) || rateLimited('notify-d:' + ip, 15, 24 * 3600_000)) {
    return res.status(429).json({ error: 'too_many' });
  }
  const { order } = req.body || {};
  if (!order || typeof order !== 'object' || !Array.isArray(order.items) || order.items.length === 0 || order.items.length > 50) {
    return res.status(400).json({ error: 'Missing order' });
  }
  if (JSON.stringify(order).length > 20_000) return res.status(413).json({ error: 'too_large' });

  const clean = (v: unknown, n = 300) => String(v ?? '').replace(/[*_`\[\]]/g, '').slice(0, n);
  const c = order.customer || {};
  const name = clean(order.customer_name || [c.firstName, c.lastName].filter(Boolean).join(' ') || 'Bilinmiyor', 120);
  const phone = clean(order.customer_phone || c.phone || 'Bilinmiyor', 30);
  const address = clean(order.customer_address || c.address || 'Bilinmiyor');
  const rawPay = order.payment_method || c.paymentMethod || '';
  const payment = rawPay === 'cash' ? 'Nakit' : rawPay === 'card' ? 'Kart' : rawPay || 'Bilinmiyor';
  const note = clean(c.orderNote || order.orderNote || '');
  const noteText = note ? ('\n' + String.fromCodePoint(0x1F4DD) + ' Not: ' + note) : '';
  const items = (order.items || []).map(i => '  ' + String.fromCodePoint(0x2022) + ' ' + Number(i.quantity || 0) + 'x ' + clean(i.name, 80) + ' = ' + Math.round(Number(i.quantity || 0) * Number(i.price || 0)) + ' TL').join('\n');
  const total = Number(order.total || order.finalTotal || 0);
  const msg = String.fromCodePoint(0x1F354) + ' *YENİ SİPARİŞ!*\n\n' +
    String.fromCodePoint(0x1F464) + ' *Müşteri:* ' + name + '\n' +
    String.fromCodePoint(0x1F4DE) + ' *Telefon:* ' + phone + '\n' +
    String.fromCodePoint(0x1F4CD) + ' *Adres:* ' + address + '\n' +
    String.fromCodePoint(0x1F4B3) + ' *Ödeme:* ' + payment + noteText + '\n\n' +
    String.fromCodePoint(0x1F6D2) + ' *Sipariş:*\n' + items + '\n\n' +
    String.fromCodePoint(0x1F4B0) + ' *Toplam: ' + total + ' TL*\n' +
    String.fromCodePoint(0x1F550) + ' ' + new Date().toLocaleString('tr-TR');

  if (TELEGRAM_TOKEN && TELEGRAM_CHAT_ID) {
    await fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: msg, parse_mode: 'Markdown' })
    });
  }
  res.json({ ok: true });
}
