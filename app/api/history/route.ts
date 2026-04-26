import { getRecentViewedProducts, addProductView } from "@/libs/database/dao/productViewedHistory";
import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { SessionData, sessionOptions } from "@/libs/auth/session";

/**
 * This API endpoint handles getting viewed product history as JSON array
 * @returns A 200 and json list of history products if successful.
 */
export async function GET(req: Request) {
  try {
    // Get user's ID
    const res = NextResponse.json({});
    const session = await getIronSession<SessionData>(req, res, sessionOptions);
    const userId = session.user?.id;

    // If user's ID is invalid then return error
    if (!userId) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 400 }
      );
    }
    
    // Return products in user's history
    const products = getRecentViewedProducts(userId);
    return NextResponse.json(products, { status: 200 });
  } catch (err) {
    console.error("Error fetching product history:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * This API endpoint handles adding a product to a user's history
 * @returns A 200 and adds product to history is successful.
 */
export async function POST(req: Request) {
  try {
    // Get user's ID
    const res = NextResponse.json({});
    const session = await getIronSession<SessionData>(req, res, sessionOptions);
    const userId = session.user?.id;
    
    // If user's ID is invalid then return error
    if (!userId) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 400 }
      );
    }

    // Get product ID
    const { product_id } = await req.json();
    const productId = Number(product_id);

    // If product's ID is invalid then return error
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }
    
    // Add product to user's history and return successful
    addProductView(userId, productId);
    return NextResponse.json({ success: true }, {status: 200});
  } catch (err) {
    console.error("Error adding product view:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}