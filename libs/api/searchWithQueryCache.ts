/**
 * The three outcomes described:
 * (a) No cache row → API, then store
 * (b) Cache fresh → return DB snapshot
 * (c) Cache stale → API, then replace
 */

import { MAX_CACHE_LIFESPAN, type ProductAndLatestPrice } from "./search";
import { getShoppingResults } from "./serpapi";
import {
  findCachedQueryId,
  getCachedSearchProductsWithLatestPrices,
  isCachedSearchFresh,
  recordSearchQueryRefresh,
  replaceQuerySearchResults,
} from "../database/dao/searchQueryCache";

/**
 * normalizeSearchQuery: Standardizes query strings for consistent cache keys
 * Converts to lowercase and trims whitespace
 */
export function normalizeSearchQuery(query: string): string {
  return query.toLowerCase().trim();
}

/**
 *  (a) No cache row → API, then store query timestamp + product links.
 *  (b) Cache row + age &lt; max → return DB snapshot (latest prices from history).
 *  (c) Cache row + age ≥ max → API, then replace timestamp + links.
 */
export async function searchUnfilteredWithQueryCache(
  query: string,
  maxAgeSeconds: number = MAX_CACHE_LIFESPAN, // 7 days
): Promise<ProductAndLatestPrice[]> {
  // 1. Check if the query is already cached
  const normalizedQuery = normalizeSearchQuery(query);
  // 2. Check if we have a cache entry for this query
  const existingId = findCachedQueryId(normalizedQuery);

  // 3. If cache is fresh, return the snapshot
  if (existingId !== null && isCachedSearchFresh(existingId, maxAgeSeconds)) {
    return getCachedSearchProductsWithLatestPrices(
      existingId,
    ) as ProductAndLatestPrice[];
  }
  // 4. If cache is stale, make a new API call and store the results
  const products = await getShoppingResults(normalizedQuery);
  const productIds = products.map((p) => p.id);
  // 5. Store the new results in the cache
  const queryId = recordSearchQueryRefresh(normalizedQuery);
  // 6. Replace the old results with the new ones
  const replaced = replaceQuerySearchResults(queryId, productIds);
  if (!replaced) {
    throw new Error("Failed to persist search cache after API call");
  }

  return products;
}
