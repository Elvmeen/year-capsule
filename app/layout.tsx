import type { Metadata } from "next";
import "./globals.css";

const description = "My 2026 in code, sealed on Solana mainnet by Ciniki, the agent I built, and signed by my own wallet. Verify it in your browser.";

export const metadata: Metadata = {
  metadataBase: new URL("https://year-capsule.vercel.app"),
  title: "Year Capsule 2026",
  description,
  openGraph: { title: "Year Capsule: my 2026, sealed on Solana", description, url: "/", images: [{ url: "/og.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: "Year Capsule: my 2026, sealed on Solana", description, images: ["/og.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
