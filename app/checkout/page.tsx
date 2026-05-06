import { SessionData, sessionOptions } from "@/libs/auth/session";
import { Cart, deleteItemFromUserCart, getUserCart, } from "@/libs/database/dao/carts";
import { getProductAndPriceById } from "@/libs/database/dao/products";
import { getUserById, User } from "@/libs/database/dao/users";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

function CheckoutEntry({ product_id, cart_item_id }: { product_id: number, cart_item_id: number }){
    const product = getProductAndPriceById(product_id);
    return (
        <div>
            <h2 style={{lineHeight: 0}}>{product?.name}</h2>
            <div style={{display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '1rem', justifyContent: 'center'}}>
                <h3 style={{margin: 0}}>Price: ${product?.latest_price}</h3>
                <a href={product?.product_link}>Purchase from {product?.retailer}</a>
                <button className='cartUiBtn' style={{ padding: '0rem 0.2rem' }} 
                    onClick={async () => {
                        "use server"
                        deleteItemFromUserCart(cart_item_id)
                        revalidatePath("/", "layout")
                }}>
                    ✔️Confirm purchase
                </button>
            </div>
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
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
            }}>
                <p style={{ maxWidth: '30%', margin: 0}}>
                    Please checkout each product by visiting their retailer's site.
                    Once you've placed your order, return to this site and mark the item as "Done".
                </p>
                <Link href="/cart">
                    Back to cart
                </Link>
            </div>
            
            <div style={{marginTop: '4rem'}}>
                {!isCartEmpty ? cart.items.map(item => (
                    <div key={item.id} style={{
                        marginBottom: "4rem",
                    }}>
                        <CheckoutEntry product_id={item.product_id} cart_item_id={item.id}></CheckoutEntry>
                    </div>
                )):
                    <>
                        <h2>You're all set!</h2>
                        <Link href="/">
                            Return home
                        </Link>
                    </>
                }
            </div>
        </div>
    )
}