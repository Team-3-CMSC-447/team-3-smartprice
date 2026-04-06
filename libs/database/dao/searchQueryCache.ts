// Tables structure:
// search_queries: stores normalized query strings with created_at timestamp
// query_search_results: joins search_queries to products (many-to-many)
// products & product_prices: store product data and price history

import { db } from "../database";
import type { Product } from "./products";

/** Product row plus the latest known price (for display / filtering). */
export type CachedProductWithLatestPrice = Product & { latest_price: number };

/**
 * findCachedQueryId: Checks if a normalized query already has a cache entry
 * Returns the internal ID or null if not found
 */
export function findCachedQueryId(normalizedQuery: string): number | null {
  const stmt = db.prepare(`SELECT id FROM search_queries WHERE query = ?`);
  const row = stmt.get(normalizedQuery) as { id: number } | undefined;
  return row?.id ?? null;
}

/**
 * getSearchCacheAgeSeconds: Calculates how old a cache entry is in seconds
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
 * isCachedSearchFresh: Returns true if cache is still valid (age < maxAgeSeconds)
 * Returns false if query doesn't exist OR age >= maxAgeSeconds
 */
export function isCachedSearchFresh(
  queryId: number,
  maxAgeSeconds: number
): boolean {
  const age = getSearchCacheAgeSeconds(queryId);
  if (age === null) return false;
  return age < maxAgeSeconds;
}

/**
 * recordSearchQueryRefresh: Creates a new cache entry OR updates existing one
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
  // Fetch and return the ID
  const row = db
    .prepare(`SELECT id FROM search_queries WHERE query = ?`)
    .get(normalizedQuery) as {
    id: number;
  };
  return row.id;
}

/**
 * Removes all product links for this query. Call before inserting a new snapshot to avoid duplicates.
 */
export function clearQuerySearchResults(queryId: number): void {
  db.prepare(`DELETE FROM query_search_results WHERE query_id = ?`).run(
    queryId
  );
}

/**
 * insertQuerySearchResults: Inserts product associations for a query
 * Uses a transaction to batch insert many product IDs efficiently
 */
export function insertQuerySearchResults(
  queryId: number,
  productIds: number[]
): void {
  const insert = db.prepare(
    `INSERT INTO query_search_results (query_id, product_id) VALUES (?, ?)`
  );
  const runMany = db.transaction((ids: number[]) => {
    for (const productId of ids) {
      insert.run(queryId, productId);
    }
  });
  runMany(productIds);
}

/**
 * replaceQuerySearchResults: swap of old results with new ones
 * Returns true on success, false on error
 */
export function replaceQuerySearchResults(
  queryId: number,
  productIds: number[]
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

/**
 * Loads products linked to the query with latest price from `product_prices` (most recent row).
 */
export function getCachedSearchProductsWithLatestPrices(
  queryId: number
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
  const rows = stmt.all(queryId) as CachedProductWithLatestPrice[];
  return rows;
}
