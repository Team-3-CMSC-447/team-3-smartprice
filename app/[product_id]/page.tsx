import { getProductAndPriceById } from "@/libs/database/dao/products"
import Link from "next/link";
//Route that shows additional information about the product
export default async function Page({ params }: { params: Promise<{product_id : string}>} ) {
    const id = parseInt((await params).product_id);

    //Products are stored in db upon search
    const product = getProductAndPriceById(id);
    
    if (product == null) {
        return <h1>Product Not Found</h1>;
    }
    
    // TODO: Replace with actual user_id from session/authentication once implemented
    const user_id = 1;
    
    // Record that this user viewed this product (server-side)
    try {
        await fetch("http://localhost:3000/api/history/view", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id, product_id: id }),
        });
    } catch (err) {
        console.error("Error recording product view:", err);
    }
    
    return (<div>
        <img src={product.thumbnail_url} alt={product.name} width={400}/><br></br>
        Name: {product.name}<br></br>
        Price: {product.latest_price}<br></br>
        Rating: {product.review_score === undefined ? "N/A" : product.review_score} from {product.reviews === undefined ? "N/A" : product.reviews} reviews<br></br>
        Seller: {product.retailer}<br></br>
        Link: <Link href={product.product_link}>View From Original Website</Link><br></br>
        <button>Add to Cart</button></div>);
}