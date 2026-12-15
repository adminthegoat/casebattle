"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { ComponentProps, useEffect } from "react";

let pending: number | undefined;
function finish() {
  window.clearTimeout(pending);
  pending = undefined;
  document.body.classList.remove("leaving");
}
export function Curtain() {
  const path = usePathname();
  useEffect(() => {
    if (pending !== undefined) window.scrollTo({ top: 0, behavior: "instant" });
    finish();
    window.addEventListener("popstate", finish);
    return () => window.removeEventListener("popstate", finish);
  }, [path]);
  return <div aria-hidden className="curtain" />;
}
export default function FadeLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const router = useRouter();
  return (
    <Link
      {...props}
      href={href}
      onClick={(e) => {
        if (
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.shiftKey ||
          e.button !== 0 ||
          e.defaultPrevented ||
          e.currentTarget.pathname === location.pathname ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        e.preventDefault();
        if (pending !== undefined) return;
        document.body.classList.add("leaving");
        pending = window.setTimeout(() => {
          pending = window.setTimeout(finish, 2600);
          router.push(href);
        }, 190);
      }}
    />
  );
}
