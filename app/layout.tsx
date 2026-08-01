import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elite Flyer",
  description:
    "A touch-first rubberhose airplane obstacle-course game from Lobster Labz.",
  other: {
    "codex-preview": "development",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
