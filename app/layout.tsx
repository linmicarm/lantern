// app/layout.tsx
// Root layout. Imports the global stylesheet ONCE here so every page inherits
// the soft-girl-engineer system. Fonts are loaded via the @import in
// globals.css, so nothing else is needed here.

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lantern",
  description:
    "A multilingual home for niche hobby groups and small creative communities.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
