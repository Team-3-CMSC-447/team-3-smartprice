<<<<<<< HEAD
import Link from "next/link"

// Represents a single product returned from the API
export interface Item {
    position: number
    title: string
    price: string
    extracted_price: number
    rating: number
    reviews: number
    seller: string
    product_id: string
    serpapi_product_id: string
    link: string
    source: string
    thumbnail: string
}

// Displays all search results based on price in descending order
function sortByPriceDescending(a: Item, b: Item): number {
    if (a.extracted_price != undefined && b.extracted_price != undefined) {
        return a.extracted_price - b.extracted_price;
    }
    let aPrice: number = parseFloat(a.price.substring(1));
    let bPrice: number = parseFloat(b.price.substring(1));
    return aPrice - bPrice;
}

// TODO: Stubbed code for sorting prices in ascending order
function sortByPriceAscending(a: Item, b: Item): number { return 0; }

// TODO: Stubbed code for sorting reviews in descending order
function sortByReviewsDescending(a: Item, b: Item): number { return 0; }

// TODO: Stubbed code for sorting reviews in ascending order
function sortByReviewsAscending(a: Item, b: Item): number { return 0; }

// Basically renders the product on screen
function Product(product: Item) {
    return (
        <div>
            <div>
                <Link href = {`/${product.serpapi_product_id}`}>
                    <img src={product.thumbnail} alt={product.title} />
                </Link>
            </div>
            Name: {product.title}<br></br>
            Price: {product.price}<br></br>
            Rating: {product.rating === undefined ? "N/A" : product.rating} from {product.reviews === undefined ? "N/A" : product.reviews} reviews<br></br>
            Seller: {product.source}<br></br>
            Link: {product.link}<br></br>
            Position: {product.position}<br></br>
=======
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
>>>>>>> 3f4498733e3b5f88f47ed9cb56e3fda46af44720
            <button>Add to Cart</button>
        </div>
    );
}

<<<<<<< HEAD
// Handles the actual search query
export default async function Page({ searchParams, }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
    const itemSearched = (await searchParams).query

    // Determines which sorting algorithm to use from the url, defaulted to sortByPriceDescending()
=======
// Actually renders the page with results from the API
export default async function SearchPage({ searchParams, }: {searchParams: Promise<{ [key: string]: string | string[] | undefined }>}) {
>>>>>>> 3f4498733e3b5f88f47ed9cb56e3fda46af44720
    const params = await searchParams
    const query = (params.query as string) || ""

    // Default sorting algorithm
    const filter = (params.sortBy as string) || "price-low-to-high"

<<<<<<< HEAD
    // Stores API query results
    const items: Array<Item> = await res.json();
=======
    // Set up API request
    const url = new URL("http://localhost:3000/api/search")
    url.searchParams.set("q", query)
    url.searchParams.set("filter", filter)
>>>>>>> 3f4498733e3b5f88f47ed9cb56e3fda46af44720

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

<<<<<<< HEAD
    // Find out which sorting option the user picked
    let sortedItems: Array<Item> = [...items];
    if (sortBy === "price-desc") sortedItems.sort(sortByPriceDescending);
    if (sortBy === "price-asc") sortedItems.sort(sortByPriceAscending);
    if (sortBy === "rating-desc") sortedItems.sort(sortByReviewsDescending);
    if (sortBy === "rating-asc") sortedItems.sort(sortByReviewsAscending);

=======
>>>>>>> 3f4498733e3b5f88f47ed9cb56e3fda46af44720
    // HTML
    return (
        <div>
            <form method="get">
<<<<<<< HEAD
                <input type="hidden" name="query" value={itemSearched} />
=======
                <input type="hidden" name="query" value={query} />
>>>>>>> 3f4498733e3b5f88f47ed9cb56e3fda46af44720
                <label>
                    Sort By:{" "}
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