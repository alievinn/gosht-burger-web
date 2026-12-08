import { useEffect, useState } from 'react';

/** Telefon genişliğinde true döner; mobilde giriş animasyonlarını kapatmak için. */
export const useIsMobile = (query = '(max-width: 767px)') => {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [isMobile, setIsMobile] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setIsMobile(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return isMobile;
};
