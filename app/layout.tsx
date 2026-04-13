import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SmartPrice - Team 3",
  description: "A cost-saving app that helps you compare products by price.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <div style={{ backgroundColor: "aquamarine", display: "flex", justifyContent: "right" }}>
          <Link href="/">
            <button style={{ height: "40px", width: "80px" }}>Home</button>
          </Link>
          <Link href="/login">
            <button style={{ height: "40px", width: "80px" }}>Log In</button>
          </Link>
          <Link href="/register">
            <button style={{ height: "40px", width: "80px" }}>Register</button>
          </Link>
          <Link href="/cart">
            <button style={{ height: "40px", width: "80px" }}>Cart</button>
          </Link>
        </div>
        {children}
      </body>
    </html>
  );
}
