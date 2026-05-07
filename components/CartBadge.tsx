"use client"
import { useState, useEffect } from "react";
import Link from "next/link";

export default function CartBadge() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCartCount();
  }, []);

  async function fetchCartCount() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart");
      if (res.ok) {
        const data = await res.json();
        if (data?.cart?.items) {
          setCount(data.cart.items.length);
        }
      }
    } catch (err) {
    }
    setLoading(false);
  }

  if (loading) {
    return null;
  }

  return (
    <Link href="/cart" style={{ position: "relative", display: "inline-block" }}>
      <button style={{ padding: "0.5rem 1rem" }}>
        🛒 Cart
        {count > 0 && (
          <span
            style={{
              position: "absolute",
              top: "-8px",
              right: "-8px",
              backgroundColor: "#ef4444",
              color: "white",
              borderRadius: "50%",
              width: "24px",
              height: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "12px",
              fontWeight: "bold",
            }}
          >
            {count}
          </span>
        )}
      </button>
    </Link>
  );
}
