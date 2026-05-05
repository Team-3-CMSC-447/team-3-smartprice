import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { SessionData, sessionOptions } from "@/libs/auth/session";
import {
  addItemToUserCart,
  getUserCartWithDetails,
  deleteItemFromUserCart,
  isCartItemOwner,
} from "@/libs/database/dao/carts";
import { getProductById } from "@/libs/database/dao/products";

export async function GET(req: Request) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  const userId = session.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const cart = getUserCartWithDetails(userId);
  if (!cart) {
    return NextResponse.json({ error: "Failed to fetch cart" }, { status: 500 });
  }
  return NextResponse.json({ success: true, cart }, { status: 200 });
}

export async function POST(req: Request) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  const userId = session.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const body = await req.json();
  const productId = Number(body.productId ?? body.product_id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }
  const product = getProductById(productId);
  if (!product) {
    return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  }
  const cartItemId = addItemToUserCart(userId, productId);
  if (!cartItemId) {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
  return NextResponse.json({ success: true, cartItemId, message: "Product added to cart" }, { status: 200 });
}

export async function DELETE(req: Request) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  const userId = session.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const body = await req.json();
  const cartItemId = Number(body.cartItemId ?? body.cart_item_id);
  if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
    return NextResponse.json({ error: "Invalid cart item ID" }, { status: 400 });
  }
  if (!isCartItemOwner(cartItemId, userId)) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }
  deleteItemFromUserCart(cartItemId);
  return NextResponse.json({ success: true, message: "Item removed from cart" }, { status: 200 });
}
