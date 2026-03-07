'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

// Start of debug --------------------
interface testUser {
    username: string
    password: string
}

const newUser: testUser = {
    username: 'Alex',
    password: '123abc'
}
// End of debug ----------------------

export default function LoginPage() {
    const router = useRouter()
    const [error, setError] = useState('')

    // Collect user input
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    // Verify credential
    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault()

        if (true) {
            setError("Your username or password is incorrect")
            return
        }

        router.push("/")
    }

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
                    <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{width: '100%', padding: '0.5rem'}}
                />
                </div>
                <div style={{marginBottom: '1rem'}}>
                    <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{width: '100%', padding: '0.5rem'}}
                />
                </div>
                <button type="submit" style={{width: '300px', padding: '0.5rem 1rem'}}>
                    Hell naw
                </button>
                {error && (
                    <p style={{color: "red"}}>
                        {error}
                    </p>
                )}
            </form>
        </div>
    )
}