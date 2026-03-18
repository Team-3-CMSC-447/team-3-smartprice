/*Front page of Smartprice
  - Navigate to login/register
  - Search for an item */
"use client"
import Image from "next/image";
import Form from "next/form"
export default function Home() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", paddingTop: "0px", paddingBottom: "0.5rem" }}>
        <Image
          src="/logo.png"
          alt="smartprice logo"
          width={907}
          height={360}
        />
      </div>

      <div style={{ textAlign: "center" }}>
        <Form action="/search">
          <input name="query" placeholder="Search Item" style={{ width: "25%", padding: "0.5rem" }} />
        </Form>
      </div>

    </div>
  );
}
