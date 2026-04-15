import { SessionData, sessionOptions } from "@/libs/auth/session";
import { getIronSession } from "iron-session";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { cookies } from "next/headers";
import { getUserById, User } from "@/libs/database/dao/users";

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
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  const userId = session.user?.id;
  let user: User | null = userId ? getUserById(userId) : null;

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
         <div style={{ backgroundColor: "aquamarine", display: "flex",justifyContent: "right"}}>
                {
                  // If logged in, then user exists so greet them and show user controls
                  user ? 
                  (
                    <>
                      <p style={{ paddingRight: '10px'}}>
                        Welcome, {user.name}
                      </p>
                      <Link href="/history">
                        <button style={{ height: "40px", width: "80px" }}>History</button>
                      </Link>
                      <Link href="/logout">
                        <button style={{ height: "40px", width: "80px" }}>Log Out</button>
                      </Link>
                    </>
                  )
                  // Else if not logged in, show login/register buttons
                  :(
                    <>
                      <Link href="/login">
                        <button style={{ height: "40px", width: "80px" }}>Log In</button>
                      </Link>
                      <Link href="/register">
                        <button style={{ height: "40px", width: "80px" }}>Register</button>
                      </Link>
                    </>
                  )
                }

        
              </div>
        {children}
      </body>
    </html>
  );
}
