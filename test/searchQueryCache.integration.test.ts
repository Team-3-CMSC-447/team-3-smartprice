import { getShoppingResults } from "@/libs/api/serpapi";
import { searchUnfilteredWithQueryCache } from "@/libs/api/searchWithQueryCache";
import { MAX_CACHE_LIFESPAN } from "@/libs/api/search";
import {
  addPriceHistoryEntryForProduct,
  createProduct,
  getProductById,
} from "@/libs/database/dao/products";
import {
  findCachedQueryId,
  getCachedSearchProductsWithLatestPrices,
  getSearchCacheAgeSeconds,
  isCachedSearchFresh,
  recordSearchQueryRefresh,
  replaceQuerySearchResults,
} from "@/libs/database/dao/searchQueryCache";
import { db, clearDatabaseData } from "@/libs/database/database";

// Mock the getShoppingResults function
jest.mock("@/libs/api/serpapi", () => ({
  getShoppingResults: jest.fn(),
}));

const mockedGetShoppingResults = getShoppingResults as jest.MockedFunction<
  typeof getShoppingResults
>;

// Helper function to create a ProductAndLatestPrice object
function makeProductAndLatest(
  id: number,
  latest_price: number,
): import("@/libs/api/search").ProductAndLatestPrice {
  const base = getProductById(id);
  if (!base) throw new Error("missing product");
  return { ...base, latest_price };
}

// Clear the database and reset mocks after each test
afterEach(() => {
  clearDatabaseData();
  jest.clearAllMocks();
});

// Test the searchQueryCache DAO
describe("searchQueryCache DAO", () => {
  // Test that recordSearchQueryRefresh creates a row with the query id
  test("recordSearchQueryRefresh creates row with query id", () => {
    const id = recordSearchQueryRefresh("laptop");
    expect(id).toBeGreaterThan(0);
    expect(findCachedQueryId("laptop")).toBe(id);
  });

  // Test that replaceQuerySearchResults stores links and getCached returns latest price from history
  test("replaceQuerySearchResults stores links; getCached returns latest price from history", () => {
    const pid = createProduct(
      "Wireless mouse",
      "Amazon",
      "code-mouse",
      "serpapi",
      4.7,
      100,
      "https://a.com/m",
      "https://a.com/m.jpg",
    );
    expect(pid).not.toBeNull();
    addPriceHistoryEntryForProduct(pid!, 99);
    addPriceHistoryEntryForProduct(pid!, 50);
    // Create a new cache entry for the query
    const qid = recordSearchQueryRefresh("widgets");
    expect(replaceQuerySearchResults(qid, [pid!])).toBe(true);
    // Get the cached products and verify the latest price
    const rows = getCachedSearchProductsWithLatestPrices(qid);
    expect(rows).toHaveLength(1);
    expect(rows[0].latest_price).toBe(50);
  });

  // Test that isCachedSearchFresh returns true when the cache is fresh
  test("isCachedSearchFresh is true when age under max", () => {
    const qid = recordSearchQueryRefresh("fresh");
    expect(isCachedSearchFresh(qid, MAX_CACHE_LIFESPAN)).toBe(true);
    expect(getSearchCacheAgeSeconds(qid)).toBeGreaterThanOrEqual(0);
  });

  // Test that isCachedSearchFresh returns false when the cache is stale
  test("stale when created_at is old (simulated)", () => {
    const qid = recordSearchQueryRefresh("stale-q");
    // Simulate the cache being stale by updating the created_at timestamp
    db.prepare(
      `UPDATE search_queries SET created_at = datetime('now', '-10 days') WHERE id = ?`,
    ).run(qid);
    expect(isCachedSearchFresh(qid, MAX_CACHE_LIFESPAN)).toBe(false);
  });
});

// Test the searchUnfilteredWithQueryCache orchestration
describe("searchUnfilteredWithQueryCache orchestration", () => {
  // Test that (a) no cache: API called, results stored with timestamp
  test("(a) no cache: API called, results stored with timestamp", async () => {
    const pid = createProduct(
      "Headphones",
      "BestBuy",
      "code-hp",
      "serpapi",
      4.8,
      90,
      "https://a.com/h",
      "https://a.com/h.jpg",
    );
    expect(pid).not.toBeNull();
    const payload = [makeProductAndLatest(pid!, 42)];
    mockedGetShoppingResults.mockResolvedValue(payload);

    const out = await searchUnfilteredWithQueryCache("  Headphones ");
    expect(mockedGetShoppingResults).toHaveBeenCalledTimes(1);
    expect(mockedGetShoppingResults).toHaveBeenCalledWith("headphones");
    expect(out).toEqual(payload);

    // Find the cache entry and verify it is fresh
    const qid = findCachedQueryId("headphones");
    expect(qid).not.toBeNull();
    expect(isCachedSearchFresh(qid!, MAX_CACHE_LIFESPAN)).toBe(true);
    const cached = getCachedSearchProductsWithLatestPrices(qid!);
    expect(cached).toHaveLength(1);
    expect(cached[0].id).toBe(pid);
  });

  // Test that (b) fresh cache: API not called, DB snapshot returned
  test("(b) fresh cache: API not called, DB snapshot returned", async () => {
    const pid = createProduct(
      "Milk 1gal",
      "Target",
      "code-milk",
      "serpapi",
      4.6,
      20,
      "https://a.com/k",
      "https://a.com/k.jpg",
    );
    expect(pid).not.toBeNull();
    addPriceHistoryEntryForProduct(pid!, 77);

    const qid = recordSearchQueryRefresh("milk");
    replaceQuerySearchResults(qid, [pid!]);

    // Mock the API call to return the latest price
    mockedGetShoppingResults.mockResolvedValue([
      makeProductAndLatest(pid!, 999),
    ]);

    // Call the function and verify the API was not called
    const out = await searchUnfilteredWithQueryCache("milk");
    expect(mockedGetShoppingResults).not.toHaveBeenCalled();
    expect(out).toHaveLength(1);
    expect(out[0].latest_price).toBe(77);
  });

  test("(c) stale cache: API called and cache replaced", async () => {
    const pidOld = createProduct(
      "Bread v1",
      "Mart A",
      "code-bread-old",
      "serpapi",
      4,
      8,
      "https://a.com/b1",
      "https://a.com/b1.jpg",
    );
    const pidNew = createProduct(
      "Bread v2",
      "Mart B",
      "code-bread-new",
      "serpapi",
      5,
      30,
      "https://a.com/b2",
      "https://a.com/b2.jpg",
    );
    expect(pidOld).not.toBeNull();
    expect(pidNew).not.toBeNull();

    const qid = recordSearchQueryRefresh("bread");
    replaceQuerySearchResults(qid, [pidOld!]);
    // Simulate the cache being stale by updating the created_at timestamp
    db.prepare(
      `UPDATE search_queries SET created_at = datetime('now', '-10 days') WHERE id = ?`,
    ).run(qid);

    mockedGetShoppingResults.mockResolvedValue([
      makeProductAndLatest(pidNew!, 12),
    ]);

    const out = await searchUnfilteredWithQueryCache("bread");
    expect(mockedGetShoppingResults).toHaveBeenCalledTimes(1);

    const linked = getCachedSearchProductsWithLatestPrices(qid);
    expect(linked.map((r) => r.id)).toEqual([pidNew]);
    expect(out[0].id).toBe(pidNew);
  });
});
