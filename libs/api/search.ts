/**
 * This orchestrator will handle searching and caching products and queries.
 */

import { createOrUpdateSearchQuery, deleteCachedSearchResults, getCachedQueryIdIfAny, getCachedSearchResults, insertCachedSearchResults, isCacheHit } from "../database/dao/apiCache";
import { Product } from "../database/dao/products";
import { getShoppingResults } from "./serpapi";

export const MAX_CACHE_LIFESPAN = 259200; // 3 days in seconds

// A type for the product metadata and just the latest price point. For use in rendering and filtering
export interface ProductAndLatestPrice extends Product {
  latest_price: number;
}

/**
 * Performs a search without any filtering.
 * 
 * 1. Upon a search, check if a non-stale cached result exists, and serve it.
 * 2. If no non-stale cached result exists, makes a new API request to get fresh data.
 * 
 * @param query The raw search query (not normalized)
 * 
 * @returns A list of products, not guaranteed to be in any order. For use in the `filter` service.
 */
export async function searchUnfiltered(query: string): Promise<ProductAndLatestPrice[]> {
  // Normalize the query
  const normalizedQuery = query.toLowerCase().trim();

  // If already cached and not stale, cache hit
  let queryId = getCachedQueryIdIfAny(normalizedQuery);
  if (queryId && isCacheHit(queryId, MAX_CACHE_LIFESPAN)) {
    console.log(`[Cache HIT] Query: "${normalizedQuery}"`);
    // Return cached data
    return getCachedSearchResults(queryId);
  }

  console.log(`[Cache MISS] Query: "${normalizedQuery}" - Making API call...`);

  // Perform an API request using the normalized query
  // Process the response and store data as products in our DB.
  const products = await getShoppingResults(normalizedQuery);
  const productIds: number[] = products.map((product: ProductAndLatestPrice) => (product.id));

  // Create a cache for this search query, if needed
  queryId = createOrUpdateSearchQuery(normalizedQuery);

  // Before adding any new search results to cache, delete existing relationships
  if (!deleteCachedSearchResults(queryId)) {
    throw new Error("Failed to invalidate old cached search results!");
  }

  // Add new search results to the cache
  if (!insertCachedSearchResults(queryId, productIds)) {
    throw new Error("Failed to cache search results!");
  }

  return products;
}