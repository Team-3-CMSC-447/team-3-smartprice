import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { SessionData, sessionOptions } from "@/libs/auth/session";

/**
 * Sent by the client or for debugging purposes.
 * Returns the session data about the logged-in user (if any)
 * Takes no parameters
 */
export async function GET(req: Request) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);

  if (session.user) {
    return NextResponse.json({ user: session.user });
  }

  return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
}