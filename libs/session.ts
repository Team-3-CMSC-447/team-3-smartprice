import { IronSessionOptions } from "iron-session";

export const sessionOptions: IronSessionOptions = {
  cookieName: "smartprice_session",
  password: process.env.SESSION_SECRET!, // Must be 32+ chars
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

// Extend IronSessionData to include user
declare module "iron-session" {
  interface IronSessionData {
    user?: {
      id: number;
      username: string;
      email: string;
      name: string;
    };
  }
}
