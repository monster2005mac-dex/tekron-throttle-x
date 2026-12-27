import type { Metadata } from "next";
import { Press_Start_2P, Orbitron, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
});

const displayFont = Orbitron({
  subsets: ["latin"],
  variable: "--font-display",
});

const monoFont = Share_Tech_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Tekron 3.0 — Throttle X",
  description: "Throttle X arena gate entry, telemetry & live scoreboard.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pixelFont.variable} ${displayFont.variable} ${monoFont.variable}`}>
      <body className="antialiased min-h-screen bg-[#09061a] text-[#f3f0ff] font-terminal">
        {children}
      </body>
    </html>
  );
}
