import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import React from "react";

export const Route = createFileRoute("/order-confirmation")({
  component: OrderConfirmationPage,
  validateSearch: (search: Record<string, unknown>) => ({
    orderId: (search.orderId as string) || "",
    status: (search.status as string) || "completed",
  }),
});

/**
 * STRIPE INTEGRATION:
 * When Stripe Checkout completes, Stripe redirects back here with:
 *   /order-confirmation?orderId=ORD-xxx&session_id=cs_xxx
 *
 * On this page, verify the payment session and update the order status:
 *   const session = await stripe.checkout.sessions.retrieve(session_id);
 *   if (session.payment_status === 'paid') {
 *     // Update order status to 'paid' in DB
 *   }
 */

function OrderConfirmationPage() {
  const { orderId, status } = useSearch({ from: "/order-confirmation" });

  // Also check localStorage for recent order
  const lastOrderStr = typeof window !== "undefined"
    ? sessionStorage.getItem("luxelane_last_order")
    : null;
  const lastOrder = lastOrderStr ? JSON.parse(lastOrderStr) : null;
  const displayId = orderId || lastOrder?.orderId || "Unknown";

  const isPaid = status === "completed" || status === "paid";

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="bg-white border border-gray-100 p-8 md:p-12">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
            isPaid ? "bg-green-100" : "bg-yellow-100"
          }`}>
            {isPaid ? (
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-8 h-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-display font-bold mb-2">
            {isPaid ? "Payment Successful!" : "Order Placed!"}
          </h1>
          <p className="text-gray-500 mb-2">
            {isPaid
              ? "Your payment has been confirmed."
              : "Thank you for your purchase."
            }
          </p>
          <p className="text-sm text-gray-400 mb-6">
            Order <span className="font-mono font-medium text-luxe-dark">#{displayId}</span>
          </p>

          <div className="bg-luxe-cream p-4 mb-6 text-left text-sm">
            <p className="font-medium mb-2">What happens next?</p>
            <ul className="space-y-1 text-gray-600">
              <li>• Your order is confirmed and being prepared</li>
              <li>• You'll receive a confirmation email shortly</li>
              <li>• Shipping typically takes 3-5 business days</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/profile" className="btn-primary">View Order History</Link>
            <Link to="/products" className="btn-secondary">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}