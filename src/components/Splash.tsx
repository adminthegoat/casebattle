"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
export default function Splash() {
  const [i, set] = useState(-1);
  useEffect(() => {
    if (
      sessionStorage.getItem("intro") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const start = setTimeout(() => {
      sessionStorage.setItem("intro", "1");
      set(0);
    }, 0);
    const ids = [1, 2, 3, 4, 5].map((j) => setTimeout(() => set(j), 400 * j));
    return () => {
      clearTimeout(start);
      ids.forEach(clearTimeout);
    };
  }, []);
  return (
    <AnimatePresence>
      {i >= 0 && i < 5 && (
        <motion.div
          className="splash"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
        >
          <div className="relative p-7">
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-neutral-800 border-t-orange-500"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            />
            <img width="50" alt="" src="/casebattle/mark.svg" />
          </div>
          <motion.div
            className="text-3xl font-bold"
            key={i}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.13 }}
          >
            {["Hello", "Привет", "Bonjour", "Hola", "こんにちは"][i]}
          </motion.div>
          <div className="bg-white/10 w-48">
            <motion.div
              className="h-1 bg-orange-500"
              initial={{ scaleX: 0 }}
              style={{ originX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 2, ease: "linear" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
