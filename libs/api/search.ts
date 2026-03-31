/**
 * This orchestrator will handle searching and caching products and queries.
 */

import { getCachedQueryIdIfAny, getCachedSearchResults, isCacheStale } from "../database/dao/apiCache";
import { getShoppingResults, processResults } from "./serpapi";

export const MAX_CACHE_LIFESPAN = 604800; // in seconds

/**
 * Performs a search without any filtering.
 * 
 * 1. Upon a search, check if a non-stale cached result exists, and serve it.
 * 2. If no non-stale cached result exists, makes a new API request to get fresh data.
 * 
 * @param query The raw search query (not normalized)
 * 
 * @returns A list of product IDs, not guaranteed to be in any order. For use in the `filter` service.
 */
export async function searchUnfiltered(query: string): Promise<number[]> {
  // Normalize the query
  const normalizedQuery = query.toLowerCase().trim();

  // If already cached and not stale, cache hit
  const queryId = getCachedQueryIdIfAny(normalizedQuery);
  if (queryId && isCacheStale(queryId, MAX_CACHE_LIFESPAN)) {
    // Return cached data
    return getCachedSearchResults(queryId);
  }

  // Perform an API request using the normalized query
  const results = await getShoppingResults(normalizedQuery);

  // Process the response and store data as products in our DB.
  const products = processResults(results);

  // TODO: Implement

  return [];
}