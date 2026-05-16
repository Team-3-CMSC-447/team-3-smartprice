'use client'

/**
 * Used by the client to hit /api/logout, then redirect to homepage.
 */
export function LogoutButton() {
  return (
    <button type="button" className="navBtn" onClick={
      async () => {
        await fetch("/api/logout");
        window.location.href = "/"
      }
    }>Log Out</button>
  );
}
