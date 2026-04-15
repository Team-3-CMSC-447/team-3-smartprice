/**
 * Configures IronSession and exposes session types for use throughout the app
 */
import { SessionOptions } from "iron-session";

export const sessionOptions: SessionOptions = {
  cookieName: "smartprice_session",
  password: process.env.SESSION_SECRET!, // Must be 32+ chars
  cookieOptions: {
    //secure: process.env.NODE_ENV === "production", // not sure if our final will be behind HTTPS so disabling for now
    httpOnly: true,
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

// Store user ID in session data
export interface SessionData {
  user?: {
    id: number;
  };
}