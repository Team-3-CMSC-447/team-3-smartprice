import { getProductAndPriceById } from "@/libs/database/dao/products"
import { Product } from "@/app/search/page";
//Route that shows additional information about the product
export default async function Page({ params }: { params: Promise<{product_id : number}>} ) {
    const product_id = (await params).product_id;

    //Products are stored in db upon search
    const product = getProductAndPriceById(product_id);
    
    if (product == null) {
        return <h1>Product Not Found</h1>;
    }
    
    return <Product {...product}></Product>
}