import { SessionData, sessionOptions } from "@/libs/auth/session";
import { getIronSession } from "iron-session";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { cookies } from "next/headers";
import { getUserById, User } from "@/libs/database/dao/users";
import { LogoutButton } from "@/components/LogoutButton";
import { ToastProvider } from "@/components/Toast";
import CartBadge from "@/components/CartBadge";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getIronSession<SessionData>(
    await cookies(),
    sessionOptions,
  );
  const userId = session.user?.id;
  let user: User | null = userId ? getUserById(userId) : null;

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ToastProvider>
          <header className="appHeader">
            <div className="navInner">
              {
                user ? (
                  <>
                    <p className="navWelcome">Welcome, {user.name}</p>
                    <Link href="/history" className="navBtn">
                      History
                    </Link>
                    <CartBadge />
                    <LogoutButton />
                  </>
                ) : (
                  <>
                    <Link href="/login" className="navBtn">
                      Log In
                    </Link>
                    <Link href="/register" className="navBtn">
                      Register
                    </Link>
                  </>
                )
              }
              <Link href="/" className="navBtn">
                Home
              </Link>
            </div>
          </header>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
