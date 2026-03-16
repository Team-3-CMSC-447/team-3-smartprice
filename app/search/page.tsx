export default async function SearchPage({ searchParams, }: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const result = (await searchParams).query
    return <div>{result}</div>
}