import "@fontsource-variable/mona-sans/wdth.css";
import "./globals.css";

import type { Metadata, Viewport } from "next";

const title = "Rory Gudka, software engineer";
const description =
  "Software engineer building products end to end: NimbleDesk, a low-latency remote desktop, Kaiwa, a language app, and Surfboard, a board management platform.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.rorygudka.com"),
  title: { default: title, template: "%s | Rory Gudka" },
  description,
  openGraph: { title, description, url: "/", siteName: "Rory Gudka", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e4e7ea", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
