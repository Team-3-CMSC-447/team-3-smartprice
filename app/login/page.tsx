<<<<<<< HEAD
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
=======
/*
This is the page setup for the login page. 
List of functions:
    - grabs username and password
    - verifies username and password
    - accept or deny entry
*/

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
>>>>>>> 6869caa135c8151a2acecaec5e2b0550451c4010

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  // Collect user input
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

<<<<<<< HEAD
  // Verify credential
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (true) {
      setError("Your username or password is incorrect");
      return;
    }

    router.push("/");
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "horizontal",
        alignItems: "center",
        height: "100vh",
        maxWidth: "350px",
        padding: "1rem",
        margin: "0 auto",
      }}
    >
      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ width: "100%", padding: "0.5rem" }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", padding: "0.5rem" }}
          />
        </div>
        <button
          type="submit"
          style={{ width: "300px", padding: "0.5rem 1rem" }}
        >
          Sign In
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
    </div>
  );
}
=======
    // Verify credential
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()

        const res = await fetch("/api/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({username, password})
        })

        // Failure to log in
        if (!res.ok) {
            setError("Failed to login")
            return
        }

        // Redirect to homepage
        router.push("/")
    }

    // Page setup
    return (
        <div style={{
            display: 'flex', 
            justifyContent: 'horizontal', 
            alignItems: 'center', 
            height: '100vh', 
            maxWidth: '350px', 
            padding: '1rem', 
            margin: '0 auto'}}>
            <form onSubmit={handleLogin}>
                <div style={{marginBottom: '1rem'}}>
                    <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} style={{width: '100%', padding: '0.5rem'}}/>
                </div>
                <div style={{marginBottom: '1rem'}}>
                    <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{width: '100%', padding: '0.5rem'}}/>
                </div>
                <button type="submit" style={{width: '300px', padding: '0.5rem 1rem'}}>
                    Sign In
                </button>
                {error && (
                    <p style={{color: "red"}}>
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
    )
}
>>>>>>> 6869caa135c8151a2acecaec5e2b0550451c4010
