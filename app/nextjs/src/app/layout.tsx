// layout.tsx
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const audiowide = localFont({
  src: "./fonts/Audiowide-latin.woff2",
  variable: "--font-audiowide",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Runereum | Create and chat with AI agents",
  description: "Create AI agent personas, chat with them, and mint an agent NFT on the Base Sepolia testnet.",
  openGraph: {
    title: "Runereum",
    description: "Create AI agent personas, chat with them, and mint an agent NFT on the Base Sepolia testnet.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${audiowide.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}