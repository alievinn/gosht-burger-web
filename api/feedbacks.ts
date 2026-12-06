// Eski uç nokta: geri bildirimler artık Firestore'dan okunuyor. Hata vermemesi için boş yanıt döner.
export default function handler(_req: any, res: any) {
  res.status(200).json([]);
}
