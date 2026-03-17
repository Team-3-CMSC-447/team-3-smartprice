import Image from "next/image";
import Link from "next/link";
function sortByPrice(a: any, b: any): number {
    let aPrice: number = parseFloat(a.price.substring(1));
    let bPrice: number = parseFloat(b.price.substring(1));
    return aPrice - bPrice;
}

export default async function SearchPage({ searchParams, }: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const item = (await searchParams).query
    console.log(item)
    const res = await fetch(`http://localhost:3000/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: item })
    });

    const items = await res.json();
    console.log(items)
    return <div>
        {items.sort((a: Object, b: Object) => sortByPrice(a, b)).
            map((item: { title: string, price: string, position: number, link: string }) =>
                <div style={{marginBottom: '1rem'}}>
                <div key={item.position}>
                    Name: {item.title}<br></br>
                    Price: {item.price}<br></br>
                </div></div>)
        }
    </div>
}