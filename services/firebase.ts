import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCul1YZODlCWmHDrELouCoye5o1Iuq3SlQ",
  authDomain: "gosht-burger-web.firebaseapp.com",
  projectId: "gosht-burger-web",
  storageBucket: "gosht-burger-web.firebasestorage.app",
  messagingSenderId: "743576429134",
  appId: "1:743576429134:web:0bd96e92553648733d191f",
  measurementId: "G-FJEHVLFZK7"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Admin paneline girebilecek Firebase kullanıcıları (Firestore kurallarında da aynı liste var)
export const ADMIN_UIDS = ["rZDRSYc8tSeavAuuxWRinRjKoXx2", "6y7JZH6v8eQdRhepfBTBY1gMj912"];

// Google Analytics (Firebase) – yedek ziyaretçi istatistiği
import { getAnalytics, isSupported } from "firebase/analytics";
// Yalnızca çerez onayı verildiğinde başlatılır (bkz. components/LegalNotice.tsx)
let analyticsStarted = false;
export const enableAnalytics = () => {
  if (analyticsStarted) return;
  analyticsStarted = true;
  isSupported().then(ok => { if (ok) getAnalytics(app); }).catch(() => {});
};
