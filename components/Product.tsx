"use client";

import { ProductAndLatestPrice } from "@/libs/api/search";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Product(product: ProductAndLatestPrice) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleAddToCart = async () => {
        setIsLoading(true);
        setMessage("");

        try {
            const response = await fetch('/api/session');
            const sessionData = await response.json();

            if (!sessionData.user) {
                router.push('/login');
                return;
            }

            const cartResponse = await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId: product.id })
            });

            const data = await cartResponse.json();

            if (data.success) {
                setMessage("Added to cart!");
                setTimeout(() => setMessage(""), 3000);
            } else {
                setMessage(`Error: ${data.error}`);
            }
        } catch (error) {
            setMessage("Error adding to cart");
        } finally {
            setIsLoading(false);
        }
    };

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
            <button onClick={handleAddToCart} disabled={isLoading}>
                {isLoading ? "Adding..." : "Add to Cart"}
            </button>
            {message && <div style={{ marginTop: "0.5rem", color: message.includes("Error") ? "red" : "green" }}>{message}</div>}
        </div>
    );
}
