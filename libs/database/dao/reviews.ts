import { db } from "../database";

// Representation of a single review for one specific product
export interface Review {
    id: number;
    product_id: number;
    user_id: number;
    rating: number;
    review_text: string | null;
    created_at: string;
}

// // Adds a single review
export function addReview(product_id: number, user_id: number, rating: number, review_text?: string): number | null {
    const stmt = db.prepare(`INSERT INTO reviews (product_id, user_id, rating, review_text) VALUES (?, ?, ?, ?)`);
    const result = stmt.run(product_id, user_id, rating, review_text ?? null);
    return result.lastInsertRowid as number;
}

// Removes a single review
export function removeReview(id: number): void {
    const stmt = db.prepare(`DELETE FROM reviews WHERE id = ?`);
    stmt.run(id);
}

// Returns a single review
export function getReview(id: number): Review | null {
    const stmt = db.prepare(`SELECT * FROM reviews WHERE id = ?`);
    const review = stmt.get(id) as Review | undefined;
    return review ?? null;
}

// Returns an array of all Reviews from a specific product
export function getAllReviews(product_id: number): Review[] {
    const stmt = db.prepare(`SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC`);
    return stmt.all(product_id) as Review[]
}