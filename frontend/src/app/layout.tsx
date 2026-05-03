import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BF2 Digital Twin — Blast Furnace Intelligence",
  description: "Decision automation system for blast furnace operations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="h-full bg-bg-primary text-text-primary">{children}</body>
    </html>
  );
}
