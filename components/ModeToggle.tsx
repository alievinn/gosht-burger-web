import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useColorMode } from '../content/siteContent';

// Ziyaretçinin açık / koyu mod arasında geçiş yaptığı düğme
export const ModeToggle: React.FC<{ size?: number; className?: string }> = ({ size = 18, className = '' }) => {
  const { mode, toggle, canToggle } = useColorMode();
  if (!canToggle) return null;
  const light = mode === 'light';
  return (
    <button type="button" onClick={toggle}
      aria-label={light ? 'Koyu moda geç' : 'Açık moda geç'} title={light ? 'Koyu mod' : 'Açık mod'}
      className={`p-2 rounded-full text-stone-300 hover:text-white hover:bg-white/5 transition-all ${className}`}>
      {light ? <Moon size={size} /> : <Sun size={size} />}
    </button>
  );
};
