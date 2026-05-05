import { SessionData, sessionOptions } from "@/libs/auth/session";
import { Cart, getUserCart, clearCart } from "@/libs/database/dao/carts";
import { getProductAndPriceById } from "@/libs/database/dao/products";
import { getUserById, User } from "@/libs/database/dao/users";
import { getIronSession } from "iron-session";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import CartItem from "@/components/CartItem";

export default async function Page() {
    const session = await getIronSession<SessionData>(
        await cookies(),
        sessionOptions,
    );
    const userId = session.user?.id;
    let user: User | null = userId ? getUserById(userId) : null;
    if(!user) {
        redirect('/');
    }

    const cart: Cart | null = getUserCart(user?.id as number);
    const isCartEmpty = !cart || cart.items.length < 1;

    return (
        <div style={{
            width: '100%',
            textAlign: 'center'
        }}>
            <h1 style={{lineHeight: '0'}}>Your Cart</h1>
            {
                !isCartEmpty && (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '1rem',
                        marginBottom: '1rem'
                    }}>
                        <button className='cartUiBtn' onClick={async () => {
                            "use server"
                            clearCart(user?.id as number)
                            refresh()
                        }}
                            style={{ height: "40px", width: "80px" }}
                        >
                            Clear Cart
                        </button>

                        <Link href='/checkout'>
                            <button className='cartUiBtn' style={{ height: "40px", width: "80px" }} >Checkout</button>
                        </Link>
                    </div>
                )
            }
            

            <div>
                {!isCartEmpty ? cart.items.map(item => {
                    const product = getProductAndPriceById(item.product_id);
                    if (!product) return null;
                    return (
                        <div key={item.id} style={{ marginBottom: "1rem" }}>
                            <CartItem
                                cartItemId={item.id}
                                productId={product.id}
                                name={product.name}
                                latest_price={product.latest_price}
                                review_score={product.review_score ?? 0}
                                reviews={product.reviews ?? 0}
                                retailer={product.retailer}
                                product_link={product.product_link}
                                thumbnail_url={product.thumbnail_url}
                            />
                        </div>
                    );
                }) :
                    <h2>Your Cart Is Empty</h2>
                }
            </div>
        </div>
    )
}