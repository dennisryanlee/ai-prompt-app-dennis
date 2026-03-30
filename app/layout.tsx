import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Prompt App",
  description: "Simple AI-integrated web app",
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