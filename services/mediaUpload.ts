import { upload } from '@vercel/blob/client';
import { auth } from './firebase';

/** Bağlantının video olup olmadığını anlar (yüklenen Blob videoları ve yapıştırılan linkler). */
export const isVideoUrl = (u?: string | null): boolean =>
  !!u && (/^data:video\//i.test(u) || /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u));

export const MAX_VIDEO_MB = 500;
/** Bu boyutun üstündeki videolarda kota ve hız uyarısı gösterilir. */
export const LARGE_VIDEO_MB = 50;

/**
 * Videoyu Vercel Blob'a yükler ve herkese açık adresini döner.
 * Yalnızca giriş yapmış admin hesapları yükleyebilir (sunucu tarafında doğrulanır).
 */
export async function uploadVideo(file: File, onProgress?: (percent: number) => void): Promise<string> {
  if (!file.type.startsWith('video/')) throw new Error('Lütfen bir video dosyası seçin (MP4 önerilir).');
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
    throw new Error(`Video ${MAX_VIDEO_MB} MB'tan küçük olmalı (ücretsiz depolama toplam 1 GB).`);
  }
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Video yüklemek için admin olarak giriş yapmalısınız.');
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  const blob = await upload(`videos/${safeName}`, file, {
    access: 'public',
    handleUploadUrl: '/api/upload',
    clientPayload: token,
    multipart: file.size > 8 * 1024 * 1024,
    onUploadProgress: (e) => onProgress?.(Math.round(e.percentage)),
  });
  return blob.url;
}

/** Videoyu depodan siler. Görseller (veritabanında saklananlar) için bir şey yapmaz. */
export async function deleteStoredMedia(url?: string | null): Promise<void> {
  if (!url || !/\.blob\.vercel-storage\.com\//i.test(url)) return;
  const token = await auth.currentUser?.getIdToken();
  if (!token) return;
  try {
    await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: 'delete', url }),
    });
  } catch { /* depodan silinemese de kayıt kaldırılmış olur */ }
}
