import {
  filterByPriceLowToHigh,
  filterByPriceHighToLow,
  filterByRatingsHighToLow,
  filterByRatingsBest,
} from "@/libs/api/filter";
import { ProductAndLatestPrice } from "@/libs/api/search";

// Represents a single product from the API
function Product(product: ProductAndLatestPrice) {
    return (
        <div>
            <img src={product.thumbnail_url} alt={product.name} width={200} />
            <div>Name: {product.name}</div>
            <div>Price: ${product.latest_price}</div>
            <div>Rating: {product.review_score ?? 0} from {product.reviews ?? 0} reviews</div>
            <div>Seller: {product.retailer}</div>
            <div>Link: <a href={product.product_link}>View</a></div>
            <div>Position: {product.id}</div>
            <button>Add to Cart</button>
        </div>
    );
}

// Actually renders the page with results from the API
export default async function SearchPage({ searchParams, }: {searchParams: Promise<{ [key: string]: string | string[] | undefined }>}) {
    const params = await searchParams
    const query = (params.query as string) || ""

    // Default sorting algorithm
    const filter = (params.sortBy as string) || "price-low-to-high"

    // Set up API request
    const url = new URL("http://localhost:3000/api/search")
    url.searchParams.set("q", query)
    url.searchParams.set("filter", "price-low-to-high")

    // Make an API request
    // const res = await fetch(url.toString())
    const res = await fetch(url.toString(), {
        next: { revalidate: 300 }
    })
    let items: ProductAndLatestPrice[] = []
    
    // Check if parsing API results was successful
    try {
        const json = await res.json();
        if (Array.isArray(json)) items = json;
        else console.warn("Warning:", json);
    } catch (err) {
        console.error("Error:", err);
    }

    switch (filter) {
        case "price-low-to-high":
            items = filterByPriceLowToHigh(items)
            break
        case "price-high-to-low":
            items = filterByPriceHighToLow(items)
            break
        case "ratings-high-to-low":
            items = filterByRatingsHighToLow(items)
            break
        case "ratings-best":
            items = filterByRatingsBest(items)
            break
    }

    // HTML
    return (
        <div>
            <form method="get">
                <input type="hidden" name="query" value={query} />

                {/* Displays sorting dropdown for every option */}
                <label>
                    Sort by:
                    <select name="sortBy" defaultValue={filter}>
                        <option value="price-low-to-high">Price - low to high</option>
                        <option value="price-high-to-low">Price - high to low</option>
                        <option value="ratings-high-to-low">Rating - high to low</option>
                        <option value="ratings-best">Rating - best</option>
                    </select>
                </label>
                
                <button type="submit">Apply</button>
            </form>

            {items.map(item => (
                <div key={item.id} style={{ marginBottom: "1rem" }}>
                    <Product {...item} />
                </div>
            ))}
        </div>
    );
}