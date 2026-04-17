'use client'

/**
 * Used by the client to hit /api/logout, then redirect to homepage.
 */
export function LogoutButton() {
  return (
    <button style={{ height: "40px", width: "80px" }} onClick={
      async () => {
        await fetch("/api/logout");
        window.location.href = "/"
      }
    }>Log Out</button>
  );
}
