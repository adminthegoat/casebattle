"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Boxes } from "lucide-react";
export default function Splash() {
  const [i, set] = useState(0);
  useEffect(() => {
    if (sessionStorage.getItem("intro")) {
      set(5);
      return;
    }
    sessionStorage.setItem("intro", "1");
    const id = setInterval(
      () =>
        set((n) => {
          if (n === 4) clearInterval(id);
          return n + 1;
        }),
      400,
    );
    return () => {
      clearInterval(id);
      if (!document.hidden) sessionStorage.removeItem("intro");
    };
  }, []);
  return (
    <AnimatePresence>
      {i < 5 && (
        <motion.div
          className="splash"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="relative p-7">
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-purple-950 border-t-fuchsia-400"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            />
            <Boxes
              size={54}
              style={{ filter: "drop-shadow(0 0 16px #b33eff)" }}
            />
          </div>
          <motion.h2
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.1 }}
          >
            {["Hello", "Привет", "Bonjour", "Hola", "こんにちは"][i]}
          </motion.h2>
          <div className="bg-white/10 w-48">
            <motion.div
              className="h-1 gradient"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, ease: "linear" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
