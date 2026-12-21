import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Dental Content Engine", template: "%s · Dental Content Engine" },
  description: "Done-for-you Instagram posts, short videos and newsletters for luxury dental and aesthetic clinics. You just record 2 voice notes a week.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans text-navy antialiased">{children}</body>
    </html>
  );
}
