import type { Metadata } from "next";
import VercelInsights from "@/components/ui/vercel-insights";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "nerf this.", template: "%s · nerf this." },
  description: "League of Legends stats",
  icons: { icon: "/favicon.ico" },
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en">
      <body>
        {children}
        <VercelInsights />
      </body>
    </html>
  );
};

export default RootLayout;
