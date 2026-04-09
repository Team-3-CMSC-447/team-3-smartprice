import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { LoginNav } from "@/components/LoginNav";
import { SessionProvider } from "next-auth/react";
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
        <SessionProvider>
          <AuthProvider>
            <div style={{ backgroundColor: "aquamarine", display: "flex", justifyContent: "right" }}>
              <LoginNav />
            </div>
            {children}
          </AuthProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
