import { CircleCheck } from "lucide-react";
import Script from "next/script";

export default async function Order({ params }) {
  const { id } = await params;
  return (
    <div className="flex-1 bg-primary p-5 content-center md:justify-items-center">
      <div className="flex flex-col max-w-dvw p-8 border border-gray-400 rounded-2xl md:w-md">
        <div className="justify-items-center">
          <CircleCheck size={30} color="green" className="" />
          <h1 className="text-xl font-medium text-nowrap">
            Order Placed Successfully!
          </h1>
          <p className="text-sm text-gray-600">Thank you for you order.</p>
          <h3 className="font-medium">
            Order #
            <span
              id="copyOrder"
              data-order-id={id}
              className="underline duration-200 hover:text-blue-600 cursor-pointer"
            >
              {id}
            </span>
            <Script id="copyOrder" strategy="afterInteractive">
              {`
    document.addEventListener("click", async function(event) {
      const element = event.target.closest("#copyOrder");

      if (element) {
        try {
          await navigator.clipboard.writeText(element.dataset.orderId);
          console.log("Copied successfully");
        } catch (error) {
          console.error("Copy failed:", error);
        }
      }
    });
  `}
            </Script>
          </h3>
          <p className="px-3 pb-1 bg-orange-200 text-orange-400 font-medium text-sm rounded-2xl">
            pending
          </p>
        </div>
        <div className="border-t border-gray-300 mt-3 py-3">
          <h5 className="font-medium">Order Summary</h5>
          <div></div>
          <div className="border-t border-gray-300 mt-3 py-3">
            <div className="flex justify-between">
              <p>Subtotal</p>
              <p>999</p>
            </div>
            <div className="flex justify-between mt-2">
              <p>Delivery Charges</p>
              <p>999</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-300 mt-3 py-3">
          <div className="flex justify-between">
            <p className="font-medium">Total</p>
            <p>999</p>
          </div>
        </div>
        <div className="border-t border-gray-300 mt-3 py-3">
          <h5 className="font-medium">Delivery Information</h5>
          <p className="font-medium text-gray-600 mt-3">Payment Method</p>
          <p>Cash on Delivery</p>
          <p className="font-medium text-gray-600 mt-3">Delivery Address</p>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit. Deserunt
            rem pariatur eveniet aliquam nulla architecto quam maiores iste
            adipisci qui voluptate minima, obcaecati ratione tempore minus
            mollitia corporis sapiente ea.
          </p>
        </div>
      </div>
    </div>
  );
}
