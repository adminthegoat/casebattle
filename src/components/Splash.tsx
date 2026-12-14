"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
const words = ["Hello", "Привет", "Bonjour", "Hola", "こんにちは"];
export default function Splash() {
  const [i, set] = useState(0);
  useEffect(() => {
    if (
      sessionStorage.getItem("astra-intro") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      set(-1);
      return;
    }
    const ids = [0, 1, 2, 3, 4, 5].map((j) =>
      setTimeout(() => {
        sessionStorage.setItem("astra-intro", "1");
        set((n) => (n === 5 ? 5 : j));
      }, 950 * j),
    );
    return () => ids.forEach(clearTimeout);
  }, []);
  if (i < 0) return null;
  return (
    <div className={i < 5 ? "intro-running" : undefined}>
      <AnimatePresence>
        {i < 5 && (
          <motion.div
            className="splash"
            role="region"
            aria-label="Загрузка Astra Battle"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
          >
            <motion.span
              aria-hidden="true"
              key={i}
              initial={{
                opacity: i ? 0 : 1,
                y: i ? 8 : 0,
                filter: i ? "blur(5px)" : "blur(0px)",
              }}
              animate={{
                opacity: [i ? 0 : 1, 1, 1, 0],
                y: [i ? 8 : 0, 0, 0, -5],
                filter: [
                  i ? "blur(5px)" : "blur(0px)",
                  "blur(0px)",
                  "blur(0px)",
                  "blur(3px)",
                ],
              }}
              transition={{ duration: 0.95, times: [0, 0.29, 0.73, 1] }}
            >
              {words[i]}
            </motion.span>
            <button className="skip" onClick={() => set(5)}>
              Пропустить
            </button>
            <div>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 4.75, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
