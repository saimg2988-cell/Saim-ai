import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SAIM AI", description: "AI creative studio owned by SAIM" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
  }
  