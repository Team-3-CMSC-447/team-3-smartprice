import * as guestSearch from "@/libs/guestSearchHistory"; // Guest search functions
import * as dbSearch from "@/libs/database/dao/searchHistory"; // Database search functions
import { db } from "@/libs/database/database"; // Database connection

// Mock Database
// Create mock functions to replace real database operations
// These will record if they were called and what arguments were passed
const mockRun = jest.fn(); // Mock for db.run() - used for INSERT, DELETE, UPDATE
const mockAll = jest.fn(); // Mock for db.all() - used for SELECT queries

// Replace the real database with a mock version, this prevents tests from touching the actual database
jest.mock("@/libs/database/database", () => ({
  // Mock the prepare() method that creates SQL statements
  db: { prepare: jest.fn() },
}));

// Runs BEFORE each test to reset everything to a clean state
beforeEach(() => {
  // Clear localStorage so each test starts with empty history
  localStorage.clear();

  // Clear all mock function call history
  jest.clearAllMocks();
  (db.prepare as jest.Mock).mockReturnValue({
    run: mockRun,
    all: mockAll,
  });
});

// Guest Search History Tests
describe("Guest Search History (localStorage)", () => {
  // Helper function to add multiple terms at once
  const addTerms = (terms: string[]) =>
    terms.forEach((t) => guestSearch.addGuestSearchTerm(t));

  // Test 1: When no searches exist, should return empty array
  test("empty history returns []", () => {
    expect(guestSearch.getGuestSearchHistory()).toEqual([]);
  });

  // Test 2: Adding terms should keep newest first
  test("add terms and preserves newest first", () => {
    addTerms(["milk", "bread", "eggs"]);
    // "eggs" added last, so it should be first
    expect(guestSearch.getGuestSearchHistory()).toEqual([
      "eggs",
      "bread",
      "milk",
    ]);
  });

  // Test 3: Adding a duplicate should move it to front, not create duplicate
  test("duplicate term moves to front", () => {
    addTerms(["milk", "bread", "milk"]);
    expect(guestSearch.getGuestSearchHistory()).toEqual(["milk", "bread"]);
  });

  // Test 4: Should only keep up to LIMIT (10) items
  test("removes oldest when limit exceeded", () => {
    // Add 11 items
    addTerms(Array.from({ length: 11 }, (_, i) => `item${i + 1}`));
    const history = guestSearch.getGuestSearchHistory();

    // Should only have 10 items
    expect(history.length).toBe(10);

    // Newest (item11) should be first
    expect(history[0]).toBe("item11");

    // Oldest kept (item2) should be last
    expect(history[9]).toBe("item2");

    // Oldest (item1) should be gone
    expect(history).not.toContain("item1");
  });

  // Test 5: Can remove specific terms, removing non-existent does nothing
  test("remove specific term and non-existent term", () => {
    addTerms(["milk", "bread"]);
    guestSearch.removeGuestSearchTerm("bread");
    guestSearch.removeGuestSearchTerm("cheese"); // should not fail
    expect(guestSearch.getGuestSearchHistory()).toEqual(["milk"]);
  });

  // Test 6: Empty or whitespace-only terms should be ignored
  test("ignores empty or whitespace terms", () => {
    guestSearch.addGuestSearchTerm("");
    guestSearch.addGuestSearchTerm("   ");
    expect(guestSearch.getGuestSearchHistory()).toEqual([]);
  });
});

// Database Search History Tests
describe("Database Search History (DAO)", () => {
  const userId = 123; //fake user ID for testing

  // Test 7: Adding a search term should call SQL statements 3 times
  test("addSearchTerm calls correct SQL statements", () => {
    dbSearch.addSearchTerm(userId, "milk");
    // Call prepare() 3 times
    expect(db.prepare).toHaveBeenCalledTimes(3);
    // Call run() 3 times
    expect(mockRun).toHaveBeenCalledTimes(3);
  });

  // Test 8: Getting search history should return mocked data
  test("getSearchHistory returns mocked items", () => {
    // Create fake data to return
    const mockItems = [
      { id: 1, user_id: userId, term: "eggs", created_at: "2024-01-03" },
      { id: 2, user_id: userId, term: "bread", created_at: "2024-01-02" },
    ];

    // Tell mockAll to return our fake data
    mockAll.mockReturnValue(mockItems);

    // Call the function
    const result = dbSearch.getSearchHistory(userId);
    expect(result).toEqual(mockItems);
    expect(result.length).toBe(2);
  });

  // Test 9: Removing a term should call DELETE SQL
  test("removeSearchTerm calls correct SQL", () => {
    dbSearch.removeSearchTerm(userId, "bread");
    // Should call prepare with a DELETE statement
    expect(db.prepare).toHaveBeenCalledWith(
      expect.stringContaining("DELETE FROM user_search_history")
    );
    expect(mockRun).toHaveBeenCalledWith(userId, "bread");
  });

  // Test 10: Adding multiple terms multiplies the calls
  test("multiple additions call prepare/run multiple times", () => {
    ["milk", "bread", "eggs"].forEach((t) => dbSearch.addSearchTerm(userId, t));
    expect(db.prepare).toHaveBeenCalledTimes(9); // 3 per add
    expect(mockRun).toHaveBeenCalledTimes(9);
  });
});
