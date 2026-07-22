import React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

const categoryIcons: Record<string, string> = {
  clothing: "👗",
  shoes: "👠",
  perfumes: "🌸",
  jewelry: "💎",
};

interface CartItem {
  productId: number;
  name: string;
  price: number;
  category: string;
  quantity: number;
}

function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("luxelane_cart") || "[]");
    setCart(stored);
    setLoaded(true);
  }, []);

  const updateQuantity = (productId: number, delta: number) => {
    setCart((prev) => {
      const updated = prev.map((item) => {
        if (item.productId === productId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      });
      localStorage.setItem("luxelane_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const removeItem = (productId: number) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.productId !== productId);
      localStorage.setItem("luxelane_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.setItem("luxelane_cart", "[]");
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 100 ? 0 : 9.99;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    const customerStr = localStorage.getItem("luxelane_customer");
    if (!customerStr) {
      navigate({ to: "/login" });
      return;
    }
    // Store cart in session for checkout
    sessionStorage.setItem("luxelane_checkout", JSON.stringify({ cart, subtotal, shipping, total }));
    navigate({ to: "/checkout" });
  };

  if (!loaded) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="text-gray-500">Loading cart...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h1 className="text-3xl font-display font-bold mb-8">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-display font-bold mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Looks like you haven't added anything yet.</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={item.productId} className="bg-white border border-gray-100 p-4 flex gap-4">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-3xl">{categoryIcons[item.category] || "✨"}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to="/products"
                    search={{ detail: item.productId }}
                    className="text-sm md:text-base font-medium hover:text-luxe-gold transition-colors line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-gray-400 uppercase mt-1">{item.category}</p>
                  <p className="text-sm font-semibold mt-1">${item.price.toFixed(2)}</p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, -1)}
                        className="w-8 h-8 border border-gray-300 flex items-center justify-center text-sm hover:bg-gray-50 transition-colors"
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, 1)}
                        className="w-8 h-8 border border-gray-300 flex items-center justify-center text-sm hover:bg-gray-50 transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-between items-center pt-2">
              <button onClick={clearCart} className="text-sm text-gray-500 hover:text-red-500 underline">
                Clear Cart
              </button>
              <Link to="/products" className="text-sm text-luxe-dark hover:text-luxe-gold underline">
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white border border-gray-100 p-6 h-fit">
            <h2 className="text-lg font-display font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    `$${shipping.toFixed(2)}`
                  )}
                </span>
              </div>
              {subtotal < 100 && subtotal > 0 && (
                <p className="text-xs text-gray-400">
                  Add ${(100 - subtotal).toFixed(2)} more for free shipping
                </p>
              )}
              <div className="border-t border-gray-200 pt-3 flex justify-between">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-lg">${total.toFixed(2)}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn-primary w-full mt-6">
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}