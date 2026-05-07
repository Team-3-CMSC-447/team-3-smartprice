"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CartItem from "@/components/CartItem";
import Link from "next/link";

interface CartItemData {
  id: number;
  product_id: number;
  product_name: string;
  product_price: number;
  product_thumbnail: string;
  retailer: string;
  created_at: string;
}

interface CartData {
  user_id: number;
  items: CartItemData[];
}

interface SessionData {
  user?: {
    id: number;
  };
}

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [removingItems, setRemovingItems] = useState<Set<number>>(new Set());
  const [session, setSession] = useState<SessionData | null>(null);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const response = await fetch('/api/session');
      const data = await response.json();

      if (data.user) {
        setSession(data);
        fetchCart();
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error("Error checking session:", error);
      router.push('/login');
    }
  };

  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart');
      const data = await response.json();

      if (data.success) {
        setCart(data.cart);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (cartItemId: number) => {
    setRemovingItems(prev => new Set(prev).add(cartItemId));

    try {
      const response = await fetch('/api/cart', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartItemId })
      });

      const data = await response.json();

      if (data.success) {
        setCart(prev => prev ? {
          ...prev,
          items: prev.items.filter(item => item.id !== cartItemId)
        } : null);
      }
    } catch (error) {
      console.error("Error removing item:", error);
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(cartItemId);
        return newSet;
      });
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return null;
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      <h1>Shopping Cart</h1>

      {!cart || cart.items.length === 0 ? (
        <div>
          <p>Your cart is empty.</p>
          <Link href="/search">
            <button style={{ padding: "0.5rem 1rem", marginTop: "1rem" }}>
              Continue Shopping
            </button>
          </Link>
        </div>
      ) : (
        <div>
          <p>Total items: {cart.items.length}</p>

          {cart.items.map(item => (
            <CartItem
              key={item.id}
              cartItemId={item.id}
              productName={item.product_name}
              productPrice={item.product_price}
              productThumbnail={item.product_thumbnail}
              retailer={item.retailer}
              onRemove={handleRemove}
              isLoading={removingItems.has(item.id)}
            />
          ))}

          <div style={{ marginTop: "2rem", display: "flex", gap: "1rem" }}>
            <Link href="/search">
              <button style={{ padding: "0.5rem 1rem" }}>
                Continue Shopping
              </button>
            </Link>
            <button
              style={{ padding: "0.5rem 1rem", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "4px" }}
              disabled
            >
              Checkout (Coming Soon)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
