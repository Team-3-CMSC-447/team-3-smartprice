import {getProductAndPriceById} from "@/libs/database/dao/products" 
//Shows more information about a specific product
export default function Page({ pid }: { pid: number }) {
    const product = getProductAndPriceById(pid)
    if(product == null){
        return <h1>Product Not Found</h1>
    }
    return <div>
        <img src={product.thumbnail_url} alt={product.name} />
        Name: {product.name}<br></br>
        Price: {product.latest_price}<br></br>
        Rating: {product.review_score === undefined ? "N/A" : product.review_score} from {product.reviews === undefined ? "N/A" : product.reviews} reviews<br></br>
        Seller: {product.retailer}<br></br>
        Link: {product.product_link}<br></br>
        <button>Add to Cart</button></div>
}