import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Unbounded } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Editorial serif for post artwork (drawn on canvas in lib/post-design.ts).
const serif = Playfair_Display({ subsets: ["latin"], weight: ["500", "700"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const display = Unbounded({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "MKTZ Barcel", template: "%s · MKTZ Barcel" },
  description: "MKTZ Barcel: publicaciones de Instagram, vídeos cortos y newsletter hechos para clínicas dentales y de medicina estética de alto nivel. Tú solo grabas 2 audios a la semana.",
  // Installed on a phone's home screen, the app opens full screen under this name.
  appleWebApp: { capable: true, title: "MKTZ Barcel", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#FFFFFF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${display.variable} ${serif.variable}`}>
      <body className="min-h-screen bg-white font-sans text-navy antialiased">{children}</body>
    </html>
  );
}
