import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { AuthProvider } from "@/context/AuthContext";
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
        <AuthProvider>
          <div style={{ backgroundColor: "aquamarine", display: "flex", justifyContent: "right" }}>
            <LoginNav />
          </div>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

// Client component for auth-aware navigation
"use client";
import { useAuth } from "@/context/AuthContext";

function LoginNav() {
  const { user, logout } = useAuth();

  if (user) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span>Welcome, {user.name}</span>
        <button onClick={logout} style={{ height: "40px", width: "80px" }}>
          Logout
        </button>
      </div>
    );
  }

  return (
    <>
      <Link href="/login">
        <button style={{ height: "40px", width: "80px" }}>Log In</button>
      </Link>
      <Link href="/register">
        <button style={{ height: "40px", width: "80px" }}>Register</button>
      </Link>
    </>
  );
}
