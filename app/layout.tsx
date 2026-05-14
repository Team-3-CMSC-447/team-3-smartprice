import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { getUserById, User } from "@/libs/database/dao/users";
import { getUserCart } from "@/libs/database/dao/carts";
import { LogoutButton } from "@/components/LogoutButton";
import { Providers } from "@/components/Providers";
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
  // Check if the user is currently logged in.
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  let user: User | null = userId ? getUserById(userId) : null;
  const cartItemCount =
    userId != null ? (getUserCart(userId)?.items.length ?? 0) : 0;

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Providers>
          <header className="appHeader">
            <div className="navInner">
              {
                // If logged in, then user exists so greet them and show user controls
                user ? (
                  <>
                    <p className="navWelcome">Welcome, {user.name}</p>
                    <Link href="/history" className="navBtn">
                      History
                    </Link>
                    <Link
                      href="/cart"
                      className="navBtn navCartLink"
                      aria-label={
                        cartItemCount > 0
                          ? `Your cart, ${cartItemCount} ${cartItemCount === 1 ? "item" : "items"}`
                          : "Your cart"
                      }
                    >
                      Your Cart
                      {cartItemCount > 0 ? (
                        <span className="navCartBadge">
                          {cartItemCount > 99 ? "99+" : cartItemCount}
                        </span>
                      ) : null}
                    </Link>
                    <LogoutButton />
                  </>
                ) : (
                  // Else if not logged in, show login/register buttons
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
        </Providers>
      </body>
    </html>
  );
}
