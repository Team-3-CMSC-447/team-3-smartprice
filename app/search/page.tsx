import { ProductAndLatestPrice } from "@/libs/api/search";
import Link from "next/link";
import { Suspense } from "react";
import Loading from "./loading";
import Product from "@/components/Product";

// Actually renders the page with results from the API
export default async function SearchPage({ searchParams, }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
    const params = await searchParams
    const query = (params.query as string) || ""
    const minPrice = (params.minPrice as string) || "";
    const maxPrice = (params.maxPrice as string) || "";
    const minRating = (params.minRating as string) || "";
    const maxRating = (params.maxRating as string) || "";
    // Default sorting algorithm
    const filter = (params.sortBy as string) || "price-low-to-high"

    // Set up API request
    const url = new URL("http://localhost:3000/api/search")
    url.searchParams.set("q", query)
    url.searchParams.set("filter", filter)
    url.searchParams.set("minPrice", minPrice);
    url.searchParams.set("maxPrice", maxPrice);
    url.searchParams.set("minRating", minRating);
    url.searchParams.set("maxRating", maxRating);

    // Make an API request
    const res = await fetch(url.toString())
    let items: ProductAndLatestPrice[] = []

    // Check if parsing API results was successful
    try {
        const json = await res.json();
        if (Array.isArray(json)) items = json;
        else console.warn("Warning:", json);
    } catch (err) {
        console.error("Error:", err);
    }

    // HTML
    return (
        <div>
            <Suspense fallback ={<Loading></Loading>}>
            <form method="get">

                {/* Sort dropdown */}
                <input type="hidden" name="query" value={query} />
                <label>
                    Sort By:{" "}
                    <select name="sortBy" defaultValue={filter}>
                        <option value="price-low-to-high">Price - low to high</option>
                        <option value="price-high-to-low">Price - high to low</option>
                        <option value="ratings-high-to-low">Rating - high to low</option>
                        <option value="ratings-best">Rating - best</option>
                    </select>
                </label>

                {/* Filter prices */}
                <label>
                    <div>
                        Filter by price:{" "}
                        <input type="number" name="minPrice" placeholder="min" defaultValue={minPrice} />
                        {" - "}
                        <input type="number" name="maxPrice" placeholder="max" defaultValue={maxPrice} />
                    </div>
                </label>

                {/* Filter ratings */}
                <label>
                    <div>
                        Filter by ratings:{" "}
                        <input type="number" name="minRating" placeholder="min" defaultValue={minRating} />
                        {" - "}
                        <input type="number" name="maxRating" placeholder="max" defaultValue={maxRating} />
                    </div>
                </label>

                <div>
                    <button type="submit">Apply</button>
                </div>
            </form>

            {items.map(item => (
                <div key={item.id} style={{ marginBottom: "1rem" }}>
                    <Product {...item} />
                </div>
            ))}
            </Suspense>
        </div>
    );
}
