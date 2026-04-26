import { ProductWithLatestPrice, getRecentViewedProducts } from "@/libs/database/dao/productViewedHistory";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { getIronSession } from "iron-session"
import Link from "next/link"
import { cookies } from "next/headers";

// Prevent pre-rendering (was getting an error)
export const dynamic = 'force-dynamic';

// Component to display a single product
function Product(product: ProductWithLatestPrice) {
  return (
    <div>
      <Link href={`/product/${product.id}`}>
        <img src={product.thumbnail_url} alt={product.name} width={200} />
      </Link>
      <div>Name: {product.name}</div>
      <div>Price: ${product.latest_price}</div>
      <div>Rating: {product.review_score ?? 0} from {product.reviews ?? 0} reviews</div>
      <div>Seller: {product.retailer}</div>
      <div>Link: <a href={product.product_link}>View</a></div>
      <div>Viewed: {new Date(product.viewed_at).toLocaleString()}</div>
      <button>Add to Cart</button>
    </div>
  );
}

// Page to display user's viewed product history
export default async function HistoryPage() {
  // Get user's ID from session
  const session = await getIronSession<SessionData> (
    await cookies(),
    sessionOptions,
  );
  const userId = session.user?.id;

  // If ID is not valid then tell user to log in
  if (!userId) {
    return (
      <div>
        <h1>Recently Viewed Products</h1>
        <p>Please <Link href="/login">log in</Link> to view your history.</p>
      </div>
    );
  }

  // Get products in user's history
  const products: ProductWithLatestPrice[] = getRecentViewedProducts(userId);

  // Display products
  return (
    <div>
      <h1>Recently Viewed Products</h1>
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