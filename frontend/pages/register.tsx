/* Registration page. Reads user credentials and submits them to the backend to create a new account. Redirects to login page on success. */
import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, passwordHash: password }),
    });
    if (res.ok) {
      router.push('/login');
    } else {
      alert('Registration failed');
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <h2>Register</h2>
        <label>
          Username:
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <br />
        <label>
          Password:
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <br />
        <button type="submit">Sign Up</button>
      </form>

      <hr />

      <button
        type="button"
        onClick={() => {
          const oauthUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:4000';
          window.location.href = `${oauthUrl}/api/auth/google`;
        }}
      >
        Sign in with Google
      </button>
    </>
  );
}