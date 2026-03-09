<<<<<<< HEAD
"use client";
=======
/*
This is the page setup for the registration page. 
List of functions:
    - grabs first, last, email, username, and password
    - adds new entry to the database while combining first + last name
*/

'use client'
>>>>>>> 6869caa135c8151a2acecaec5e2b0550451c4010

import { useState } from "react";
import { useRouter } from "next/navigation";

<<<<<<< HEAD
// Start of debug --------------------
interface testUser {
  username: string;
  password: string;
}

const newUser: testUser = {
  username: "Alex",
  password: "123abc",
};
// End of debug ----------------------

=======
>>>>>>> 6869caa135c8151a2acecaec5e2b0550451c4010
export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

<<<<<<< HEAD
  // Collect user input
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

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
          Hell naw
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
    </div>
  );
}
=======
    // Collect user input
    const [firstname, setFirstname] = useState('')
    const [lastname, setLastname] = useState('')
    const [email, setEmail] = useState('')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    // Handle registration
    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        
        // If all fields are missing, deny registration
        if (!firstname || !lastname || !email || !username || !password) {
            setError("One or more fields are empty")
            return
        }

        // Try storing credentials into database
        const name = `${firstname} ${lastname}`
        const res = await fetch("/api/register", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({email, username, password, name})
        })

        // Registration failure
        if (!res.ok) {
            setError("Registration failed")
            return
        }

        // Redirect to login page
        router.push("/login")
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
            <form onSubmit={handleRegister}>
                <div style={{marginBottom: '1rem'}}>
                    <input type="text" placeholder="First name" value={firstname} onChange={(e) => setFirstname(e.target.value)} style={{width: '100%', padding: '0.5rem'}}/>
                </div>
                <div style={{marginBottom: '1rem'}}>
                    <input type="text" placeholder="Last name" value={lastname} onChange={(e) => setLastname(e.target.value)} style={{width: '100%', padding: '0.5rem'}}/>
                </div>
                <div style={{marginBottom: '1rem'}}>
                    <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{width: '100%', padding: '0.5rem'}}/>
                </div>
                <div style={{marginBottom: '1rem'}}>
                    <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} style={{width: '100%', padding: '0.5rem'}}/>
                </div>
                <div style={{marginBottom: '1rem'}}>
                    <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{width: '100%', padding: '0.5rem'}}/>
                </div>
                <button type="submit" style={{width: '300px', padding: '0.5rem 1rem'}}>
                    Sign up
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
>>>>>>> 6869caa135c8151a2acecaec5e2b0550451c4010
