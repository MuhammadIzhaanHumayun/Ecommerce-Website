import Prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";

export async function POST(request) {
  try {
    const prisma = Prisma();
    const data = await request.json();

    const {
      fullName,
      email,
      mobileNumber,
      deliveryAddress,
      paymentInformation,
      items,
    } = data;

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof mobileNumber !== "string" ||
      !mobileNumber.trim() ||
      typeof deliveryAddress !== "string" ||
      !deliveryAddress.trim() ||
      paymentInformation !== "Cash on Delivery" ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "Please provide all required information." },
        { status: 400 },
      );
    }

    const orderItems = await Promise.all(
      items.map(async (item) => {
        const productId = Number(item.id);
        const quantity = Number(item.quantity);
        const variantId =
          item.variantId == null ? null : Number(item.variantId);

        if (
          !Number.isInteger(productId) ||
          productId <= 0 ||
          !Number.isInteger(quantity) ||
          quantity <= 0 ||
          (variantId !== null &&
            (!Number.isInteger(variantId) || variantId <= 0))
        ) {
          throw new Error("Invalid cart item.");
        }

        const product = await prisma.product.findUnique({
          where: { id: productId },
          include: { variants: true },
        });

        if (!product) {
          throw new Error("A product in your cart no longer exists.");
        }

        const variant =
          variantId === null
            ? null
            : product.variants.find((v) => v.id === variantId);

        if (variantId !== null && !variant) {
          throw new Error("Invalid product variant.");
        }

        if (product.variants.length > 0 && !variant) {
          throw new Error("Please select a product variant.");
        }

        const price = Number(variant ? variant.price : product.price);

        if (!Number.isFinite(price) || price < 0) {
          throw new Error("Invalid product price.");
        }

        const priceCents = Math.round(price * 100);

        return {
          productId: product.id,
          productName: product.name,
          productImage: product.image,
          variantId: variant?.id ?? null,
          variantName: variant?.name ?? null,
          quantity,
          price: (priceCents / 100).toFixed(2),
          lineTotalCents: priceCents * quantity,
        };
      }),
    );

    const accessToken = randomBytes(32).toString("hex");

    const accessTokenHash = createHash("sha256")
      .update(accessToken)
      .digest("hex");

    const totalCents = orderItems.reduce(
      (sum, item) => sum + item.lineTotalCents,
      0,
    );

    const deliveryCents = 10000;

    const order = await prisma.order.create({
      data: {
        fullName: fullName.trim(),
        email: typeof email === "string" && email.trim() ? email.trim() : null,
        mobileNumber: mobileNumber.trim(),
        deliveryAddress: deliveryAddress.trim(),
        paymentInformation,
        total: (totalCents / 100).toFixed(2),
        deliveryCharges: (deliveryCents / 100).toFixed(2),
        grandTotal: ((totalCents + deliveryCents) / 100).toFixed(2),
        accessTokenHash,

        items: {
          create: orderItems.map(({ lineTotalCents, ...item }) => item),
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        accessToken,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Order creation error:", error);

    return NextResponse.json(
      {
        error: error.message || "Failed to place order.",
      },
      { status: 500 },
    );
  }
}
