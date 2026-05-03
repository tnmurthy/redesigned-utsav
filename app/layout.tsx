import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import BottomNav from "./components/BottomNav";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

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
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
      </head>
      <body className={`${inter.variable} ${outfit.variable} antialiased bg-gray-50 flex justify-center h-screen`}>
        <div className="w-full max-w-md bg-white shadow-2xl relative overflow-hidden flex flex-col">
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
