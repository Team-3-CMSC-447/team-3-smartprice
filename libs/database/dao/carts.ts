import { db } from "../database";

/**
 * A representation of a single item in a cart.
 */
export interface CartItem {
  id: number,
  product_id: number,
  created_at: string
}

/**
 * A representation of a cart, essentially an array of CartItems belonging to a user.
 */
export interface Cart {
  user_id: number,
  items: CartItem[] // can be empty
}

/**
 * Adds a product to a user's cart.
 * @param user_id The user ID
 * @param product_id The product ID to add
 * @returns The cart item's ID. Or null if failed.
 */
export function addItemToUserCart(user_id: number, product_id: number): number | null {
  const stmt = db.prepare(`INSERT INTO user_cart_items (user_id, product_id) VALUES (?, ?)`);
  const result = stmt.run(user_id, product_id);
  if(!result) return null;
  return result.lastInsertRowid as number;
}

/**
 * Returns the user's `Cart` containing all `CartItems`.
 * @param user_id The user ID.
 * @returns A `Cart` object containing the user's cart items, sorted newest -> oldest. Null only if request failed.
 */
export function getUserCart(user_id: number): Cart | null {
  const stmt = db.prepare(`SELECT * FROM user_cart_items WHERE user_id = ? ORDER BY created_at DESC`);
  const rows = stmt.all(user_id);
  // If query failed, return null
  if(rows === null || rows === undefined) return null;
  // Wrap result in a Cart object.
  return { user_id, items: rows as CartItem[] } as Cart;
}

/**
 * Deletes a single item from a user's cart, by ID.
 * @param id The cart item's ID.
 */
export function deleteItemFromUserCart(id: number) {
  db.prepare(`DELETE FROM user_cart_items WHERE id = ?`).run(id);
}

/**
 * Deletes the user's entire cart.
 * @param user_id The user's ID.
 */
export function clearCart(user_id: number) {
  db.prepare(`DELETE FROM user_cart_items WHERE user_id = ?`).run(user_id);
}