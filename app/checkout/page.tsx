import { ProductAndLatestPrice } from "@/libs/api/search";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { Cart, CartItem, getUserCart, clearCart, deleteItemFromUserCart } from "@/libs/database/dao/carts";
import { getProductAndPriceById } from "@/libs/database/dao/products";
import { getUserById, User } from "@/libs/database/dao/users";
import { getIronSession } from "iron-session";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

function CheckoutEntry({ id }: { id: number }){
    const product = getProductAndPriceById(id);
    return (
        <div>
            {product?.name}
            {product?.latest_price}
            {product?.retailer}
            {product?.product_link}
        </div>
    );
}

export default async function Page() {
    // Check if the user is currently logged in.
    const session = await getIronSession<SessionData>(
        await cookies(),
        sessionOptions,
    );
    const userId = session.user?.id;
    let user: User | null = userId ? getUserById(userId) : null;
    // If not logged in, redirect to homepage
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
            <h1 style={{lineHeight: '0'}}>Checkout</h1>
            {/* Conditionally render the cart UI container if cart contains at least 1 item */}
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

                        <button className='cartUiBtn' style={{ height: "40px", width: "80px" }}>Checkout</button>
                    </div>
                )
            }
            

            <div>
                {!isCartEmpty ? cart.items.map(item => (
                    <div key={item.id} style={{
                        marginBottom: "1rem",
                    }}>
                        <CheckoutEntry id={item.id}></CheckoutEntry>
                    </div>
                )):
                    <h2>Your Cart Is Empty</h2>
                }
            </div>
        </div>
    )
}