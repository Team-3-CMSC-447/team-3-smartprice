"use client";

interface CartItemProps {
  cartItemId: number;
  productName: string;
  productPrice: number;
  productThumbnail: string;
  retailer: string;
  onRemove: (cartItemId: number) => void;
  isLoading: boolean;
}

export default function CartItem({
  cartItemId,
  productName,
  productPrice,
  productThumbnail,
  retailer,
  onRemove,
  isLoading
}: CartItemProps) {
  return (
    <div style={{ border: "1px solid #ccc", padding: "1rem", marginBottom: "1rem", borderRadius: "8px" }}>
      <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
        <img src={productThumbnail} alt={productName} width={100} height={100} style={{ objectFit: "contain" }} />
        <div style={{ flex: 1 }}>
          <h3>{productName}</h3>
          <p>Price: ${productPrice?.toFixed(2) || "N/A"}</p>
          <p>Seller: {retailer}</p>
        </div>
        <button
          onClick={() => {
            if (confirm("Are you sure you want to remove this item?")) {
              onRemove(cartItemId);
            }
          }}
          disabled={isLoading}
          style={{ padding: "0.5rem 1rem", backgroundColor: "#dc2626", color: "white", border: "none", borderRadius: "4px", cursor: isLoading ? "not-allowed" : "pointer" }}
        >
          {isLoading ? "Removing..." : "Remove"}
        </button>
      </div>
    </div>
  );
}
