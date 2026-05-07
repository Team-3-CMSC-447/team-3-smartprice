import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import { cookies } from "next/headers";
import { getUserCartWithDetails, isCartItemOwner, deleteItemFromUserCart, addItemToUserCart } from "@/libs/database/dao/carts";
import { getProductById } from "@/libs/database/dao/products";

export async function GET() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  const userId = session.user?.id;

  if (!userId) {
    return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
  }

  const cart = getUserCartWithDetails(userId);
  if (!cart) {
    return NextResponse.json({ success: false, error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ success: true, cart });
}

export async function POST(request: NextRequest) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  const userId = session.user?.id;

  if (!userId) {
    return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const productId = body.productId;

  if (!productId || typeof productId !== "number") {
    return NextResponse.json({ success: false, error: "Invalid product" }, { status: 400 });
  }

  const product = getProductById(productId);
  if (!product) {
    return NextResponse.json({ success: false, error: "Invalid product" }, { status: 400 });
  }

  const cartItemId = addItemToUserCart(userId, productId);
  if (cartItemId === null) {
    return NextResponse.json({ success: false, error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ success: true, cartItemId, message: "Product added to cart" });
}

export async function DELETE(request: NextRequest) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  const userId = session.user?.id;

  if (!userId) {
    return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const cartItemId = body.cartItemId;

  if (!cartItemId || typeof cartItemId !== "number") {
    return NextResponse.json({ success: false, error: "Item not found" }, { status: 400 });
  }

  const isOwner = isCartItemOwner(cartItemId, userId);
  if (!isOwner) {
    return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });
  }

  deleteItemFromUserCart(cartItemId);

  return NextResponse.json({ success: true, message: "Item removed from cart" });
}
