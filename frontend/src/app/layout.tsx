import type { Metadata } from "next";
import "./globals.css";
import { DocumentStateProvider } from "@/components/document-state";

export const metadata: Metadata = {
  title: "SARAL AI | Document intelligence for everyone",
  description: "A multilingual document intelligence platform for clearer access to information.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><DocumentStateProvider>{children}</DocumentStateProvider></body></html>;
}
