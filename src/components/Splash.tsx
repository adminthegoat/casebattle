/* From Uiverse.io by anand_4957 - https://uiverse.io/anand_4957/moody-ladybug-99
MIT License, Copyright (c) anand_4957 (Anand Kotadiya) */
"use client";
import { useEffect, useState } from "react";
import styles from "./Splash.module.css";
export default function Splash() {
  const [visible, set] = useState(true);
  useEffect(() => {
    if (document.documentElement.classList.contains("returning")) {
      set(false);
      return;
    }
    const timer = setTimeout(() => set(false), 1250);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <div
      data-loader=""
      className={styles.screen}
      role="status"
      aria-label="Загрузка"
    >
      <div className={styles.loader}>
        <span>
          <span />
          <span />
          <span />
          <span />
        </span>
        <div className={styles.base}>
          <span />
          <div className={styles.face} />
        </div>
      </div>
      <div className={styles.lines}>
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
