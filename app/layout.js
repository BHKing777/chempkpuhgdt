import { Inter, Exo_2, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const exo2 = Exo_2({
  variable: "--font-exo2",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata = {
  title: "NEXUS — Smart City Uzbekistan | Центр управления умным городом",
  description:
    "Интеллектуальная платформа мониторинга городской инфраструктуры Республики Узбекистан: Ташкент, Самарканд, Бухара, Навои. Трафик, экология, энергетика и обращения граждан.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="ru"
      className={`${inter.variable} ${exo2.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#03060E] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
