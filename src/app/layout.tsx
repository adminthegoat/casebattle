import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./globals.css";
import "./arcade.css";
import "./motion.css";
import "./night.css";
import "./scene.css";
import "./round.css";
import "./lake.css";
import { Curtain } from "@/components/FadeLink";
import Navbar from "@/components/Navbar";
import Splash from "@/components/Splash";
import Identity from "@/components/Identity";
export const metadata = {
  title: "Astra Battle — Telegram Gifts",
  description: "Кейсы, ракетка, апгрейд и мины с виртуальным балансом",
  icons: { icon: "/casebattle/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('astra-entered'))document.documentElement.classList.add('returning');else sessionStorage.setItem('astra-entered','1')}catch{}",
          }}
        />
      </head>
      <body>
        <Identity>
          <Splash />
          <Curtain />
          <Navbar />
          <main className="wrap">{children}</main>
          <footer className="wrap">
            Astra Battle · Игровые предметы без вывода
            <br />
            <a href="https://api.changes.tg/">Gift Changes</a> ·{" "}
            <a href="https://atlannn.github.io/telegram-gifts-floor-price/">
              Telegram gifts floor prices
            </a>
            , <a href="https://balticassets.eu/">Baltic Assets</a> ·{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{" "}
            · <a href="https://tonapi.io/">TonAPI</a>
          </footer>
        </Identity>
      </body>
    </html>
  );
}
