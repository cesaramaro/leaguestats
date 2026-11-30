import type { Metadata } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import VercelInsights from "@/components/ui/vercel-insights";
import "./globals.css";

// The three voices. Archivo is loaded with its width axis, for Expanded (brand) and Condensed (scoreboard).
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "nerf this.", template: "%s · nerf this." },
  description: "League of Legends stats",
  icons: { icon: "/favicon.ico" },
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en" className={`${archivo.variable} ${geist.variable} ${geistMono.variable}`}>
      <body>
        {children}
        <VercelInsights />
      </body>
    </html>
  );
};

export default RootLayout;
