import { ProductAndLatestPrice } from "@/libs/api/search";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import {
  Cart,
  CartItem,
  getUserCart,
  clearCart,
  deleteItemFromUserCart,
} from "@/libs/database/dao/carts";
import { getProductAndPriceById } from "@/libs/database/dao/products";
import { getUserById, User } from "@/libs/database/dao/users";
import { getIronSession } from "iron-session";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import styles from "./page.module.css";

function CartItemRow(cartItem: CartItem) {
  const product: ProductAndLatestPrice | null = getProductAndPriceById(
    cartItem.product_id,
  );
  if (product == null) {
    return (
      <div className={styles.missing}>Product is not stored in database</div>
    );
  }
  return (
    <div className={styles.itemCard}>
      <Link href={`/product/${product.id}`} className={styles.imageLink}>
        <img
          src={product.thumbnail_url}
          alt={product.name}
          className={styles.thumb}
          width={200}
          height={200}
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
      </div>
      <div className={styles.itemActions}>
        <button
          type="button"
          className="cartUiBtn"
          onClick={async () => {
            "use server";
            deleteItemFromUserCart(cartItem.id);
            revalidatePath("/", "layout");
          }}
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default async function Page() {
  // Check if the user is currently logged in.
  const session = await getIronSession<SessionData>(
    await cookies(),
    sessionOptions,
  );
  const userId = session.user?.id;
  const user: User | null = userId ? getUserById(userId) : null;
  // If not logged in, redirect to homepage
  if (!user) {
    redirect("/");
  }

  const cart: Cart | null = getUserCart(user.id);
  const isCartEmpty = !cart || cart.items.length < 1;

  return (
    <div className={styles.main}>
      <div className={styles.inner}>
        <header style={{ textAlign: "center", width: "100%" }}>
          <h1 className={styles.pageTitle}>
            Your <span className={styles.titleAccent}>cart</span>
          </h1>
          <div className={styles.divider} aria-hidden />
        </header>

        {!isCartEmpty ? (
          <div className={styles.actionBar}>
            <button
              type="button"
              className="cartUiBtn"
              onClick={async () => {
                "use server";
                clearCart(user.id);
                revalidatePath("/", "layout");
              }}
            >
              Clear cart
            </button>
            <Link
              href="/checkout"
              className={`cartUiBtn ${styles.checkoutLink}`}
            >
              Checkout
            </Link>
          </div>
        ) : null}

        {!isCartEmpty ? (
          <ul className={styles.items}>
            {cart!.items.map((item) => (
              <li key={item.id}>
                <CartItemRow {...item} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>Your cart is empty</h2>
            <p className={styles.emptyHint}>
              Search for products on the{" "}
              <Link href="/" className={styles.emptyLink}>
                home page
              </Link>{" "}
              and add items from results.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
