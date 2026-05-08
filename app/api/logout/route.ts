import { NextResponse } from "next/server";

/**
 * Sent by the client when they ask to logout (close a session)
 * Takes no parameters
 */
export async function GET() {
  const response = NextResponse.redirect(new URL("/api/auth/signout", process.env.NEXTAUTH_URL));
  return response;
}
