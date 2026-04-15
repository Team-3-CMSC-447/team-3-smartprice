import { filterByPriceHighToLow, filterByPriceLowToHigh, filterByRatingsBest, filterByRatingsHighToLow, filterByPriceRange, filterByRatingsRange } from "@/libs/api/filter";
import { ProductAndLatestPrice, searchUnfiltered } from "@/libs/api/search";
import { NextResponse } from "next/server";


/* GET /api/search
 * Search for products using Google Shopping API via SerpAPI
 * Query parameters:
 *   - q: The product search query (required)
 *   - num: Number of results to return (optional, default: 10)
 *   - start: Starting index for pagination (optional, default: 0)
 *   - format: Response format - 'full' for all data or 'products' for just results (optional, default: 'products')
 *   - filter: Required. How to filter results, can be: "price-low-to-high", "price-high-to-low", "ratings-high-to-low", "ratings-best"
 * 
 * Returns a sorted list of product data, and the latest price values of each.
 * 
 * Example requests:
 *   GET /api/search?q=laptop&num=5
 *   GET /api/search?q=smartphone&format=full
 *   GET /api/search?q=headphones&start=10&num=20
 */

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");
    const numResults = searchParams.get("num");
    const startIndex = searchParams.get("start");
    const format = searchParams.get("format") || "products";
    const filter = searchParams.get("filter");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const minRating = searchParams.get("minRating");
    const maxRating = searchParams.get("maxRating");
    // Validate query
    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Search query (q parameter) is required" },
        { status: 400 }
      );
    }

    // Parse optional parameters
    const options: { numResults?: number; startIndex?: number } = {};
    if (numResults) {
      const parsed = parseInt(numResults, 10);
      if (isNaN(parsed) || parsed < 1) {
        return NextResponse.json(
          { error: "num parameter must be a positive integer" },
          { status: 400 }
        );
      }
      options.numResults = Math.min(parsed, 100); // Cap at 100
    }

    if (startIndex !== null) {
      const parsed = parseInt(startIndex, 10);
      if (isNaN(parsed) || parsed < 0) {
        return NextResponse.json(
          { error: "start parameter must be a non-negative integer" },
          { status: 400 }
        );
      }
      options.startIndex = parsed;
    }

    // Validate filter parameter, which must be one that we support internally
    if(!filter){
      return NextResponse.json(
        { error: "A filter parameter must be provided." },
        { status: 400 }
      );
    }
    const filterOpts = ["price-low-to-high", "price-high-to-low", "ratings-high-to-low", "ratings-best"];
    if (!filterOpts.includes(filter)) {
      return NextResponse.json(
        { error: "Invalid filter type. Valid options are: " + filterOpts.join(", ") },
        { status: 400 }
      );
    }

    // Search the cache, or make a new call if needed
    const productIds = await searchUnfiltered(query);
    let products = productIds; // Prevents sorting from completely forgetting it should've been filtered
    let sortedProducts: ProductAndLatestPrice[];

    // For filtering price range
    if (minPrice !== null || maxPrice !== null) {
      products = filterByPriceRange(
        products,
        minPrice ? Number(minPrice) : undefined,
        maxPrice ? Number(maxPrice) : undefined
      );
    }

    // For filtering ratings range
    if (minRating !== null || maxRating !== null) {
      products = filterByRatingsRange(
        products,
        minRating ? Number(minRating) : undefined,
        maxRating ? Number(maxRating) : undefined
      );
    }

    // Delegate filtering to the corresponding `filter` service method
    switch(filter) {
      case "price-low-to-high":
        sortedProducts = filterByPriceLowToHigh(products);
        break;
      case "price-high-to-low":
        sortedProducts = filterByPriceHighToLow(products);
        break;
      case "ratings-high-to-low":
        sortedProducts = filterByRatingsHighToLow(products);
        break;
      case "ratings-best":
        sortedProducts = filterByRatingsBest(products);
        break;
      default:
        return NextResponse.json(
          { error: "Invalid filter type. Valid options are: " + filterOpts.join(", ") },
          { status: 400 }
        );
    }

    // Return the list of sorted products and their latest prices.
    return NextResponse.json(sortedProducts, { status: 200 });

  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    console.error("Search API error:", errorMessage);

    return NextResponse.json(
      { error: `Failed to search products: ${errorMessage}` },
      { status: 500 }
    );
  }
}