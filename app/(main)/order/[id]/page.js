import { CircleCheck, Copy, Package } from "lucide-react";
import Prisma from "@/lib/prisma";
import { createHash } from "crypto";
import Script from "next/script";

export const dynamic = "force-dynamic";

export default async function Order({ params, searchParams }) {
  const { id } = await params;
  const { token } = await searchParams;

  // Validate order ID and token.
  const orderId = Number(id);

  if (
    !Number.isInteger(orderId) ||
    orderId <= 0 ||
    typeof token !== "string" ||
    token.length !== 64
  ) {
    return <Unavailable />;
  }

  try {
    const prisma = Prisma();

    // Hash the supplied token.
    const accessTokenHash = createHash("sha256").update(token).digest("hex");

    // Verify ownership and retrieve the order.
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        accessTokenHash,
      },
      include: {
        items: true,
      },
    });

    if (!order || order.status.toLowerCase() === "delivered") {
      return <Unavailable />;
    }

    const formatPrice = (price) =>
      `Rs. ${Number(price).toLocaleString("en-PK", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })}`;

    return (
      <div className="flex-1 bg-primary p-5 content-center md:justify-items-center">
        <div className="flex flex-col max-w-dvw p-8 border border-gray-400 rounded-2xl md:w-md">
          {/* Order Confirmation */}
          <div className="justify-items-center">
            <CircleCheck size={30} color="green" />

            <h1 className="text-xl font-medium text-nowrap">
              Order Placed Successfully!
            </h1>

            <p className="text-sm text-gray-600">Thank you for your order.</p>

            <h3 className="font-medium">
              Order #
              <span
                id="copyOrder"
                data-order-id={order.id}
                className="underline duration-200 hover:text-blue-600 cursor-pointer"
              >
                {order.id}
              </span>
              <Script id="copyOrder" strategy="afterInteractive">
                {`
                  document.addEventListener("click", async function(event) {
                    const orderLink = window.location.href;
                      try {
                        await navigator.clipboard.writeText(orderLink);
                        console.log("Copied successfully");
                      } catch (error) {
                        console.error("Copy failed:", error);
                      }
                  });
                `}
              </Script>
            </h3>

            <p className="px-3 pb-1 bg-orange-200 text-orange-400 font-medium text-sm rounded-2xl">
              {order.status}
            </p>
          </div>

          {/* Order Summary */}
          <div className="border-t border-gray-300 mt-3 py-3">
            <h5 className="font-medium">Order Summary</h5>

            <div className="mt-3 space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-3">
                  <div className="flex-1">
                    <p className="font-medium">{item.productName}</p>

                    {item.variantName && (
                      <p className="text-sm text-gray-500">
                        {item.variantName}
                      </p>
                    )}

                    <p className="text-sm text-gray-500">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>

                  <p className="font-medium">
                    {formatPrice(Number(item.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-300 mt-3 py-3">
              <div className="flex justify-between">
                <p>Subtotal</p>
                <p>{formatPrice(order.total)}</p>
              </div>

              <div className="flex justify-between mt-2">
                <p>Delivery Charges</p>
                <p>{formatPrice(order.deliveryCharges)}</p>
              </div>
            </div>
          </div>

          {/* Grand Total */}
          <div className="border-b border-gray-300 mt-3 py-3">
            <div className="flex justify-between">
              <p className="font-medium">Total</p>
              <p className="font-medium">{formatPrice(order.grandTotal)}</p>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="border-t border-gray-300 mt-3 py-3">
            <h5 className="font-medium">Delivery Information</h5>

            <p className="font-medium text-gray-600 mt-3">Customer Name</p>
            <p>{order.fullName}</p>

            <p className="font-medium text-gray-600 mt-3">Payment Method</p>
            <p>{order.paymentInformation}</p>

            <p className="font-medium text-gray-600 mt-3">Delivery Address</p>
            <p>{order.deliveryAddress}</p>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Order page error:", error);
    return <Unavailable />;
  }
}

function Unavailable() {
  return (
    <div className="flex-1 bg-primary flex flex-col items-center justify-center p-5 text-center">
      <Package size={40} className="text-gray-500 mb-3" />

      <h1 className="text-xl font-semibold">Order Unavailable</h1>

      <p className="text-sm text-gray-600 mt-2">
        This order link is invalid, expired, or no longer available.
      </p>
    </div>
  );
}
