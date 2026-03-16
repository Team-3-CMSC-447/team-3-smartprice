import { db } from "../database";

export interface SearchHistoryItem {
  id: number;
  user_id: number;
  term: string;
  created_at: string;
}

//allow to keep 10 items in the list
const LIMIT = 10;

/* Add search term */
export function addSearchTerm(user_id: number, term: string) {
  // Remove duplicate
  db.prepare(
    `
    DELETE FROM user_search_history
    WHERE user_id = ? AND term = ?
  `
  ).run(user_id, term);

  // Insert newest search
  db.prepare(
    `
    INSERT INTO user_search_history (user_id, term)
    VALUES (?, ?)
  `
  ).run(user_id, term);

  // Delete the old item if exceed the limit
  db.prepare(
    `
    DELETE FROM user_search_history
    WHERE id NOT IN (
      SELECT id FROM user_search_history
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    )
  `
  ).run(user_id, LIMIT);
}

/* Get search history */
export function getSearchHistory(user_id: number): SearchHistoryItem[] {
  const stmt = db.prepare(`
    SELECT * FROM user_search_history
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `);

  return stmt.all(user_id, LIMIT) as SearchHistoryItem[];
}

/* Remove search term */
export function removeSearchTerm(user_id: number, term: string) {
  db.prepare(
    `
    DELETE FROM user_search_history
    WHERE user_id = ? AND term = ?
  `
  ).run(user_id, term);
}
