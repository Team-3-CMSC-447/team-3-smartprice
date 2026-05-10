import {
  AddToCartButton,
  type AddToCartActionResult,
} from "@/app/search/loading";
import PriceChart from "@/components/PriceChart";
import {
  getCompleteProductPriceHistory,
  getProductAndPriceById,
  ProductPriceEntry,
} from "@/libs/database/dao/products";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { addItemToUserCart } from "@/libs/database/dao/carts";
import { addProductView } from "@/libs/database/dao/productViewedHistory";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import styles from "./page.module.css";

const SEARCH_RETURN_KEYS = [
  "query",
  "sortBy",
  "minPrice",
  "maxPrice",
  "minRating",
  "maxRating",
] as const;

async function addToCartFromProductPage(
  productId: number,
): Promise<AddToCartActionResult> {
  "use server";

  const session = await getIronSession<SessionData>(
    await cookies(),
    sessionOptions,
  );
  const uid = session.user?.id;
  if (!uid) {
    return { ok: false, loginRequired: true };
  }

  const outcome = addItemToUserCart(uid, productId);
  if (!outcome) {
    return { ok: true, alreadyInCart: false };
  }
  if (!outcome.alreadyInCart) {
    revalidatePath("/", "layout");
  }
  return { ok: true, alreadyInCart: outcome.alreadyInCart };
}

function backToSearchHref(
  sp: Record<string, string | string[] | undefined>,
): string {
  const back = new URLSearchParams();
  for (const key of SEARCH_RETURN_KEYS) {
    const raw = sp[key];
    if (raw === undefined) continue;
    const val = Array.isArray(raw) ? raw[0] : raw;
    if (val !== undefined) back.set(key, String(val));
  }
  const qs = back.toString();
  return qs ? `/search?${qs}` : "/search";
}

/**
 * Route that shows additional information about the product
 */
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ product_id: number }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const id = (await params).product_id;
  const sp = await searchParams;
  const searchBackHref = backToSearchHref(sp);

  const product = getProductAndPriceById(id);

  if (product == null) {
    return (
      <div className={styles.main}>
        <div className={styles.notFound}>
          <h1 className={styles.notFoundTitle}>Product not found</h1>
          <p className={styles.notFoundText}>
            This product may have been removed or the link is invalid.
          </p>
          <Link href={searchBackHref} className={styles.notFoundLink}>
            Back to search
          </Link>
        </div>
      </div>
    );
  }

  const priceHistory = getCompleteProductPriceHistory(
    product.id,
  ) as ProductPriceEntry[];

  // Get user's ID
  const session = await getIronSession<SessionData>(
    await cookies(),
    sessionOptions,
  );
  const userId = session.user?.id;

  // If ID is valid then add the product to their history
  if (userId) {
    addProductView(userId, product.id);
  }

  return (
    <div className={styles.main}>
      <div className={styles.inner}>
        <div className={styles.backRow}>
          <Link href={searchBackHref} className={styles.backLink}>
            ← Back to search
          </Link>
        </div>

        <div className={styles.grid}>
          <div className={styles.shell}>
            <div className={styles.card}>
              <div className={styles.imageWrap}>
                <img
                  src={product.thumbnail_url}
                  alt={product.name}
                  width={400}
                  height={400}
                  className={styles.image}
                />
              </div>
            </div>
          </div>

          <div className={styles.shell}>
            <div className={styles.card}>
              <div className={styles.body}>
                <h1 className={styles.title}>{product.name}</h1>
                <p className={styles.price}>${product.latest_price}</p>
                <p className={styles.meta}>
                  Rating:{" "}
                  {product.review_score === undefined
                    ? "N/A"
                    : product.review_score}{" "}
                  ·{" "}
                  {product.reviews === undefined
                    ? "N/A"
                    : `${product.reviews} reviews`}
                </p>
                <p className={styles.retailer}>{product.retailer}</p>
                <a
                  href={product.product_link}
                  className={styles.external}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on retailer site →
                </a>
                <AddToCartButton
                  addAction={addToCartFromProductPage.bind(null, product.id)}
                  wrapperClassName={styles.actions}
                  buttonClassName="cartUiBtn"
                />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.chartCard}>
          <h2 className={styles.chartTitle}>Price history</h2>
          <div className={styles.chartInner}>
            <PriceChart history={priceHistory} />
          </div>
        </div>
      </div>
    </div>
  );
}
