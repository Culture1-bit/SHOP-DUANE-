import React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";

const FALLBACK_ORDERS_KEY = "luxelane_orders";

/**
 * Creates an order in the database (or localStorage fallback).
 * Returns { orderId, created, method }.
 * When Stripe is connected, the lead will extend this to also
 * create a Stripe payment link and return the URL for redirect.
 */
const createOrder = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { customerId, items, total, shippingAddress, customerName, customerEmail } = data as {
    customerId: number;
    items: { productId: string; name: string; price: number; quantity: number; category: string }[];
    total: number;
    shippingAddress: string;
    customerName: string;
    customerEmail: string;
  };

  // Try DB first, fallback to localStorage
  try {
    const safeAddress = shippingAddress.replace(/'/g, "''");
    db(`INSERT INTO orders (customer_id, total, status, shipping_address) VALUES (${customerId}, ${total}, 'pending', '${safeAddress}')`);
    const orders = db(`SELECT MAX(id) as id FROM orders WHERE customer_id = ${customerId}`);
    const orderId = orders[0]?.id;
    for (const item of items) {
      db(`INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (${orderId}, ${item.productId}, ${item.quantity}, ${item.price})`);
    }
    return { orderId: orderId.toString(), created: true, method: "db" };
  } catch {
    // DB not available — save locally
    return {
      orderId: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      created: true,
      method: "local",
      customerName,
      customerEmail,
      shippingAddress,
      items,
      total,
      createdAt: new Date().toISOString(),
    };
  }
});

/**
 * STRIPE INTEGRATION HOOK (for when Stripe is connected):
 * After createOrder succeeds, call the lead to generate a payment link:
 *   const paymentLink = await create_payment_link({ amount: total, orderId });
 * Then redirect the customer to the Stripe hosted checkout page:
 *   window.location.href = paymentLink.url;
 * After payment, Stripe redirects back to /order-confirmation?orderId=...
 */

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  const customerStr = typeof window !== "undefined" ? localStorage.getItem("luxelane_customer") : null;
  const checkoutData = typeof window !== "undefined" ? sessionStorage.getItem("luxelane_checkout") : null;

  if (!customerStr) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-display font-bold mb-2">Sign In Required</h1>
          <p className="text-gray-500 mb-6">Please sign in to complete your purchase.</p>
          <Link to="/login" className="btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  if (!checkoutData) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-display font-bold mb-2">No Items to Checkout</h1>
          <p className="text-gray-500 mb-6">Your cart is empty.</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      </div>
    );
  }

  const customer = JSON.parse(customerStr);
  const { cart, subtotal, shipping, total } = JSON.parse(checkoutData);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const address = formData.get("address") as string;

    if (!address) {
      setError("Shipping address is required");
      setSubmitting(false);
      return;
    }

    try {
      const result = await createOrder({
        customerId: customer.id,
        items: cart.map((item: any) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          category: item.category,
        })),
        total,
        shippingAddress: address,
        customerName: customer.name,
        customerEmail: customer.email,
      });

      // Save locally if DB not available
      if (result.method === "local") {
        const existingOrders = JSON.parse(localStorage.getItem(FALLBACK_ORDERS_KEY) || "[]");
        existingOrders.unshift({ ...result, status: "pending", customerId: customer.id });
        localStorage.setItem(FALLBACK_ORDERS_KEY, JSON.stringify(existingOrders));
      }

      /**
       * STRIPE INTEGRATION POINT:
       * When Stripe is connected, the lead will create a payment link here:
       *
       *   const paymentLink = await create_payment_link({
       *     amount: total,
       *     orderId: result.orderId,
       *     customerEmail: customer.email,
       *   });
       *   window.location.href = paymentLink.url; // redirect to Stripe Checkout
       *   return; // stop here — Stripe handles the redirect back
       */

      // Clear cart
      localStorage.setItem("luxelane_cart", "[]");
      sessionStorage.removeItem("luxelane_checkout");
      sessionStorage.setItem("luxelane_last_order", JSON.stringify({ orderId: result.orderId }));

      /**
       * STRIPE INTEGRATION POINT:
       * When Stripe is connected, the lead will create a payment link and redirect:
       *
       *   const paymentLink = await create_payment_link({
       *     amount: total,
       *     orderId: result.orderId,
       *     customerEmail: customer.email,
       *   });
       *   window.location.href = paymentLink.url; // redirect to Stripe Checkout
       *   return; // stop here — Stripe redirects back
       */

      // Demo mode: redirect to confirmation page
      navigate({ to: "/order-confirmation", search: { orderId: result.orderId, status: "completed" } });
      setSubmitting(false);
    } catch (err: any) {
      setError("Failed to place order. Please try again.");
      setSubmitting(false);
    }
  };

  // Checkout Form
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h1 className="text-3xl font-display font-bold mb-2">Checkout</h1>
      <p className="text-gray-500 mb-8">Complete your order by filling in the shipping details below.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handlePlaceOrder} className="bg-white border border-gray-100 p-6">
            <h2 className="text-lg font-display font-bold mb-4">Shipping Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  defaultValue={customer.name}
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  defaultValue={customer.email}
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Shipping Address</label>
                <textarea
                  name="address"
                  required
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Street, City, State, ZIP Code"
                />
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm mt-4">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full mt-6 disabled:opacity-50 py-4 text-sm"
            >
              {submitting ? "Placing Order..." : `Place Order — $${total.toFixed(2)}`}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="bg-white border border-gray-100 p-6 h-fit">
          <h2 className="text-lg font-display font-bold mb-4">Order Summary</h2>
          <div className="space-y-3">
            {cart.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.name} <span className="text-gray-400">x{item.quantity}</span>
                </span>
                <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Shipping</span>
              <span>{shipping === 0 ? <span className="text-green-600">Free</span> : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}