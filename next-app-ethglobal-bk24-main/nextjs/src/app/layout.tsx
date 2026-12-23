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
  title: "Runereum | Bitcoin Rune AI Agent",
  description: "Bitcoin Rune AI Agent",
  keywords: ["Bitcoin", "Rune", "AI", "Blockchain", "DeFi"],
  openGraph: {
    title: "Runereum",
    description: "Bitcoin Rune EVM AI Agent",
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