import { Branches } from './components/Branches';
import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare } from 'lucide-react';

import { db } from './services/firebase';
import { MENU_ITEMS } from './constants';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AIChat } from './components/AIChat';
import { Analytics } from '@vercel/analytics/react';
import { MenuSection } from './components/MenuSection';
import { About } from './components/About';
import { Franchise } from './components/Franchise';
import { Footer } from './components/Footer';
import { FeaturedBanner } from './components/FeaturedBanner';
import { MobileActionBar } from './components/MobileActionBar';
import { LegalModal, CookieBanner, LegalDoc } from './components/LegalNotice';
import { useSiteContent, useColorMode } from './content/siteContent';
import { saveMyOrder } from './services/myOrders';
import { FranchiseModal } from './components/FranchiseModal';
import { FeedbackModal } from './components/FeedbackModal';
import { AdminDashboard } from './components/AdminDashboard';
import { CartModal } from './components/CartModal';
import { LoyaltyModal } from './components/LoyaltyModal';
import { OrderHistory } from './components/OrderHistory';
import { Branch, CartItem, MenuItem, SiteSettings } from './types';

const App: React.FC = () => {
  const [isFranchiseOpen, setIsFranchiseOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null);
  const { theme } = useSiteContent();
  const { mode } = useColorMode();
  useEffect(() => {
    if (theme && theme !== 'klasik') document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  }, [theme]);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const isPWA = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoyaltyOpen, setIsLoyaltyOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const location = useLocation();
  const navigate = useNavigate();

  const handleCloseAdmin = () => {
    if (isPWA) return; // PWA modunda admin kapatılamaz
    setIsAdminOpen(false);
    if (location.pathname === '/gosht-yonetim-2026') {
      navigate('/');
    }
  };


  useEffect(() => {
    
    if (location.pathname === '/gosht-yonetim-2026') {
      setIsAdminOpen(true);
    } else {
      setIsAdminOpen(false);
    }
  }, [location.pathname]);

  // Açık mod: admin paneli her zaman koyu kalır
  useEffect(() => {
    if (mode === 'light' && !isAdminOpen) document.documentElement.dataset.mode = 'light';
    else delete document.documentElement.dataset.mode;
  }, [mode, isAdminOpen]);

  // Ziyaretçi takibi: sayfa açılışını /api/track'e bildirir (admin ve PWA hariç)
  useEffect(() => {
    if (isPWA || location.pathname === '/gosht-yonetim-2026') return;
    try {
      let vid = localStorage.getItem('gosht_vid');
      if (!vid) {
        vid = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
        localStorage.setItem('gosht_vid', vid);
      }
      const ns = !sessionStorage.getItem('gosht_sess');
      sessionStorage.setItem('gosht_sess', '1');
      const utm = new URLSearchParams(window.location.search).get('utm_source') || '';
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          vid, ns, utm,
          path: location.pathname,
          ref: document.referrer || '',
          w: window.innerWidth,
          lang: navigator.language || '',
        }),
      }).catch(() => {});
    } catch { /* tarayıcı depolamayı engelliyorsa sessizce geç */ }
  }, [location.pathname]);

  useEffect(() => {
    const branchesQuery = query(collection(db, 'branches'));
    const unsubscribeBranches = onSnapshot(branchesQuery, (snapshot) => {
  const items = snapshot.docs.map((docItem) => ({
    id: docItem.id,
    ...docItem.data(),
  })) as Branch[];
  setBranches(items);
});
    const productsQuery = query(collection(db, 'products'));

    const unsubscribeMenu = onSnapshot(
      productsQuery,
      (snapshot) => {
       const items = snapshot.docs.map((docItem) => ({
  id: docItem.id,
  ...docItem.data(),
})) as MenuItem[];
setMenuItems(items);
      },
      (error) => {
        console.error('Menü çekme hatası:', error);
        setMenuItems(MENU_ITEMS);
      }
    );

    const settingsRef = doc(db, 'settings', 'siteConfig');
    const unsubscribeSettings = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setSiteSettings(snapshot.data() as SiteSettings);
        }
      },
      (error) => {
        console.error('Site ayarları çekme hatası:', error);
      }
    );

    return () => {
      unsubscribeMenu();
      unsubscribeSettings();
    };
  }, []);

  const handleAddToCart = (
    itemName: string,
    quantity: number,
    customizations?: string,
    variantInfo?: string
  ): boolean => {
    const item = menuItems.find(
      (menuItem) =>
        menuItem.name.toLowerCase().includes(itemName.toLowerCase()) ||
        itemName.toLowerCase().includes(menuItem.name.toLowerCase())
    );

    if (!item) return false;

    const selectedVariant = item.variants?.find(
      (variant) =>
        variant.id === variantInfo ||
        variant.label.toLowerCase() === variantInfo?.toLowerCase()
    );

    setCart((prev) => {
      const existing = prev.find(
        (cartItem) =>
          cartItem.id === item.id &&
          cartItem.customizations === customizations &&
          cartItem.selectedVariant?.id === selectedVariant?.id
      );

      if (existing) {
        return prev.map((cartItem) =>
          cartItem.cartItemId === existing.cartItemId
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem
        );
      }

      return [
        ...prev,
        {
          ...item,
          quantity,
          customizations,
          selectedVariant,
          cartItemId: `${item.id}-${selectedVariant?.id || 'base'}-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 11)}`,
        },
      ];
    });

    setIsCartOpen(true);
    return true;
  };

  const handlePlaceOrder = async (
    customerInfo: any
  ): Promise<{ success: boolean; orderId?: string; error?: string }> => {
    if (cart.length === 0) {
      return { success: false, error: 'Sepetiniz boş. Lütfen önce ürün ekleyin.' };
    }

    const total = cart.reduce((sum, item) => {
      const price = item.selectedVariant ? item.selectedVariant.price : item.price;
      return sum + price * item.quantity;
    }, 0);

    const orderId = `ORD-${Date.now()}`;

    try {
      const newOrderRef = await addDoc(collection(db, 'orders'), {
        orderId,
        customer: customerInfo,
        items: cart,
        total,
        status: 'pending',
        timestamp: Date.now(),
        createdAt: serverTimestamp(),
      });

      saveMyOrder(newOrderRef.id);
      setCart([]);
      return { success: true, orderId };
    } catch (error) {
      console.error('Sipariş kaydetme hatası:', error);
      return { success: false, error: 'Sipariş kaydedilemedi.' };
    }
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            return { ...item, quantity: Math.max(0, item.quantity + delta) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  return (
    <div className="min-h-screen bg-stone-950 font-sans text-stone-100 selection:bg-red-800 selection:text-white">
      <Navbar
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLoyalty={() => setIsLoyaltyOpen(true)}
          onOpenOrderHistory={() => setIsOrderHistoryOpen(true)}
      />

      <main>
        <Hero />
        <FeaturedBanner />
        <MenuSection items={menuItems} onAddToCart={handleAddToCart} />
        <About />
        
        <Branches branches={branches} />
        <Franchise onOpenFranchise={() => setIsFranchiseOpen(true)} />
      </main>
      <AIChat />
      {!isAdminOpen && !isCartOpen && (
        <MobileActionBar
          cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
          cartTotal={cart.reduce((sum, item: any) => sum + (item.selectedVariant ? item.selectedVariant.price : item.price) * item.quantity, 0)}
          onOpenCart={() => setIsCartOpen(true)}
          branches={branches}
        />
      )}
      <Analytics />

      <div id="contact" className="scroll-mt-28 pb-20 lg:pb-0">
        <Footer onOpenFeedback={() => setIsFeedbackOpen(true)} onOpenDoc={setLegalDoc} />
      </div>

    

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
      {!isAdminOpen && <CookieBanner onOpenDoc={setLegalDoc} />}

      <AnimatePresence>
        {isFranchiseOpen && (
          <FranchiseModal
            isOpen={isFranchiseOpen}
            onClose={() => setIsFranchiseOpen(false)}
            onOpenKvkk={() => setLegalDoc('kvkk')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAdminOpen && (
          <AdminDashboard
            isOpen={isAdminOpen}
            onClose={handleCloseAdmin}
            menuItems={menuItems}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCartOpen && (
          <CartModal
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            onOpenOrderHistory={() => setIsOrderHistoryOpen(true)}
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeItem}
            onClearCart={() => setCart([])}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        <OrderHistory isOpen={isOrderHistoryOpen} onClose={() => setIsOrderHistoryOpen(false)} />
        {isLoyaltyOpen && (
          <LoyaltyModal
            isOpen={isLoyaltyOpen}
            onClose={() => setIsLoyaltyOpen(false)}
          />
        )}
      </AnimatePresence>

      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </div>
  );
};

export default App;

