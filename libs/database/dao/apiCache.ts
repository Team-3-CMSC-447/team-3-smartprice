import { ProductAndLatestPrice } from "@/libs/api/search";
import { db } from "../database";

/**
 * Checks if the query has been cached before. Doesn't care about staleness
 * 
 * @param query The already normalized query.
 * 
 * @returns The query ID if exists, null otherwise.
 */
export function getCachedQueryIdIfAny(query: string): number | null {
  const stmt = db.prepare(`SELECT id FROM search_queries WHERE query = ?`);
  const result = stmt.get(query) as any;
  // not cached
  if (!result) return null;
  return result.id;
}

/**
 * Essentially checks if the cache exists and is useful (hit), or must be created/updated (miss).
 * 
 * @param maxLifespan The maximum acceptable lifespan of cached data before it's considered stale. In seconds.
 * 
 * @returns True if the query has been cached AND is not stale. If false, the cache must be updated.
 */
export function isCacheStale(queryId: number, maxLifespan: number): boolean {
  // Compare the age of the cached entry, if any, against current time
  const stmt = db.prepare(`SELECT (julianday('now') - julianday(created_at)) * 86400 as age_seconds FROM search_queries WHERE id = ?`);
  const result = stmt.get(queryId) as any;
  // not cached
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
  // TODO: Implement
  return -1;
}

/**
 * Gets all the cached products associated with a search query, and their latest prices.
 * 
 * @returns A list of product IDs associated with this query, in no particular order.
 */
export function getCachedSearchResults(queryId: number): ProductAndLatestPrice[] {
  // TODO: Implement
  return [];
}

/**
 * Deletes all relationships between products (search results) and the given search query phrase.
 * This should be invoked before adding any new relationships, to clean up potentially stale/unrelated products.
 * 
 * @returns True if successful, false otherwise.
 */
export function deleteCachedSearchResults(queryId: number): boolean {
  // TODO: Implement
  return false;
}

/**
 * Inserts relationships between all the given products and one search query.
 * Please delete any existing relationships before calling this.
 * 
 * @param productIds A list of product IDs to associate with the search query
 * 
 * @returns True if successful, false otherwise.
 */
export function insertCachedSearchResults(queryId: number, productIds: number[]): boolean {
  // TODO: Implement
  return false;
}

// export interface CachedResult {
//   id: number;
//   search_query: string;
//   api_response: string;
//   created_at: string;
// }

// Get product data from cache if available
// function getCachedResults(query: string): any | null {
//   const stmt = db.prepare(`SELECT * FROM api_cache WHERE search_query = ?`);
//   const result = stmt.get(query);
  
//   if (!result) return null;
  
//   try {
//     const cached = result as CachedResult;
//     return JSON.parse(cached.api_response);
//   } catch (error) {
//     console.error("Failed to parse cached API response:", error);
//     return null;
//   }
// }

/**
 * Save API results to the cache
 * @param query The search query
 * @param response The API response object to cache
 * @returns The cache entry's ID (if successful), or null on failure
 */
// function saveCacheResults(query: string, response: any): number | null {
//   try {
//     const jsonResponse = JSON.stringify(response);
    
//     // Use INSERT OR REPLACE to update if query already exists
//     const stmt = db.prepare(
//       `INSERT OR REPLACE INTO api_cache (search_query, api_response) VALUES (?, ?)`
//     );
    
//     const result = stmt.run(query, jsonResponse);
    
//     if (!result) return null;
//     return result.lastInsertRowid as number;
//   } catch (error) {
//     console.error("Failed to save API cache:", error);
//     return null;
//   }
// }

/**
 * Check if a search query is already cached
 * @param query The search query to check
 * @returns true if the query is cached, false otherwise
 */
// function isCached(query: string): boolean {
//   const stmt = db.prepare(`SELECT 1 FROM api_cache WHERE search_query = ? LIMIT 1`);
//   const result = stmt.get(query);
//   return result !== undefined;
// }