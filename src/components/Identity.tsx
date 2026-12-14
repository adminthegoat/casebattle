"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { MotionConfig } from "framer-motion";
type User = {
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
};
type App = { ready: () => void; initDataUnsafe?: { user?: User } };
const Profile = createContext<User | null>(null);
export const useProfile = () => useContext(Profile);
export function Avatar() {
  const user = useProfile(),
    [failed, set] = useState(false);
  return (
    <span className="avatar">
      {user?.photo_url?.startsWith("https://") && !failed ? (
        <img
          referrerPolicy="no-referrer"
          src={user.photo_url}
          alt=""
          onError={() => set(true)}
        />
      ) : user ? (
        user.first_name.slice(0, 1)
      ) : (
        <UserRound size={21} />
      )}
    </span>
  );
}
export default function Identity({ children }: { children: React.ReactNode }) {
  const [user, set] = useState<User | null>(null);
  useEffect(() => {
    function sync() {
      const app = (window as Window & { Telegram?: { WebApp: App } }).Telegram
        ?.WebApp;
      if (!app) return false;
      const u = app.initDataUnsafe?.user;
      if (u?.first_name) set(u);
      app.ready();
      return true;
    }
    if (sync() || !location.hash.includes("tgWebApp")) return;
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-web-app.js";
    script.onload = sync;
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <Profile.Provider value={user}>{children}</Profile.Provider>
    </MotionConfig>
  );
}
