/*
This is the page setup for the registration page. 
List of functions:
    - grabs first, last, email, username, and password
    - adds new entry to the database while combining first + last name
*/

"use client";

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from "./page.module.css";

export default function RegisterPage() {
    const router = useRouter()
    const [error, setError] = useState('')

  // Collect user input
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Handle registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // If all fields are missing, deny registration
    if (!firstname || !lastname || !email || !username || !password) {
      setError("One or more fields are empty");
      return;
    }

    // Try storing credentials into database
    const name = `${firstname} ${lastname}`;
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password, name }),
    });

    // Registration failure
    if (!res.ok) {
      setError("Registration failed");
      return;
    }

    // Page setup
    return (
        <div className={styles.main}>
            <div className={styles.box}>
                <form onSubmit={handleRegister}>
                    <div className={styles.spacing}>
                        <input type="text" placeholder="First name" value={firstname} onChange={(e) => setFirstname(e.target.value)} className={styles.input}/>
                    </div>
                    <div className={styles.spacing}>
                        <input type="text" placeholder="Last name" value={lastname} onChange={(e) => setLastname(e.target.value)} className={styles.input}/>
                    </div>
                    <div className={styles.spacing}>
                        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={styles.input}/>
                    </div>
                    <div className={styles.spacing}>
                        <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className={styles.input}/>
                    </div>
                    <div className={styles.spacing}>
                        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={styles.input}/>
                    </div>
                    <button type="submit" className={styles.submit}>
                        Sign up
                    </button>
                    {error && (
                        <p className={styles.error}>
                            {error}
                        </p>
                    )}
                </form>
            </div>
        </div>
        <button
          type="submit"
          style={{ width: "300px", padding: "0.5rem 1rem" }}
        >
          Sign up
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
    </div>
  );
}
