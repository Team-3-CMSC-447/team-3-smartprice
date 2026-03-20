/*Login page. Reads user credentials and authenticates them. Submits a request to the backend. Logs the user in if credentials are valid.*/
import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, passwordHash: password }),
    });
    if (res.ok) {
      router.push('/');
    } else {
      alert('Login failed');
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <h2>Login</h2>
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
        <button type="submit">Sign In</button>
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
    </div>
  );
}