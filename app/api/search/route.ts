import { searchGoogleShopping, getShoppingResults } from "@/libs/serpapi";
import { getCachedResults, saveCacheResults, isCached } from "@/libs/database/dao/apiCache";
import { NextResponse } from "next/server";


/* GET /api/search
 * Search for products using Google Shopping API via SerpAPI
 * Query parameters:
 *   - q: The product search query (required)
 *   - num: Number of results to return (optional, default: 10)
 *   - start: Starting index for pagination (optional, default: 0)
 *   - format: Response format - 'full' for all data or 'products' for just results (optional, default: 'products')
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

    // Check if results are already cached
    let responseData;
    const cacheKey = query.toLowerCase().trim();
    
    const cachedData = getCachedResults(cacheKey);
    if (cachedData) {
      console.log(`[Cache HIT] Query: "${query}"`);
      responseData = cachedData;
    } else {
      console.log(`[Cache MISS] Query: "${query}" - Making API call...`);
      
      // Get results based on format from API
      if (format === "full") {
        responseData = await searchGoogleShopping(query, options);
      } else {
        // Default 'products' format
        responseData = await getShoppingResults(query, options);
      }
      
      // Save to cache for future requests
      saveCacheResults(cacheKey, responseData);
    }

    return NextResponse.json(responseData, { status: 200 });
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

/**
 * POST /api/search
 * Alternative POST endpoint for product search
 * Request body should contain:
 *   - q: The product search query (required)
 *   - num: Number of results (optional)
 *   - start: Starting index for pagination (optional)
 *   - format: Response format (optional)
 * 
 * Expected JSON body:
 * {
 *   "q": "laptop",
 *   "num": 5,
 *   "start": 0,
 *   "format": "products"
 * }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { q: query, num: numResults, start: startIndex, format } = body;

    // Validate query
    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Search query (q field) is required and must be a string" },
        { status: 400 }
      );
    }

    // Parse optional parameters
    const options: { numResults?: number; startIndex?: number } = {};
    if (numResults !== undefined) {
      if (typeof numResults !== "number" || numResults < 1) {
        return NextResponse.json(
          { error: "num must be a positive integer" },
          { status: 400 }
        );
      }
      options.numResults = Math.min(numResults, 100);
    }

    if (startIndex !== undefined) {
      if (typeof startIndex !== "number" || startIndex < 0) {
        return NextResponse.json(
          { error: "start must be a non-negative integer" },
          { status: 400 }
        );
      }
      options.startIndex = startIndex;
    }

    // Check if results are already cached
    let responseData;
    const cacheKey = query.toLowerCase().trim();
    
    const cachedData = getCachedResults(cacheKey);
    if (cachedData) {
      console.log(`[Cache HIT] Query: "${query}"`);
      responseData = cachedData;
    } else {
      console.log(`[Cache MISS] Query: "${query}" - Making API call...`);
      
      // Get results based on format from API
      if (format === "full") {
        responseData = await searchGoogleShopping(query, options);
      } else {
        // Default 'products' format
        responseData = await getShoppingResults(query, options);
      }
      
      // Save to cache for future requests
      saveCacheResults(cacheKey, responseData);
    }

    return NextResponse.json(responseData, { status: 200 });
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
