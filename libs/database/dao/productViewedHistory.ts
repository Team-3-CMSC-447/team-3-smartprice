import { db } from "../database";
import { Product } from "./products";

// Interface for a product view entry
export interface ProductView {
  id: number;
  user_id: number;
  product_id: number;
  viewed_at: string;
}

// Extended product with latest price for display
export interface ProductWithLatestPrice extends Product {
  latest_price: number;
  viewed_at: string;
  view_id: number;
}

// Limit to 30 most recent views per user
const VIEW_LIMIT = 30;

/*
 * Records that a user viewed a product
 * Removes any existing view for this user-product pair and adds the new one (updates timestamp)
 * Deletes oldest product in history if more than VIEW_LIMIT items exist in history
 */
export function addProductView(user_id: number, product_id: number): void {
  // Remove any existing view for this user-product pair
  db.prepare(`DELETE FROM user_product_views WHERE user_id = ? AND product_id = ?`).run(user_id, product_id);

  // Insert the new view
  db.prepare(`INSERT INTO user_product_views (user_id, product_id) VALUES (?, ?)`).run(user_id, product_id);

  // Delete oldest viewed item
  db.prepare(`
    DELETE FROM user_product_views
    WHERE user_id = ? AND id NOT IN (
      SELECT id FROM user_product_views 
      WHERE user_id = ? 
      ORDER BY viewed_at DESC 
      LIMIT ?
    )
  `).run(user_id, user_id, VIEW_LIMIT);
}

/*
 * Gets the 10 most recent viewed products for a user with latest prices.
 */
export function getRecentViewedProducts(user_id: number): ProductWithLatestPrice[] {
  const viewedProducts = db.prepare(`
    SELECT 
      p.id,
      p.name,
      v.id AS view_id,
      p.retailer,
      p.product_code,
      p.product_code_type,
      p.review_score,
      p.reviews,
      p.product_link,
      p.thumbnail_url,
      p.created_at,
      v.viewed_at AS viewed_at,
      COALESCE(
        (
          SELECT pnewprice.price
          FROM product_prices pnewprice
          WHERE pnewprice.product_id = p.id
          ORDER BY pnewprice.created_at DESC
          LIMIT 1
        ),
        0
      ) AS latest_price
    FROM products p
    INNER JOIN user_product_views v ON v.product_id = p.id
    WHERE v.user_id = ?
    ORDER BY v.viewed_at DESC
    LIMIT ?
  `);
  
  return viewedProducts.all(user_id, VIEW_LIMIT) as ProductWithLatestPrice[];
}

/**
 * Deletes a single item from a user's history, by ID.
 */
export function deleteItemFromUserHistory(view_id: number) {
  db.prepare(`DELETE FROM user_product_views WHERE id = ?`).run(view_id);
}