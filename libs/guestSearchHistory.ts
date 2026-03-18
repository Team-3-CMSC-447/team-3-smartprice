//Keep 10 items in the search list
const LIMIT = 10;
// Key used for storing guest search history in localStorage
const STORAGE_KEY = "guest_search_history";

/**
 * Get all saved searches from localStorage
 * @returns {string[]} Array of search terms (empty array if nothing saved)
 */
export function getGuestSearchHistory(): string[] {
  // Attempt to retrieve stored data from localStorage
  const data = localStorage.getItem(STORAGE_KEY);

  // No data return empty list
  if (!data) return [];

  // Parse and return the stored JSON data
  return JSON.parse(data);
}

/**
 * Adds a new search term to the guest's search history
 * Automatically removes duplicates and enforces the limit of 10 items
 * @param {string} term - The search term to add
 */
export function addGuestSearchTerm(term: string) {
  //Ignore empty or whitespace-only terms
  if (!term.trim()) return;

  // Retrieve current search history
  let history = getGuestSearchHistory();

  // Remove duplicate
  history = history.filter((t) => t !== term);

  // Add newest to front
  history.unshift(term);

  // Remove oldest if over limit
  if (history.length > LIMIT) {
    history.pop();
  }

  // Save the updated history back to localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/**
 * Removes a specific search term from the guest's history
 * @param {string} term - The search term to remove
 */
export function removeGuestSearchTerm(term: string) {
  // Retrieve current search history
  let history = getGuestSearchHistory();
  // Filter out the specified term
  history = history.filter((t) => t !== term);
  // Save the updated history back to localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}
