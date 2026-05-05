"use client"
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "./Toast";

type Props = {
  cartItemId: number;
  productId: number;
  name: string;
  latest_price: number;
  review_score: number;
  reviews: number;
  retailer: string;
  product_link: string;
  thumbnail_url: string;
};

export default function CartItem(props: Props) {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();
  const { addToast } = useToast();

  async function handleRemove() {
    setLoading(true);
    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cartItemId: props.cartItemId }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data?.error || "Unable to remove", "error");
      return;
    }
    addToast("Removed from cart", "success");
    setShowConfirm(false);
    router.refresh();
  }

  return (
    <div style={{ border: "1px solid #ccc", padding: "1rem", marginBottom: "1rem", borderRadius: "4px" }}>
      <Link href={`/product/${props.productId}`}>
        <img src={props.thumbnail_url} alt={props.name} width={200} />
      </Link>
      <div>Name: {props.name}</div>
      <div>Price: ${props.latest_price}</div>
      <div>Rating: {props.review_score ?? 0} from {props.reviews ?? 0} reviews</div>
      <div>Seller: {props.retailer}</div>
      <div>Link: <a href={props.product_link}>View From Original Website</a></div>
      <div style={{ marginTop: "0.5rem" }}>
        {!showConfirm ? (
          <button onClick={() => setShowConfirm(true)} disabled={loading}>
            Remove
          </button>
        ) : (
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button onClick={handleRemove} disabled={loading} style={{ backgroundColor: "#ef4444", color: "white" }}>
              {loading ? "Removing..." : "Confirm Remove"}
            </button>
            <button onClick={() => setShowConfirm(false)} disabled={loading}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

