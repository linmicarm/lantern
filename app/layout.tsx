// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: { default: "Lantern", template: "%s · Lantern" },
  description:
    "A multilingual home for niche hobby groups and small creative communities.",
  openGraph: {
    title: "Lantern",
    description:
      "A multilingual home for niche hobby groups and small creative communities.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
