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

/** Result of adding (or reusing) a cart line for one product. */
export type AddItemToCartOutcome = {
  cartItemId: number;
  alreadyInCart: boolean;
};

/**
 * Adds a product to a user's cart, or returns the existing line if it is already there.
 * @param user_id The user ID
 * @param product_id The product ID to add
 * @returns Row id and whether that row already existed, or null if insert failed.
 */
export function addItemToUserCart(
  user_id: number,
  product_id: number,
): AddItemToCartOutcome | null {
  const existing = db
    .prepare(
      `SELECT id FROM user_cart_items WHERE user_id = ? AND product_id = ? LIMIT 1`,
    )
    .get(user_id, product_id) as { id: number } | undefined;
  if (existing) {
    return { cartItemId: existing.id, alreadyInCart: true };
  }

  const stmt = db.prepare(
    `INSERT INTO user_cart_items (user_id, product_id) VALUES (?, ?)`,
  );
  const result = stmt.run(user_id, product_id);
  if (!result) return null;
  return {
    cartItemId: result.lastInsertRowid as number,
    alreadyInCart: false,
  };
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