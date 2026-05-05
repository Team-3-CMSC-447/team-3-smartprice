"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export function LoginNav() {
  const { user, logout } = useAuth();

  if (user) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span>Welcome, {user.name}</span>
        <button onClick={logout} style={{ height: "40px", width: "80px" }}>
          Logout
        </button>
      </div>
    );
  }

  return (
    <>
      <Link href="/login">
        <button style={{ height: "40px", width: "80px" }}>Log In</button>
      </Link>
      <Link href="/register">
        <button style={{ height: "40px", width: "80px" }}>Register</button>
      </Link>
    </>
  );
}