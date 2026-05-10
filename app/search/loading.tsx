"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import styles from "./page.module.css";

type SearchAddToCartButtonProps = {
  addAction: () => Promise<
    | { ok: true }
    | { ok: false; loginRequired: true }
  >;
  wrapperClassName: string;
  buttonClassName: string;
};

export function SearchAddToCartButton({
  addAction,
  wrapperClassName,
  buttonClassName,
}: SearchAddToCartButtonProps) {
  const [pending, startTransition] = useTransition();
  const [needsLogin, setNeedsLogin] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (needsLogin) {
      if (!el.open) el.showModal();
    } else if (el.open) {
      el.close();
    }
  }, [needsLogin]);

  return (
    <div className={wrapperClassName}>
      <button
        type="button"
        className={buttonClassName}
        disabled={pending}
        onClick={() => {
          setNeedsLogin(false);
          startTransition(async () => {
            const result = await addAction();
            if (result.ok) {
              setNeedsLogin(false);
            } else if (result.loginRequired) {
              setNeedsLogin(true);
            }
          });
        }}
      >
        Add to Cart
      </button>

      <dialog
        ref={dialogRef}
        className={styles.cartLoginDialog}
        onClose={() => setNeedsLogin(false)}
      >
        <div className={styles.cartLoginDialogPanel}>
          <p className={styles.cartLoginDialogMessage}>
            Please <Link href="/login">log in</Link> first to add items to your
            cart.
          </p>
          <div className={styles.cartLoginDialogActions}>
            <button
              type="button"
              className={styles.cartLoginDialogBtnClose}
              onClick={() => dialogRef.current?.close()}
            >
              Close
            </button>
            <Link href="/login" className={styles.cartLoginDialogBtnPrimary}>
              Go to login
            </Link>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export default function Loading() {
  return (
    <div className={styles.loaderContainer}>
      <span className={styles.loader} />
    </div>
  );
}
