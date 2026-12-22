import Prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { createHash } from "crypto";

export async function GET(request, { params }) {
  try {
    const prisma = Prisma();
    const { id } = await params;

    const orderId = Number(id);
    const token = request.nextUrl.searchParams.get("token");

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !token ||
      token.length !== 64
    ) {
      return NextResponse.json(
        { error: "Order not found or access denied." },
        { status: 404 },
      );
    }

    const accessTokenHash = createHash("sha256").update(token).digest("hex");

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        accessTokenHash,
      },
      select: {
        id: true,
        fullName: true,
        status: true,
        total: true,
        deliveryCharges: true,
        grandTotal: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            productName: true,
            productImage: true,
            variantName: true,
            quantity: true,
            price: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or access denied." },
        { status: 404 },
      );
    }

    if (order.status.toLowerCase() === "delivered") {
      return NextResponse.json(
        { error: "This order is no longer available." },
        { status: 410 },
      );
    }

    return NextResponse.json(order, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Order retrieval error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve order." },
      { status: 500 },
    );
  }
}
