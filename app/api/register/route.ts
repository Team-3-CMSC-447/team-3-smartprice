import { createUser, getUserByUsername } from "@/libs/database/dao/users";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { getIronSession } from "iron-session";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * This API endpoint handles registering a new user.
 * @param email The email address
 * @param username The new username
 * @param password The new password (in plaintext, don't worry we can use HTTPS)
 * @returns A 200 and the new account's data if successful.
 */
export async function POST(req: Request) {
  try {
    const { email, username, password, name } = await req.json();

    // If a field is missing
    if (!email || !username || !password || !name) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    // Usernames must be unique. Check if the username is taken.
    if (getUserByUsername(username)) {
      return NextResponse.json(
        { error: 'That username is taken.' },
        { status: 400 }
      );
    }

    // TODO: Enforce name limits, email regex, password minimums, etc. before calling create user!

    // At this point, all inputs should be sanitized!
    const user = createUser(email, username, password, name);
    
    // If failed for whatever reason, like violating a uniqueness constraint
    if(!user) {
      return NextResponse.json(
        {error: 'Failed to create user, no further information.'},
        {status: 500}
      );
    }

    // Create a session for the newly registered user
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    session.user = { id: user.id };
    await session.save();

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
    });

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}