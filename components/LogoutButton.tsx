'use client'

import { signOut } from "next-auth/react";

/**
 * Used by the client to sign out, then redirect to homepage.
 */
export function LogoutButton() {
  return (
    <button type="button" className="navBtn" onClick={
      async () => {
        await signOut({ callbackUrl: "/" });
      }
    }>Log Out</button>
  );
}
