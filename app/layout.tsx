import type { Metadata } from "next";
import { Noto_Serif, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import BottomNav from "./components/BottomNav";

// This app uses Supabase auth/SSR — prevent static pre-rendering
export const dynamic = 'force-dynamic';


const notoSerif = Noto_Serif({ 
  subsets: ["latin"], 
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"]
});

const beVietnamPro = Be_Vietnam_Pro({ 
  subsets: ["latin"], 
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "TempleUtsav | Explore Nearby Temples & Sevas",
  description: "Discover, book sevas, and participate in temple events across India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
      </head>
      <body className={`${notoSerif.variable} ${beVietnamPro.variable} antialiased bg-surface-dim flex justify-center h-screen font-sans`} suppressHydrationWarning>
        <div className="w-full max-w-md bg-surface shadow-level-2 relative overflow-hidden flex flex-col">
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
