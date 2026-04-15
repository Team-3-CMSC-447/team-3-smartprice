import { ProductWithLatestPrice } from "@/libs/database/dao/productViewedHistory";

// Prevent pre-rendering (was getting an error)
export const dynamic = 'force-dynamic';

// Component to display a single product
function Product(product: ProductWithLatestPrice) {
  return (
    <div>
      <img src={product.thumbnail_url} alt={product.name} width={200} />
      <div>Name: {product.name}</div>
      <div>Price: ${product.latest_price}</div>
      <div>Rating: {product.review_score ?? 0} from {product.reviews ?? 0} reviews</div>
      <div>Seller: {product.retailer}</div>
      <div>Link: <a href={product.product_link}>View</a></div>
      <div>Viewed: {new Date(product.viewed_at).toLocaleString()}</div>
    </div>
  );
}

// Page to display user's viewed product history
export default async function HistoryPage() {
  // TODO: Get user_id from session/authentication, currently using 1 as placeholder
  const user_id = 1;

  // Get history from API with user ID
  const res = await fetch(`http://localhost:3000/api/history?user_id=${user_id}`);
  let products: ProductWithLatestPrice[] = [];

  // Check that output from API is valid
  try {
    const json = await res.json();
    if (Array.isArray(json)) products = json;
  } catch (err) {
    console.error("Error getting history:", err);
  }
  // Display history products or message if no products exist in history
  return (
    <div>
      <h1>Your Recently Viewed Products</h1>
      {products.length === 0 ? (
        <p>No products viewed yet.</p>
      ) : (
        products.map(product => (
          <Product key={product.id} {...product} />
        ))
      )}
    </div>
  );
}