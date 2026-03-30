# API Result Caching System

## Overview
The API result caching system reduces unnecessary API calls by storing search results in the database. When a user searches for a product, the results are cached. Subsequent searches for the same query will retrieve cached data instead of making a new API call.

## How It Works

### Cache Flow
1. **First Search (Cache MISS)**
   - User searches for "iPhone 15"
   - System checks if results are cached
   - Cache miss occurs → API call to SerpAPI
   - Results are stored in the `api_cache` table
   - Results returned to user

2. **Subsequent Search (Cache HIT)**
   - Another user searches for "iPhone 15" (same query)
   - System checks if results are cached
   - Cache hit occurs → results retrieved directly from database
   - No API call needed, instant results

### Logging
The search API logs cache hits and misses to the console:
- `[Cache HIT] Query: "iPhone 15"` - Results retrieved from cache
- `[Cache MISS] Query: "iPhone 15" - Making API call...` - New API call made

## Database Schema

### `api_cache` Table
```sql
CREATE TABLE api_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  search_query TEXT NOT NULL UNIQUE,          -- Normalized search query (lowercase, trimmed)
  api_response TEXT NOT NULL,                 -- Full API response as JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## API Functions

### `getCachedResults(query: string): any | null`
Retrieves cached API results for a query. Returns parsed JSON response or null if not cached.

```typescript
import { getCachedResults } from "@/libs/database/dao/apiCache";

const results = getCachedResults("iphone 15");
if (results) {
  console.log("Got cached results:", results);
}
```

### `saveCacheResults(query: string, response: any): number | null`
Saves API response to cache. Returns cache entry ID or null on failure.

```typescript
import { saveCacheResults } from "@/libs/database/dao/apiCache";

const cacheId = saveCacheResults("iphone 15", apiResponse);
```

### `isCached(query: string): boolean`
Checks if a query is already cached without retrieving the full response.

```typescript
import { isCached } from "@/libs/database/dao/apiCache";

if (isCached("iphone 15")) {
  console.log("Results are cached");
}
```

### `getCacheAge(query: string): number | null`
Returns the age of a cache entry in seconds, or null if not found.

```typescript
import { getCacheAge } from "@/libs/database/dao/apiCache";

const ageSeconds = getCacheAge("iphone 15");
if (ageSeconds) {
  console.log(`Cache age: ${ageSeconds} seconds`);
}
```

### `deleteCacheEntry(query: string): void`
Deletes a specific cache entry.

```typescript
import { deleteCacheEntry } from "@/libs/database/dao/apiCache";

deleteCacheEntry("iphone 15");
```

### `clearCache(): void`
Clears all cache entries (useful for testing or maintenance).

```typescript
import { clearCache } from "@/libs/database/dao/apiCache";

clearCache();
```

## Query Normalization

Cache keys are normalized for consistency:
- Converted to lowercase
- Trimmed of whitespace
- This ensures "iPhone 15", "iphone 15", and "IPHONE 15" all use the same cache

## Cache Key Strategy

Currently, the cache is based on the search query only (`q` parameter). Pagination parameters (`num`, `start`) do not affect the cache key. This means:
- First search: `/api/search?q=laptop&num=5` → Full API call, full results cached
- Second search: `/api/search?q=laptop&num=10` → Cache hit, same results returned (pagination applied client-side if needed)

This approach minimizes cache entries while maximizing cache hits.

## Future Enhancements

Consider implementing:
1. **Cache Expiration**: Add TTL (time-to-live) to cache entries to refresh old data
2. **Cache Statistics**: Track cache hit/miss ratios for monitoring
3. **Smart Invalidation**: Clear cache when product data changes
4. **Pagination-Aware Caching**: Cache based on query + pagination parameters for granular control
5. **Cache Size Limits**: Remove oldest entries when cache exceeds a certain size

## Testing

Cache operations are included in the database reset:
```typescript
import { clearDatabaseData } from "@/libs/database/database";

// This clears all tables including the cache
clearDatabaseData();
```
