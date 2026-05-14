"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { SmartPriceLogo } from "@/components/SmartPriceLogo";
import styles from "./page.module.css";

function IconUser({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

function IconMail({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="2.5"
        y="4.5"
        width="19"
        height="15"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="m3 7 9 6 9-6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconLock({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="3"
        y="11"
        width="18"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function RegisterPage() {
  const [error, setError] = useState("");

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!firstname || !lastname || !email || !username || !password) {
      setError("One or more fields are empty");
      return;
    }

    const name = `${firstname} ${lastname}`;
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password, name }),
    });

    if (!res.ok) {
      setError("Registration failed");
      return;
    }

    window.location.href = "/login";
  };

  return (
    <div className={styles.main}>
      <div className={styles.shell}>
        <div className={styles.box}>
          <div className={styles.inner}>
            <div className={styles.logoEnter}>
              <div className={styles.logoWrap}>
                <SmartPriceLogo className={styles.logoWordmark} />
              </div>
            </div>

            <header className={styles.header}>
              <p className={styles.kicker}>Join SmartPrice</p>
              <h1 className={styles.title}>
                Create your <span className={styles.titleAccent}>account</span>
              </h1>
              <div className={styles.divider} aria-hidden />
              <p className={styles.subtitle}>
                One account to search, compare, and track the prices you care
                about.
              </p>
            </header>

            <form className={styles.form} onSubmit={handleRegister}>
              <div className={styles.nameRow}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="register-firstname">
                    First name
                  </label>
                  <div className={styles.inputShell}>
                    <span className={styles.inputIcon}>
                      <IconUser className={styles.iconSvg} />
                    </span>
                    <input
                      id="register-firstname"
                      type="text"
                      name="given-name"
                      autoComplete="given-name"
                      placeholder="First name"
                      value={firstname}
                      onChange={(e) => setFirstname(e.target.value)}
                      className={styles.input}
                    />
                  </div>
                </div>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="register-lastname">
                    Last name
                  </label>
                  <div className={styles.inputShell}>
                    <span className={styles.inputIcon}>
                      <IconUser className={styles.iconSvg} />
                    </span>
                    <input
                      id="register-lastname"
                      type="text"
                      name="family-name"
                      autoComplete="family-name"
                      placeholder="Last name"
                      value={lastname}
                      onChange={(e) => setLastname(e.target.value)}
                      className={styles.input}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="register-email">
                  Email
                </label>
                <div className={styles.inputShell}>
                  <span className={styles.inputIcon}>
                    <IconMail className={styles.iconSvg} />
                  </span>
                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="register-username">
                  Username
                </label>
                <div className={styles.inputShell}>
                  <span className={styles.inputIcon}>
                    <IconUser className={styles.iconSvg} />
                  </span>
                  <input
                    id="register-username"
                    type="text"
                    name="username"
                    autoComplete="username"
                    placeholder="Choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="register-password">
                  Password
                </label>
                <div className={styles.inputShell}>
                  <span className={styles.inputIcon}>
                    <IconLock className={styles.iconSvg} />
                  </span>
                  <input
                    id="register-password"
                    type="password"
                    name="new-password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>
              <button type="submit" className={styles.submit}>
                <span className={styles.submitLabel}>Sign up</span>
              </button>
              {error ? <p className={styles.error}>{error}</p> : null}

              <div className={styles.dividerOr} aria-hidden>
                <span className={styles.dividerOrLine} />
                <span className={styles.dividerOrText}>or</span>
                <span className={styles.dividerOrLine} />
              </div>

              <button
                type="button"
                className={styles.googleBtn}
                onClick={() => signIn("google", { callbackUrl: "/" })}
              >
                <svg className={styles.googleIcon} viewBox="0 0 24 24" aria-hidden>
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Sign up with Google
              </button>
            </form>

            <footer className={styles.footer}>
              <p className={styles.footerMuted}>Already have an account?</p>
              <Link href="/login" className={styles.signInLink}>
                Sign in
              </Link>
            </footer>
          </div>
        </div>
      </div>

      <p className={styles.backHome}>
        <Link href="/" className={styles.backHomeLink}>
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
