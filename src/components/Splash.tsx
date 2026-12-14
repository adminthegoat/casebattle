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
        set(j);
      }, 400 * j),
    );
    return () => ids.forEach(clearTimeout);
  }, []);
  if (i < 0) return null;
  return (
    <AnimatePresence>
      {i < 5 && (
        <motion.div
          className="splash"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 8, filter: "blur(5px)" }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [8, 0, 0, -5],
              filter: ["blur(5px)", "blur(0px)", "blur(0px)", "blur(3px)"],
            }}
            transition={{ duration: 0.4, times: [0, 0.25, 0.82, 1] }}
          >
            {words[i]}
          </motion.span>
          <div>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
