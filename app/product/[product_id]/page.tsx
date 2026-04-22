import PriceChart from "@/components/PriceChart";
import { getCompleteProductPriceHistory, getProductAndPriceById, ProductPriceEntry } from "@/libs/database/dao/products"
import Link from "next/link";

/**
 * Route that shows additional information about the product
 */
export default async function Page({ params }: { params: Promise<{product_id : number}>} ) {
    const id = (await params).product_id;

    // Products are stored in db upon search
    const product = getProductAndPriceById(id);
    
    if (product == null) {
        return <h1>Product Not Found</h1>;
    }

    const priceHistory = getCompleteProductPriceHistory(product.id) as ProductPriceEntry[];
    
    return (
        <div>
            <img src={product.thumbnail_url} alt={product.name} width={400}/><br></br>
            Name: {product.name}<br></br>
            Price: {product.latest_price}<br></br>
            Rating: {product.review_score === undefined ? "N/A" : product.review_score} from {product.reviews === undefined ? "N/A" : product.reviews} reviews<br></br>
            Seller: {product.retailer}<br></br>
            Link: <Link href={product.product_link}>View From Original Website</Link><br></br>
            <button>Add to Cart</button>
            <PriceChart history={priceHistory}></PriceChart>
        </div>
    );
}