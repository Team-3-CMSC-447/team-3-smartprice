import { SessionData, sessionOptions } from "@/libs/auth/session";
import { Cart, deleteItemFromUserCart, getUserCart } from "@/libs/database/dao/carts";
import { getProductAndPriceById } from "@/libs/database/dao/products";
import { getUserById, User } from "@/libs/database/dao/users";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import styles from "./page.module.css";

function CheckoutEntry({
  product_id,
  cart_item_id,
}: {
  product_id: number;
  cart_item_id: number;
}) {
  const product = getProductAndPriceById(product_id);
  if (!product) {
    return (
      <div className={styles.missing}>
        This product is no longer available in the database.
      </div>
    );
  }
  return (
    <article className={styles.entryCard}>
      <h2 className={styles.entryTitle}>{product.name}</h2>
      <div className={styles.entryRow}>
        <p className={styles.price}>${product.latest_price}</p>
        <a
          href={product.product_link}
          className={styles.external}
          target="_blank"
          rel="noopener noreferrer"
        >
          Purchase from {product.retailer}
        </a>
        <div className={styles.entryActions}>
          <button
            type="button"
            className="cartUiBtn"
            onClick={async () => {
              "use server";
              deleteItemFromUserCart(cart_item_id);
              revalidatePath("/", "layout");
            }}
          >
            ✔ Confirm purchase
          </button>
        </div>
      </div>
    </article>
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
    if(!user) {
        redirect('/');
    }

  const cart: Cart | null = getUserCart(user.id);
  const isCartEmpty = !cart || cart.items.length < 1;

  return (
    <div className={styles.main}>
      <div className={styles.inner}>
        <header style={{ textAlign: "center", width: "100%" }}>
          <h1 className={styles.pageTitle}>
            Finish your{" "}
            <span className={styles.titleAccent}>checkout</span>
          </h1>
          <div className={styles.divider} aria-hidden />
        </header>

        <div className={styles.intro}>
          <p className={styles.lead}>
            Complete each purchase on the retailer&apos;s site, then return here
            and mark the item as done when you&apos;re finished.
          </p>
          <Link href="/cart" className={styles.backLink}>
            ← Back to cart
          </Link>
        </div>

        {!isCartEmpty ? (
          <div className={styles.entries}>
            {cart!.items.map((item) => (
              <CheckoutEntry
                key={item.id}
                product_id={item.product_id}
                cart_item_id={item.id}
              />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>You&apos;re all set</h2>
            <p className={styles.emptyLead}>
              Your cart has no items left to check out.
            </p>
            <Link href="/" className={styles.homeLink}>
              Return home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
