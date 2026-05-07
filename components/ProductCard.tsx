"use client"
import Link from "next/link";
import { useState } from "react";
import { ProductAndLatestPrice } from "@/libs/api/search";
import { useToast } from "./Toast";

type Props = ProductAndLatestPrice;

export default function ProductCard(product: Props) {
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  async function handleAdd() {
    setLoading(true);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    setLoading(false);
    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }
    const data = await res.json();
    if (data?.success) {
      addToast("Added to cart", "success");
      return;
    }
    addToast(data?.error || "Unable to add to cart", "error");
  }

  return (
    <div>
      <Link href={`/product/${product.id}`}>
        <img src={product.thumbnail_url} alt={product.name} width={200} />
      </Link>
      <div>Name: {product.name}</div>
      <div>Price: ${product.latest_price}</div>
      <div>Rating: {product.review_score ?? 0} from {product.reviews ?? 0} reviews</div>
      <div>Seller: {product.retailer}</div>
      <div>Link: <a href={product.product_link}>View From Original Website</a></div>
      <div>Position: {product.id}</div>
      <button onClick={handleAdd} disabled={loading}>
        {loading ? "Adding..." : "Add to Cart"}
      </button>
    </div>
  );
}
