import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SARAL AI | Document intelligence for everyone",
  description: "A multilingual document intelligence platform for clearer access to information.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
