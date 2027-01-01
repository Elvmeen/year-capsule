import type { Metadata } from "next";
import "./globals.css";

const description = "A 2026 GitHub activity recap for Aminu Muhammad, based on verified public records from Elvmeen.";

export const metadata: Metadata = {
  metadataBase: new URL("https://elvmeen-year-capsule.vercel.app"),
  title: "Aminu Muhammad · Year Capsule 2026",
  description,
  openGraph: { title: "Aminu Muhammad · Year Capsule 2026", description, type: "website" },
  twitter: { card: "summary", title: "Aminu Muhammad · Year Capsule 2026", description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
