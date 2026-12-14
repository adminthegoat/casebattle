import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/space-grotesk/700.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Splash from "@/components/Splash";
export const metadata = {
  title: "CaseBattle • Arcade",
  description: "Play with virtual credits",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Splash />
        <Navbar />
        <main className="wrap">
          {children}
          <footer>CaseBattle · Virtual credits only · No cash value</footer>
        </main>
      </body>
    </html>
  );
}
