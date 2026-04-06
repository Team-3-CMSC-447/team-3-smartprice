import * as guestSearch from "@/libs/guestSearchHistory";
import {
  addSearchTerm,
  getSearchHistory,
  removeSearchTerm,
} from "@/libs/database/dao/searchHistory";
import { createUser } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";

/** Visible timestamps so ORDER BY created_at DESC in the DAO is deterministic. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Isolate each test: wipe DB tables and guest storage.
afterEach(() => {
  clearDatabaseData();
  localStorage.clear();
});

describe("History page data — authenticated user", () => {
  // Test 1: getSearchHistory uses ORDER BY created_at DESC — list should read newest search first.
  test("lists search terms newest-first, matching typical history UI order", async () => {
    const user = createUser(
      "hist@example.com",
      "historyuser",
      "password123",
      "History User",
    );
    expect(user).not.toBeNull();

    addSearchTerm(user!.id, "milk");
    await sleep(1100);
    addSearchTerm(user!.id, "bread");
    await sleep(1100);
    addSearchTerm(user!.id, "eggs");

    const rows = getSearchHistory(user!.id);
    expect(rows.map((r) => r.term)).toEqual(["eggs", "bread", "milk"]);
  });

  // Test 2: Duplicate term is deleted then re-inserted; it should appear at the front of the list.
  test("re-searching a term moves it to the top", async () => {
    const user = createUser(
      "hist2@example.com",
      "historyuser2",
      "password123",
      "History User 2",
    );
    expect(user).not.toBeNull();

    addSearchTerm(user!.id, "milk");
    await sleep(1100);
    addSearchTerm(user!.id, "bread");
    await sleep(1100);
    addSearchTerm(user!.id, "milk");

    expect(getSearchHistory(user!.id).map((r) => r.term)).toEqual([
      "milk",
      "bread",
    ]);
  });

  // Test 3: DAO enforces LIMIT 10; 11th term evicts the oldest (item1); order still newest-first.
  test("keeps at most 10 items; drops oldest", async () => {
    const user = createUser(
      "hist3@example.com",
      "historyuser3",
      "password123",
      "History User 3",
    );
    expect(user).not.toBeNull();

    for (let i = 1; i <= 11; i++) {
      addSearchTerm(user!.id, `item${i}`);
      if (i < 11) await sleep(1100);
    }

    const terms = getSearchHistory(user!.id).map((r) => r.term);
    expect(terms).toHaveLength(10);
    expect(terms[0]).toBe("item11");
    expect(terms[9]).toBe("item2");
    expect(terms).not.toContain("item1");
  }, 30_000);

  // Test 4: removeSearchTerm matches what a "delete from history" control would call.
  test("removeSearchTerm drops a row so the page would stop showing it", () => {
    const user = createUser(
      "hist4@example.com",
      "historyuser4",
      "password123",
      "History User 4",
    );
    expect(user).not.toBeNull();

    addSearchTerm(user!.id, "cheese");
    addSearchTerm(user!.id, "ham");
    removeSearchTerm(user!.id, "cheese");

    expect(getSearchHistory(user!.id).map((r) => r.term)).toEqual(["ham"]);
  });
});

describe("History page data — guest", () => {
  // Test 5: Unauthenticated UI reads getGuestSearchHistory(); newest term should be first (same as DAO semantics).
  test("guest payload matches what a client history page would read from storage", () => {
    guestSearch.addGuestSearchTerm("phones");
    guestSearch.addGuestSearchTerm("chargers");

    expect(guestSearch.getGuestSearchHistory()).toEqual(["chargers", "phones"]);
  });
});
