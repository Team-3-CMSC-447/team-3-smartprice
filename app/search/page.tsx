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
            <button>Add to Cart</button>
        </div>
    )
}

// Handles the actual search query
export default async function Page({ searchParams, }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
    const itemSearched = (await searchParams).query

    // Determines which sorting algorithm to use from the url, defaulted to sortByPriceDescending()
    const params = await searchParams
    const sortBy = (params.sortBy as string | undefined) || "price-desc"

    // API call
    const res = await fetch(`http://localhost:3000/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: itemSearched })
    });

    // Stores API query results
    const items: Array<Item> = await res.json();

    // Print search results as JSON
    console.log(items)

    // Find out which sorting option the user picked
    let sortedItems: Array<Item> = [...items];
    if (sortBy === "price-desc") sortedItems.sort(sortByPriceDescending);
    if (sortBy === "price-asc") sortedItems.sort(sortByPriceAscending);
    if (sortBy === "rating-desc") sortedItems.sort(sortByReviewsDescending);
    if (sortBy === "rating-asc") sortedItems.sort(sortByReviewsAscending);

    // HTML
    return (
        <div>
            <form method="get">
                <input type="hidden" name="query" value={itemSearched} />
                <label>
                    Sort By:{" "}
                    <select name="sortBy" defaultValue={sortBy}>
                        <option value="price-desc">Price - Low to High</option>
                        <option value="price-asc">Price - High to Low</option>
                        <option value="rating-desc">Rating - Low to High</option>
                        <option value="rating-asc">Rating - High to Low</option>
                    </select>
                </label>
                <button type="submit">Apply</button>
            </form>
            {sortedItems.map((item: Item) => (
                <div key={item.position} style={{ marginBottom: "1rem" }}>
                    <Product {...item} />
                </div>
            ))}

        </div>
    )
}