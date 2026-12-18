import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../services/firebase';
import { isVideoUrl } from '../services/mediaUpload';

interface Slide { id: string; url: string; order: number; }
const DEFAULT_DESKTOP = '/images/hero-arkaplan-desktop.webp';
const DEFAULT_MOBILE = '/images/hero-arkaplan-mobile.webp';
const DEFAULTS = [DEFAULT_DESKTOP];

export const HeroSlider: React.FC = () => {
  const [slides, setSlides] = useState<string[]>(DEFAULTS);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [touch, setTouch] = useState<number|null>(null);
  const [slideUrls, setSlideUrls] = useState<string[]>([]);
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  useEffect(() => {
    const q = query(collection(db,'heroSlides'),orderBy('order','asc'));
    const u1 = onSnapshot(q, snap => { const d=snap.docs.map(x=>({id:x.id,...x.data()})) as Slide[]; setSlideUrls(d.map(s=>s.url).filter(Boolean)); }, () => {});
    // Slider boşsa admin panelindeki "Ana Sayfa Arka Planı" (görsel veya video) kullanılır
    const u2 = onSnapshot(doc(db,'settings','heroBg'), snap => setBgUrl((snap.data()?.heroBg as string) || null), () => {});
    return () => { u1(); u2(); };
  },[]);
  useEffect(() => {
    const next = slideUrls.length > 0 ? slideUrls : bgUrl ? [bgUrl] : DEFAULTS;
    setSlides(next); setIndex(i => (i < next.length ? i : 0));
  }, [slideUrls, bgUrl]);
  const go = useCallback((d:number) => { setDir(d); setIndex(i=>(i+d+slides.length)%slides.length); },[slides.length]);
  const currentIsVideo = isVideoUrl(slides[index]);
  // Görseller 5 sn'de bir geçer; video slaytı bitince bir sonrakine geçilir
  useEffect(() => { if(slides.length<=1 || currentIsVideo)return; const t=setTimeout(()=>go(1),5000); return ()=>clearTimeout(t); },[slides.length,go,index,currentIsVideo]);
  const vars = { enter:(d:number)=>({x:d>0?'100%':'-100%',opacity:0}), center:{x:0,opacity:1}, exit:(d:number)=>({x:d>0?'-100%':'100%',opacity:0}) };
  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <AnimatePresence mode="popLayout" custom={dir}>
        <motion.div key={index} custom={dir} variants={vars} initial="enter" animate="center" exit="exit"
          transition={{duration:0.65,ease:[0.32,0,0.67,0]}} className="absolute inset-0"
          onTouchStart={e=>setTouch(e.touches[0].clientX)}
          onTouchEnd={e=>{if(touch===null)return;const d=touch-e.changedTouches[0].clientX;if(Math.abs(d)>50)go(d>0?1:-1);setTouch(null);}}>
          {currentIsVideo ? (
            <video key={slides[index]} src={slides[index]} autoPlay muted playsInline preload="auto"
              loop={slides.length<=1} onEnded={()=>{ if(slides.length>1) go(1); }}
              onError={()=>{ if(slides.length>1) go(1); }}
              aria-label="Gosht Burger tanıtım videosu"
              className="w-full h-full object-cover object-center opacity-70"/>
          ) : (
            slides[index] === DEFAULT_DESKTOP ? (
              <picture>
                <source media="(max-width: 767px)" srcSet={DEFAULT_MOBILE} />
                <img src={DEFAULT_DESKTOP} alt="Gosht Burger imza burgerleri" fetchPriority="high" className="w-full h-full object-cover object-center opacity-80"/>
              </picture>
            ) : (
              <img src={slides[index]} alt="Gosht Burger imza burgerleri" fetchPriority="high" className="w-full h-full object-cover object-center opacity-70"/>
            )
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/80 via-stone-950/30 to-stone-950"/>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]"/>
        </motion.div>
      </AnimatePresence>
      {slides.length>1&&(<>
        <button onClick={()=>go(-1)} className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white hover:bg-black/50 transition-all"><ChevronLeft size={20}/></button>
        <button onClick={()=>go(1)} className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white hover:bg-black/50 transition-all"><ChevronRight size={20}/></button>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex gap-2">
          {slides.map((_,i)=>(<button key={i} onClick={()=>{setDir(i>index?1:-1);setIndex(i);}} className={"h-1.5 rounded-full transition-all duration-300 "+(i===index?"w-6 bg-white":"w-1.5 bg-white/40")}/>))}
        </div>
      </>)}
    </div>
  );
};
