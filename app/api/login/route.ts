import { getUserByUsername, verifyUsernamePassword } from "@/libs/database/dao/users";
import { NextResponse } from "next/server";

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

    // TODO: Session logic should be called here to actually log in the account
    // Then the returned session ID will be set as a cookie in the response.

    return NextResponse.json({}, {status: 200});

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ success: true });
    const session = await getIronSession(req, res, sessionOptions);
    session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    };
    await session.save();

    return res;

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}