import { SessionData, sessionOptions } from "@/libs/auth/session";
import { getUserByUsername, verifyUsernamePassword } from "@/libs/database/dao/users";
import { getIronSession } from "iron-session";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * This API endpoint handles logging in with a username and password.
 * @param username The username
 * @param password The password (in plaintext, don't worry we can use HTTPS)
 * @returns A 200 and a session ID cookie if successful.
 */
export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    // If a field is missing
    if (!username || !password) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    // Check if the username is in use
    const user = getUserByUsername(username);
    if (!user) {
      return NextResponse.json(
        { error: 'That account doesn\'t exist.' },
        { status: 400 }
      );
    }

    // Check if the password is correct
    if(!verifyUsernamePassword(username, password)) {
      return NextResponse.json(
        { error: 'Wrong password!' },
        { status: 403 }
      );
    }

    // Create a session for the user
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    // Set the user ID
    session.user = {id: user.id};
    await session.save();

    // Then the returned session ID will be set as a cookie in the response.
    return NextResponse.json({ success: true });

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
