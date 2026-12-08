import React from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useColorMode } from '../content/siteContent';

interface LogoProps { className?: string; size?: 'sm' | 'md' | 'lg'; }

// Varsayılan: şeffaf arka planlı GOSHT logosu (açık modda koyu yazılı sürüm).
// Admin panelinden yeni bir logo yüklenirse (updatedAt alanı olan kayıt) o kullanılır.
export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const [customLogo, setCustomLogo] = React.useState<string | null>(null);
  const { mode } = useColorMode();

  React.useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'logo'), (snapshot) => {
      const d = snapshot.exists() ? (snapshot.data() as { logo?: string | null; updatedAt?: number }) : null;
      setCustomLogo(d?.logo && d.updatedAt ? d.logo : null);
    }, () => setCustomLogo(null));
    return () => unsub();
  }, []);

  const sizes = {
    sm: 'h-12',
    md: 'h-12 md:h-[4.5rem]',
    lg: 'h-28 md:h-32',
  };

  const src = customLogo || (mode === 'light' ? '/images/brand/logo-dark.webp' : '/images/brand/logo.webp');

  return (
    <div className={`flex items-center ${className}`}>
      <img src={src} alt="GOSHT Burger" width={480} height={308}
        className={`${sizes[size]} w-auto max-w-none object-contain ${mode === 'light' ? '' : 'drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]'}`} />
    </div>
  );
};
