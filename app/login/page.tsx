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
import styles from "./page.module.css";

export default function LoginPage() {
    const router = useRouter()
    const [error, setError] = useState('')

    // Collect user input
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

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
    )
}