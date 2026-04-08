/*
This is the page setup for the login page. 
List of functions:
    - grabs username and password
    - verifies username and password
    - accept or deny entry
*/

/*"use client";

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import styles from "./page.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  // Collect user input
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Verify credential
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    // Failure to log in
    if (!res.ok) {
      setError("Failed to login");
      return;
    }

    router.push("/");
}
    // Page setup
    return (
        <div className={styles.main}>
            <div className={styles.box}>
                <form onSubmit={handleLogin}>
                    <div className={styles.spacing}>
                        <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className={styles.input}/>
                    </div>
                    <div className={styles.spacing}>
                        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={styles.input}/>
                    </div>
                    <button type="submit" className={styles.submit}>
                        Sign In
                    </button>
                    {error && (
                        <p className={styles.error}>
                            {error}
                        </p>
                    )}
                    <div>
                        <p>
                            <Link href="/register" style={{ color: 'DodgerBlue', textDecoration: 'underline' }}>
                            Sign up
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
  );
}*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "./page.module.css";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const success = await login(username, password);

    if (success) {
      router.push("/");
    } else {
      setError("Invalid username or password");
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  return (
    <div className={styles.main}>
      <div className={styles.box}>
        <form onSubmit={handleLogin}>
          <h2>Sign In</h2>
          <div className={styles.spacing}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={styles.input}
            />
          </div>
          <div className={styles.spacing}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.input}
            />
          </div>
          <button type="submit" className={styles.submit}>
            Sign In
          </button>
          {error && <p className={styles.error}>{error}</p>}
          <div style={{ marginTop: "10px" }}>
            <button
              type="button"
              onClick={handleGoogleLogin}
              className={styles.submit}
              style={{ backgroundColor: "#4285F4" }}
            >
              Sign in with Google
            </button>
          </div>
          <div>
            <p>
              <Link href="/register" style={{ color: "DodgerBlue", textDecoration: "underline" }}>
                Sign up
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
