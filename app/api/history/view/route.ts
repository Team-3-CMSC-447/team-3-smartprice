import { addProductView } from "@/libs/database/dao/productViewedHistory";
import { NextResponse } from "next/server";

/**
 * This API endpoint handles recording product views for a user
 * @param user_id The user's ID
 * @param product_id The product's ID
 * @returns A 200 if successful.
 */
export async function POST(req: Request) {
  try {
    const { user_id, product_id } = await req.json();

    if (!user_id || !product_id) {
      return NextResponse.json(
        { error: "Missing user_id or product_id" },
        { status: 400 }
      );
    }

    // Ensure both are parsed as numbers
    const userId = parseInt(String(user_id));
    const productId = parseInt(String(product_id));
    
    addProductView(userId, productId);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Error recording product view:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}