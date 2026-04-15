import { ProductAndLatestPrice } from "./search";

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by price from low to high.
 */
export function filterByPriceLowToHigh(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => a.latest_price - b.latest_price);
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by price from high to low.
 */
export function filterByPriceHighToLow(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => b.latest_price - a.latest_price);
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by ratings from high to low.
 */
export function filterByRatingsHighToLow(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => b.review_score - a.review_score);
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by ratings using some algorithm factoring in number of ratings and overall score.
 */
export function filterByRatingsBest(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => {
    // Example formula: score = rating * log(reviews + 1)
    // This gives higher weight to reviews for popularity
    const scoreA = a.review_score * Math.log10(a.reviews + 1);
    const scoreB = b.review_score * Math.log10(b.reviews + 1);

    return scoreB - scoreA; // Highest score first
  });
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unfiltered list of products matching some query.
 * 
 * @returns A list of products, filtered by price using some algorithm factoring in number of ratings and overall score.
 */
export function filterByPriceRange(
  products: ProductAndLatestPrice[],
  minPrice?: number,
  maxPrice?: number
): ProductAndLatestPrice[] {

  const min = minPrice ?? 0;
  const max = maxPrice ?? Infinity;

  return products.filter(product => {
const price = product.latest_price;
    return price >= min && price <= max;
  });
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unfiltered list of products matching some query.
 * 
 * @returns A list of products, filtered by ratings using some algorithm factoring in number of ratings and overall score.
 */
export function filterByRatingsRange(
  products: ProductAndLatestPrice[],
  minRating?: number,
  maxRating?: number
): ProductAndLatestPrice[] {

  return products.filter(product => {
    const rating = product.review_score ?? 0;

    if (minRating !== undefined && rating < minRating) return false;
    if (maxRating !== undefined && rating > maxRating) return false;

    return true;
  });
}