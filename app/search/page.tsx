import Loading, {
  AddToCartButton,
  type AddToCartActionResult,
} from "./loading";
import { ProductAndLatestPrice } from "@/libs/api/search";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { addItemToUserCart } from "@/libs/database/dao/carts";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import styles from "./page.module.css";

export async function addToCartFromSearch(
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

//Add query string on product URLs so when clicking on back to search arrow, it will show products searched before
function buildSearchReturnQuery(p: {
  query: string;
  sortBy: string;
  minPrice: string;
  maxPrice: string;
  minRating: string;
  maxRating: string;
}): string {
  return new URLSearchParams({
    query: p.query,
    sortBy: p.sortBy,
    minPrice: p.minPrice,
    maxPrice: p.maxPrice,
    minRating: p.minRating,
    maxRating: p.maxRating,
  }).toString();
}

// Represents a single product from the API
function Product(props: ProductAndLatestPrice & { searchReturnQuery: string }) {
  const { searchReturnQuery, ...product } = props;
  const productHref =
    searchReturnQuery.length > 0
      ? `/product/${product.id}?${searchReturnQuery}`
      : `/product/${product.id}`;

  return (
    <article className={styles.card}>
      <Link href={productHref} className={styles.imageLink}>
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
        <div className={styles.cardActions}>
          <AddToCartButton
            addAction={addToCartFromSearch.bind(null, product.id)}
            wrapperClassName={styles.cartActionCol}
            buttonClassName={`cartUiBtn ${styles.cardBtn}`}
          />
        </div>
      </div>
    </article>
  );
}

// Actually renders the page with results from the API
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = (params.query as string) || "";
  const minPrice = (params.minPrice as string) || "";
  const maxPrice = (params.maxPrice as string) || "";
  const minRating = (params.minRating as string) || "";
  const maxRating = (params.maxRating as string) || "";
  // Default sorting algorithm
  const filter = (params.sortBy as string) || "price-low-to-high";

  // Set up API request
  const url = new URL("http://localhost:3000/api/search");
  url.searchParams.set("q", query);
  url.searchParams.set("filter", filter);
  url.searchParams.set("minPrice", minPrice);
  url.searchParams.set("maxPrice", maxPrice);
  url.searchParams.set("minRating", minRating);
  url.searchParams.set("maxRating", maxRating);

  // Make an API request
  const res = await fetch(url.toString());
  let items: ProductAndLatestPrice[] = [];

  // Check if parsing API results was successful
  try {
    const json = await res.json();
    if (Array.isArray(json)) items = json;
    else console.warn("Warning:", json);
  } catch (err) {
    console.error("Error:", err);
  }

  return (
    <div className={styles.main}>
      <div className={styles.inner}>
        <Suspense fallback={<Loading />}>
          <h1 className={styles.pageTitle}>
            {query ? (
              <>
                Results for{" "}
                <span className={styles.queryHighlight}>{query}</span>
              </>
            ) : (
              "Search results"
            )}
          </h1>

          <div className={styles.toolbar}>
            <form method="get" className={styles.form}>
              <input type="hidden" name="query" value={query} />

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="search-sort">
                    Sort by
                  </label>
                  <select
                    id="search-sort"
                    name="sortBy"
                    className={styles.select}
                    defaultValue={filter}
                  >
                    <option value="price-low-to-high">
                      Price — low to high
                    </option>
                    <option value="price-high-to-low">
                      Price — high to low
                    </option>
                    <option value="ratings-high-to-low">
                      Rating — high to low
                    </option>
                    <option value="ratings-best">Rating — best</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>Price range</span>
                  <div className={styles.rangeGroup}>
                    <input
                      type="number"
                      name="minPrice"
                      placeholder="Min"
                      className={styles.inputNum}
                      defaultValue={minPrice}
                      aria-label="Minimum price"
                    />
                    <span className={styles.rangeSep}>—</span>
                    <input
                      type="number"
                      name="maxPrice"
                      placeholder="Max"
                      className={styles.inputNum}
                      defaultValue={maxPrice}
                      aria-label="Maximum price"
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>Rating range</span>
                  <div className={styles.rangeGroup}>
                    <input
                      type="number"
                      name="minRating"
                      placeholder="Min"
                      className={styles.inputNum}
                      defaultValue={minRating}
                      aria-label="Minimum rating"
                    />
                    <span className={styles.rangeSep}>—</span>
                    <input
                      type="number"
                      name="maxRating"
                      placeholder="Max"
                      className={styles.inputNum}
                      defaultValue={maxRating}
                      aria-label="Maximum rating"
                    />
                  </div>
                </div>

                <button type="submit" className={styles.applyBtn}>
                  Apply filters
                </button>
              </div>
            </form>
          </div>

          {items.length === 0 ? (
            <p className={styles.empty}>
              No products found. Try different keywords or adjust filters.
            </p>
          ) : (
            <ul className={styles.grid}>
              {items.map((item) => (
                <li key={item.id}>
                  <Product
                    {...item}
                    searchReturnQuery={buildSearchReturnQuery({
                      query,
                      sortBy: filter,
                      minPrice,
                      maxPrice,
                      minRating,
                      maxRating,
                    })}
                  />
                </li>
              ))}
            </ul>
          )}
        </Suspense>
      </div>
    </div>
  );
}
