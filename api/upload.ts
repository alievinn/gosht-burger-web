import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { createRemoteJWKSet, jwtVerify } from 'jose';

// Admin panelinden video yükleme (Vercel Blob, istemciden doğrudan yükleme).
// Yükleme izni yalnızca Firebase'de giriş yapmış admin hesaplarına verilir.
const PROJECT_ID = 'gosht-burger-web';
const ADMIN_UIDS = ['rZDRSYc8tSeavAuuxWRinRjKoXx2', '6y7JZH6v8eQdRhepfBTBY1gMj912'];
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

async function assertAdmin(idToken: string | null) {
  if (!idToken) throw new Error('Yetkisiz istek');
  const { payload } = await jwtVerify(idToken, JWKS, {
    issuer: `https://securetoken.google.com/${PROJECT_ID}`,
    audience: PROJECT_ID,
  });
  if (!payload.sub || !ADMIN_UIDS.includes(payload.sub)) throw new Error('Yetkisiz istek');
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        await assertAdmin(clientPayload);
        return {
          allowedContentTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
          maximumSizeInBytes: 500 * 1024 * 1024,
          // Büyük videoların parça parça yüklenmesi uzun sürebilir: izin 1 saat geçerli
          validUntil: Date.now() + 60 * 60 * 1000,
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 365,
        };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(result);
  } catch (e: any) {
    return res.status(400).json({ error: e?.message || 'Yükleme hatası' });
  }
}
