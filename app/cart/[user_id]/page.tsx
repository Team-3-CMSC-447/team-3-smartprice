import { ProductAndLatestPrice } from "@/libs/api/search";
import { Cart, CartItem, getUserCart, clearCart, deleteItemFromUserCart } from "@/libs/database/dao/carts";
import { getProductAndPriceById } from "@/libs/database/dao/products";
import { refresh } from "next/cache";
import Link from "next/link";
function removeItem(cartItem: CartItem) {
    deleteItemFromUserCart(cartItem.id)
    refresh()
}

function removeAllItems(user_id: number) {
    clearCart(user_id)
    refresh()
}
function CartItemComp(cartItem: CartItem) {
    const product: ProductAndLatestPrice | null = getProductAndPriceById(cartItem.product_id);
    if (product == null) {
        return <div>Product is not stored in database</div>
    }
    return <div>
        <Link href={`/product/${product.id}`}>
            <img src={product.thumbnail_url} alt={product.name} width={200} />
        </Link>
        <div>Name: {product.name}</div>
        <div>Price: ${product.latest_price}</div>
        <div>Rating: {product.review_score ?? 0} from {product.reviews ?? 0} reviews</div>
        <div>Seller: {product.retailer}</div>
        <div>Link: <a href={product.product_link}>View From Original Website</a></div>
        <div><button onClick={() => removeItem(cartItem)}>Remove Item</button></div>
    </div>
}

export default async function Page({ params }: { params: Promise<{ user_id: number }> }) {
    const user_id = (await params).user_id;
    const cart: Cart | null = getUserCart(user_id);

    if (cart == null) {
        return <h1>Your Cart Is Empty</h1>
    }
    return <div>
        <div><button onClick={() => removeAllItems(cart.user_id)} style={{ height: "40px", width: "80px" }} >Clear Cart</button></div>
        <div><button style={{ height: "40px", width: "80px" }}>Checkout</button></div>
        <div>{cart.items.map(item => (
            <div key={item.id} style={{ marginBottom: "1rem" }}>
                <CartItemComp {...item} />
            </div>
        ))}</div>
    </div>
}