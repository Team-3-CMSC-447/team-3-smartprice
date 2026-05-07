import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { cookies } from "next/headers";

/**
 * Sent by the client when they ask to logout (close a session)
 * Takes no parameters
 */
export async function GET() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  session.destroy();
  return NextResponse.json({ success: true });
}