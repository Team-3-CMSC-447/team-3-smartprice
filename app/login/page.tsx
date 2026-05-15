"use client";

import { useState } from "react";
import Link from "next/link";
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

export default function LoginPage() {
  const [error, setError] = useState("");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      setError("Failed to login");
      return;
    }

    window.location.href = "/";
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
              <p className={styles.kicker}>Member access</p>
              <h1 className={styles.title}>
                Welcome <span className={styles.titleAccent}>back</span>
              </h1>
              <div className={styles.divider} aria-hidden />
              <p className={styles.subtitle}>
                Sign in to compare prices, save items, and pick up where you
                left off.
              </p>
            </header>

            <form className={styles.form} onSubmit={handleLogin}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="login-username">
                  Username
                </label>
                <div className={styles.inputShell}>
                  <span className={styles.inputIcon}>
                    <IconUser className={styles.iconSvg} />
                  </span>
                  <input
                    id="login-username"
                    type="text"
                    name="username"
                    autoComplete="username"
                    placeholder="Your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="login-password">
                  Password
                </label>
                <div className={styles.inputShell}>
                  <span className={styles.inputIcon}>
                    <IconLock className={styles.iconSvg} />
                  </span>
                  <input
                    id="login-password"
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>
              <button type="submit" className={styles.submit}>
                <span className={styles.submitLabel}>Sign In</span>
              </button>
              {error ? <p className={styles.error}>{error}</p> : null}
            </form>

            <footer className={styles.footer}>
              <p className={styles.footerMuted}>New to SmartPrice?</p>
              <Link href="/register" className={styles.signupLink}>
                Create an account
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
