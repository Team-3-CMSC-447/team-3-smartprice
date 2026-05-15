import {
  ProductWithLatestPrice,
  getRecentViewedProducts,
  deleteItemFromUserHistory,
} from "@/libs/database/dao/productViewedHistory";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { getIronSession } from "iron-session";
import Link from "next/link";
import { cookies } from "next/headers";
import { revalidatePath, refresh } from "next/cache";
import styles from "./page.module.css";
import { addItemToUserCart } from "@/libs/database/dao/carts";
import {
  AddToCartButton,
  type AddToCartActionResult,
} from "@/app/search/loading";

// Prevent pre-rendering (was getting an error)
export const dynamic = "force-dynamic";

async function addToCartFromHistory(
  productId: number,
): Promise<AddToCartActionResult> {
  "use server";

  const session = await getIronSession<SessionData>(
    await cookies(),
    sessionOptions,
  );
  const userId = session.user?.id;
  if (!userId) {
    return { ok: false, loginRequired: true };
  }

  const outcome = addItemToUserCart(userId, productId);
  if (!outcome) {
    return { ok: true, alreadyInCart: false };
  }
  if (!outcome.alreadyInCart) {
    revalidatePath("/", "layout");
  }
  return { ok: true, alreadyInCart: outcome.alreadyInCart };
}

// Represents a single product from the API
function Product(product: ProductWithLatestPrice) {
  return (
    <article className={styles.card}>
      <Link href={`/product/${product.id}`} className={styles.imageLink}>
        <img
          src={product.thumbnail_url}
          alt={product.name}
          className={styles.thumb}
          width={280}
          height={280}
        />
      </Link>
      <div className={styles.cardBody}>
        <h2 className={styles.productTitle}>{product.name}</h2>
        <p className={`${styles.meta} ${styles.price}`}>
          ${product.latest_price}
        </p>
        <p className={styles.meta}>
          Rating: {product.review_score ?? 0} · {product.reviews ?? 0} reviews
        </p>
        <p className={styles.retailer}>{product.retailer}</p>
        <a
          href={product.product_link}
          className={styles.external}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on retailer site
        </a>
        <AddToCartButton
          addAction={addToCartFromHistory.bind(null, product.id)}
          wrapperClassName={styles.cardActions}
          buttonClassName={`cartUiBtn ${styles.cardBtn}`}
        />
        <div className={styles.cardActions}>
          <button
            type="button"
            className={`cartUiBtn ${styles.cardBtn}`}
            onClick={async () => {
              "use server";
              deleteItemFromUserHistory(product.view_id);
              refresh();
            }}
          >
            Remove Item
          </button>
        </div>
      </div>
    </article>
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
    <main className={styles.main}>
      <div className={styles.inner}>
        <h1 className={styles.pageTitle}>
          Recently Viewed <span className={styles.queryHighlight}>Products</span>
        </h1>
        {products.length === 0 ? (
          <p className={styles.empty}>No products viewed yet.</p>
        ) : (
          <ul className={styles.grid}>
            {products.map((product) => (
              <li key={product.id}>
                <Product {...product} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}