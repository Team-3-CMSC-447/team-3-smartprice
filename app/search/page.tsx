interface Item {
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
function sortByPriceDescending(a: Item, b: Item): number {
    if(a.extracted_price != undefined && b.extracted_price != undefined){
        return a.extracted_price - b.extracted_price;
    }
    let aPrice: number = parseFloat(a.price.substring(1));
    let bPrice: number = parseFloat(b.price.substring(1));
    return aPrice - bPrice;
}

function Product(product: Item) {
    return (
        <div>
            <div><img src={product.thumbnail} alt={product.title} /></div>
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

export default async function SearchPage({ searchParams, }: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const itemSearched = (await searchParams).query
    const res = await fetch(`http://localhost:3000/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: itemSearched })
    });

    const items : Array<Item> = await res.json();
    console.log(items)
    return <div>
        {items.sort((a: Item, b: Item) => sortByPriceDescending(a, b)).
            map((item: Item) =>
                <div key={item.position} style={{ marginBottom: '1rem' }}>
                    <Product {...item}></Product>
                </div>)
        }
    </div>
}