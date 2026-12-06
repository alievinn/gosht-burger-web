// Eski Vercel Analytics uç noktası. Ziyaretçi verileri artık Firestore "visits"
// koleksiyonundan okunuyor (bkz. api/track.ts). Hata vermemesi için boş yanıt döner.
export default function handler(_req: any, res: any) {
  res.status(200).json({ data: [] });
}
