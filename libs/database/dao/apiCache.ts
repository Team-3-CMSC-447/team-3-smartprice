import { db } from "../database";

export interface CachedResult {
  id: number;
  search_query: string;
  api_response: string; // JSON string
  created_at: string;
}

/**
 * Get cached API results for a search query
 * @param query The search query to look up in the cache
 * @returns The cached API response as a parsed object, or null if not found
 */
export function getCachedResults(query: string): any | null {
  const stmt = db.prepare(`SELECT * FROM api_cache WHERE search_query = ?`);
  const result = stmt.get(query);
  
  if (!result) return null;
  
  try {
    const cached = result as CachedResult;
    return JSON.parse(cached.api_response);
  } catch (error) {
    console.error("Failed to parse cached API response:", error);
    return null;
  }
}

/**
 * Save API results to the cache
 * @param query The search query
 * @param response The API response object to cache
 * @returns The cache entry's ID (if successful), or null on failure
 */
export function saveCacheResults(query: string, response: any): number | null {
  try {
    const jsonResponse = JSON.stringify(response);
    
    // Use INSERT OR REPLACE to update if query already exists
    const stmt = db.prepare(
      `INSERT OR REPLACE INTO api_cache (search_query, api_response) VALUES (?, ?)`
    );
    
    const result = stmt.run(query, jsonResponse);
    
    if (!result) return null;
    return result.lastInsertRowid as number;
  } catch (error) {
    console.error("Failed to save API cache:", error);
    return null;
  }
}

/**
 * Check if a search query is already cached
 * @param query The search query to check
 * @returns true if the query is cached, false otherwise
 */
export function isCached(query: string): boolean {
  const stmt = db.prepare(`SELECT 1 FROM api_cache WHERE search_query = ? LIMIT 1`);
  const result = stmt.get(query);
  return result !== undefined;
}

/**
 * Clear all cache entries
 */
export function clearCache(): void {
  db.prepare(`DELETE FROM api_cache`).run();
}

/**
 * Delete a specific cache entry by query
 * @param query The search query to delete from cache
 */
export function deleteCacheEntry(query: string): void {
  db.prepare(`DELETE FROM api_cache WHERE search_query = ?`).run(query);
}

/**
 * Get the age of a cache entry in seconds
 * @param query The search query
 * @returns The age in seconds, or null if not found
 */
export function getCacheAge(query: string): number | null {
  const stmt = db.prepare(
    `SELECT (julianday('now') - julianday(created_at)) * 86400 as age_seconds FROM api_cache WHERE search_query = ?`
  );
  const result = stmt.get(query) as any;
  
  if (!result) return null;
  return Math.floor(result.age_seconds);
}
