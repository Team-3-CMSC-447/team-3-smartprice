import { db } from "../database";

export interface CartItem {
  id: number,
  product_id: number,
  created_at: string
}

export interface Cart {
  user_id: number,
  items: CartItem[] // can be empty
}

export interface CartItemWithDetails {
  id: number,
  product_id: number,
  product_name: string,
  product_price: number,
  product_thumbnail: string,
  retailer: string,
  created_at: string
}

export interface CartWithDetails {
  user_id: number,
  items: CartItemWithDetails[]
}

export function addItemToUserCart(user_id: number, product_id: number): number | null {
  const stmt = db.prepare(`INSERT INTO user_cart_items (user_id, product_id) VALUES (?, ?)`);
  const result = stmt.run(user_id, product_id);
  if(!result) return null;
  return result.lastInsertRowid as number;
}

export function getUserCart(user_id: number): Cart | null {
  const stmt = db.prepare(`SELECT * FROM user_cart_items WHERE user_id = ? ORDER BY created_at DESC`);
  const rows = stmt.all(user_id);
  // If query failed, return null
  if(rows === null || rows === undefined) return null;
  // Wrap result in a Cart object.
  return { user_id, items: rows as CartItem[] } as Cart;
}

export function deleteItemFromUserCart(id: number) {
  db.prepare(`DELETE FROM user_cart_items WHERE id = ?`).run(id);
}

export function clearCart(user_id: number) {
  db.prepare(`DELETE FROM user_cart_items WHERE user_id = ?`).run(user_id);
}

export function getUserCartWithDetails(user_id: number): CartWithDetails | null {
  const stmt = db.prepare(`
    SELECT 
      uci.id,
      uci.product_id,
      uci.created_at,
      p.name as product_name,
      p.thumbnail_url as product_thumbnail,
      p.retailer,
      (SELECT price FROM product_prices WHERE product_id = p.id ORDER BY created_at DESC LIMIT 1) as product_price
    FROM user_cart_items uci
    JOIN products p ON uci.product_id = p.id
    WHERE uci.user_id = ?
    ORDER BY uci.created_at DESC
  `);
  const rows = stmt.all(user_id) as any[];
  if (rows === null || rows === undefined) return null;
  return { user_id, items: rows as CartItemWithDetails[] };
}

export function isCartItemOwner(cartItemId: number, user_id: number): boolean {
  const stmt = db.prepare(`SELECT id FROM user_cart_items WHERE id = ? AND user_id = ?`);
  const result = stmt.get(cartItemId, user_id);
  return result !== undefined && result !== null;
}

export function getCartItemCount(user_id: number): number {
  const stmt = db.prepare(`SELECT COUNT(*) as count FROM user_cart_items WHERE user_id = ?`);
  const result = stmt.get(user_id) as { count: number };
  return result?.count || 0;
}
