import { db } from "../database";
import { getProductAndPriceById } from "./products";

export interface CartItem {
  id: number,
  product_id: number,
  created_at: string
}

export interface CartItemWithDetails extends CartItem {
  product_name: string | null,
  product_price: number | null,
  product_thumbnail: string | null,
  retailer: string | null,
  product_link: string | null,
}

export interface Cart {
  user_id: number,
  items: CartItem[]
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
  if (rows === null || rows === undefined) return null;
  return { user_id, items: rows as CartItem[] } as Cart;
}

export function getUserCartWithDetails(user_id: number): CartWithDetails | null {
  const cart = getUserCart(user_id);
  if (!cart) return null;
  const items = cart.items.map((item) => {
    const product = getProductAndPriceById(item.product_id);
    return {
      ...item,
      product_name: product?.name ?? null,
      product_price: product?.latest_price ?? null,
      product_thumbnail: product?.thumbnail_url ?? null,
      retailer: product?.retailer ?? null,
      product_link: product?.product_link ?? null,
    };
  });
  return { user_id, items };
}

export function deleteItemFromUserCart(id: number) {
  db.prepare(`DELETE FROM user_cart_items WHERE id = ?`).run(id);
}

export function isCartItemOwner(cartItemId: number, user_id: number): boolean {
  const stmt = db.prepare(`SELECT 1 FROM user_cart_items WHERE id = ? AND user_id = ?`);
  const row = stmt.get(cartItemId, user_id);
  return row !== null && row !== undefined;
}

export function getCartItemCount(user_id: number): number {
  const stmt = db.prepare(`SELECT COUNT(*) AS count FROM user_cart_items WHERE user_id = ?`);
  const row = stmt.get(user_id) as { count: number };
  return row?.count ?? 0;
}

export function clearCart(user_id: number) {
  db.prepare(`DELETE FROM user_cart_items WHERE user_id = ?`).run(user_id);
}