import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { SessionData, sessionOptions } from "@/libs/auth/session";

/**
 * Sent by the client when they ask to logout (close a session)
 * Takes no parameters
 */
export async function GET(req: Request) {
  const res = NextResponse.json({ success: true });
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  session.destroy();
  return res;
}