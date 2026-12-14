import "@fontsource-variable/manrope";
import "@fontsource/oswald/700.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Splash from "@/components/Splash";
import Identity from "@/components/Identity";
export const metadata = {
  title: "CaseBattle — демо-аркада",
  description: "Кейсы, батлы, апгрейд и мины с виртуальным балансом",
  icons: { icon: "/casebattle/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Identity>
          <Splash />
          <Navbar />
          <main className="wrap">{children}</main>
          <footer className="wrap">
            CaseBattle · Демо-режим без платежей и вывода средств
          </footer>
        </Identity>
      </body>
    </html>
  );
}
