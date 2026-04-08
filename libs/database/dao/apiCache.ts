import { db } from "../database";
import type { Product } from "./products";

// Tables structure:
// search_queries: stores normalized query strings with created_at timestamp
// query_search_results: joins search_queries to products (many-to-many)
// products & product_prices: store product data and price history

/** Product row plus the latest known price (for display / filtering). */
export type CachedProductWithLatestPrice = Product & { latest_price: number };

/**
 * Calculates how old a cache entry is in seconds.
 * Age of the cache row in whole seconds (0 = just created). Null if the id does not exist.
 */
export function getSearchCacheAgeSeconds(queryId: number): number | null {
  const stmt = db.prepare(`
    SELECT (julianday('now') - julianday(created_at)) * 86400 AS age_seconds
    FROM search_queries WHERE id = ?
  `);
  const row = stmt.get(queryId) as { age_seconds: number } | undefined;
  if (!row) return null;
  return Math.floor(row.age_seconds);
}

/**
 * Returns true if cache is still valid (age < maxAgeSeconds).
 * Returns false if query doesn't exist OR age >= maxAgeSeconds.
 */
export function isCachedSearchFresh(
  queryId: number,
  maxAgeSeconds: number,
): boolean {
  const age = getSearchCacheAgeSeconds(queryId);
  if (age === null) return false;
  return age < maxAgeSeconds;
}

/**
 * Creates a new cache entry OR updates existing one.
 * Uses SQLite's ON CONFLICT to handle duplicates:
 * - If query doesn't exist: INSERT new row with current timestamp
 * - If query exists: UPDATE created_at to current timestamp
 * Returns the query's ID (existing or new)
 */
export function recordSearchQueryRefresh(normalizedQuery: string): number {
  const upsert = db.prepare(`
    INSERT INTO search_queries (query) VALUES (?)
    ON CONFLICT(query) DO UPDATE SET created_at = CURRENT_TIMESTAMP
  `);
  upsert.run(normalizedQuery);
  const row = db
    .prepare(`SELECT id FROM search_queries WHERE query = ?`)
    .get(normalizedQuery) as { id: number };
  return row.id;
}

/** Removes all product links for this query. Call before inserting a new snapshot to avoid duplicates. */
export function clearQuerySearchResults(queryId: number): void {
  db.prepare(`DELETE FROM query_search_results WHERE query_id = ?`).run(queryId);
}

/**
 * Inserts product associations for a query.
 * Uses a transaction to batch insert many product IDs efficiently.
 */
export function insertQuerySearchResults(
  queryId: number,
  productIds: number[],
): void {
  const insert = db.prepare(
    `INSERT INTO query_search_results (query_id, product_id) VALUES (?, ?)`,
  );
  const runMany = db.transaction((ids: number[]) => {
    for (const productId of ids) {
      insert.run(queryId, productId);
    }
  });
  runMany(productIds);
}

/**
 * Replaces old results with new ones.
 * Returns true on success, false on error.
 */
export function replaceQuerySearchResults(
  queryId: number,
  productIds: number[],
): boolean {
  try {
    const tx = db.transaction((qid: number, ids: number[]) => {
      clearQuerySearchResults(qid);
      insertQuerySearchResults(qid, ids);
    });
    tx(queryId, productIds);
    return true;
  } catch {
    return false;
  }
}

/** Loads products linked to the query with latest price from `product_prices` (most recent row). */
export function getCachedSearchProductsWithLatestPrices(
  queryId: number,
): CachedProductWithLatestPrice[] {
  const stmt = db.prepare(`
    SELECT
      p.id,
      p.name,
      p.retailer,
      p.product_code,
      p.product_code_type,
      p.review_score,
      p.reviews,
      p.product_link,
      p.thumbnail_url,
      p.created_at,
      COALESCE(
        (
          SELECT pp.price
          FROM product_prices pp
          WHERE pp.product_id = p.id
          ORDER BY pp.created_at DESC, pp.id DESC
          LIMIT 1
        ),
        0
      ) AS latest_price
    FROM products p
    INNER JOIN query_search_results qsr ON qsr.product_id = p.id
    WHERE qsr.query_id = ?
    ORDER BY p.id ASC
  `);
  return stmt.all(queryId) as CachedProductWithLatestPrice[];
}

/**
 * Checks if the query has been cached before. Doesn't care about staleness
 *
 * @param query The already normalized query.
 *
 * @returns The query ID if exists, null otherwise.
 */
export function getCachedQueryIdIfAny(query: string): number | null {
  const stmt = db.prepare(`SELECT id FROM search_queries WHERE query = ?`);
  const result = stmt.get(query) as { id: number } | undefined;
  if (!result) return null;
  return result.id;
}

/** Same as {@link getCachedQueryIdIfAny} — kept for callers that used the old `searchQueryCache` name. */
export function findCachedQueryId(normalizedQuery: string): number | null {
  return getCachedQueryIdIfAny(normalizedQuery);
}

/**
 * Essentially checks if the cache exists and is useful (hit), or must be created/updated (miss).
 *
 * @param maxLifespan The maximum acceptable lifespan of cached data before it's considered stale. In seconds.
 *
 * @returns True if the query has been cached AND is not stale. If false, the cache must be updated.
 */
export function isCacheHit(queryId: number, maxLifespan: number): boolean {
  const stmt = db.prepare(
    `SELECT (julianday('now') - julianday(created_at)) * 86400 as age_seconds FROM search_queries WHERE id = ?`
  );
  const result = stmt.get(queryId) as { age_seconds: number } | undefined;
  if (!result) return false;
  const ageInSeconds = Math.floor(result.age_seconds);
  return ageInSeconds < maxLifespan;
}

/**
 * Caches a search query phrase, or updates the cache timestamp if it exists already.
 * If a cache entry already exists, assumes it was stale and overwrites it.
 *
 * Note that this doesn't associate/update any products with the query.
 *
 * @param query The already normalized query.
 *
 * @returns The ID of the search query, from database.
 */
export function createOrUpdateSearchQuery(query: string): number {
  return recordSearchQueryRefresh(query);
}

/**
 * Gets all the cached products associated with a search query, and their latest prices.
 *
 * @returns Products linked to this query, with latest price from `product_prices`.
 */
export function getCachedSearchResults(
  queryId: number
): CachedProductWithLatestPrice[] {
  return getCachedSearchProductsWithLatestPrices(queryId);
}

/**
 * Deletes all relationships between products (search results) and the given search query phrase.
 * This should be invoked before adding any new relationships, to clean up potentially stale/unrelated products.
 *
 * @returns True if successful, false otherwise.
 */
export function deleteCachedSearchResults(queryId: number): boolean {
  try {
    clearQuerySearchResults(queryId);
    return true;
  } catch {
    return false;
  }
}

/**
 * Inserts relationships between all the given products and one search query.
 * Please delete any existing relationships before calling this.
 *
 * @param productIds A list of product IDs to associate with the search query
 *
 * @returns True if successful, false otherwise.
 */
export function insertCachedSearchResults(
  queryId: number,
  productIds: number[]
): boolean {
  try {
    insertQuerySearchResults(queryId, productIds);
    return true;
  } catch {
    return false;
  }
}
