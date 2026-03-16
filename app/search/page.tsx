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
    if (res) {
        console.log("API worked")
    }
    const data = await res.json();

    return <div>
        {data.map((item: { position: number, title: string, price: string }) => (
            <li key={item.position}>
                <h3>{item.title}</h3>
            </li>
        ))}
    </div>
}