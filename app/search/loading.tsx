"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import styles from "./page.module.css";

export type AddToCartActionResult =
  | { ok: false; loginRequired: true }
  | { ok: true; alreadyInCart: boolean };

type AddToCartButtonProps = {
  addAction: () => Promise<AddToCartActionResult>;
  wrapperClassName: string;
  buttonClassName: string;
};

type DialogKind = null | "login" | "duplicate" | "success";

export function AddToCartButton({
  addAction,
  wrapperClassName,
  buttonClassName,
}: AddToCartButtonProps) {
  const [pending, startTransition] = useTransition();
  const [dialogKind, setDialogKind] = useState<DialogKind>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (dialogKind) {
      if (!el.open) el.showModal();
    } else if (el.open) {
      el.close();
    }
  }, [dialogKind]);

  return (
    <div className={wrapperClassName}>
      <button
        type="button"
        className={buttonClassName}
        disabled={pending}
        onClick={() => {
          setDialogKind(null);
          startTransition(async () => {
            const result = await addAction();
            if (!result.ok && result.loginRequired) {
              setDialogKind("login");
              return;
            }
            if (result.ok && result.alreadyInCart) {
              setDialogKind("duplicate");
              return;
            }
            if (result.ok && !result.alreadyInCart) {
              setDialogKind("success");
              return;
            }
            setDialogKind(null);
          });
        }}
      >
        Add to Cart
      </button>

      <dialog
        ref={dialogRef}
        className={styles.addToCartDialog}
        onClose={() => setDialogKind(null)}
      >
        <div className={styles.addToCartDialogPanel}>
          {dialogKind === "login" ? (
            <>
              <p className={styles.addToCartDialogMessage}>
                Please <Link href="/login">log in</Link> first to add items to
                your cart.
              </p>
              <div className={styles.addToCartDialogActions}>
                <button
                  type="button"
                  className={styles.addToCartDialogBtnClose}
                  onClick={() => dialogRef.current?.close()}
                >
                  Close
                </button>
                <Link href="/login" className={styles.addToCartDialogBtnPrimary}>
                  Go to login
                </Link>
              </div>
            </>
          ) : null}
          {dialogKind === "duplicate" ? (
            <>
              <p className={styles.addToCartDialogMessage}>
                The item is already in cart.
              </p>
              <div className={styles.addToCartDialogActions}>
                <button
                  type="button"
                  className={styles.addToCartDialogBtnClose}
                  onClick={() => dialogRef.current?.close()}
                >
                  Close
                </button>
              </div>
            </>
          ) : null}
          {dialogKind === "success" ? (
            <>
              <p className={styles.addToCartDialogMessage}>
                Item added to your cart.
              </p>
              <div className={styles.addToCartDialogActions}>
                <button
                  type="button"
                  className={styles.addToCartDialogBtnClose}
                  onClick={() => dialogRef.current?.close()}
                >
                  Close
                </button>
                <Link href="/cart" className={styles.addToCartDialogBtnPrimary}>
                  View cart
                </Link>
              </div>
            </>
          ) : null}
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
