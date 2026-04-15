import { getRecentViewedProducts } from "@/libs/database/dao/productViewedHistory";
import { NextResponse } from "next/server";

/**
 * This API endpoint handles getting viewed product history as JSON array
 * @param user_id The user's ID
 * @returns A 200 if successful.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get("user_id");

    if (!user_id) {
      return NextResponse.json(
        { error: "user_id parameter required" },
        { status: 400 }
      );
    }

    const products = getRecentViewedProducts(parseInt(user_id));

    return NextResponse.json(products, { status: 200 });
  } catch (err) {
    console.error("Error fetching product history:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}