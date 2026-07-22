import React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";

const FALLBACK_ORDERS_KEY = "luxelane_orders";

const getCustomerData = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { customerId } = data as { customerId: number };

  let customer = null;
  try {
    const customers = db(`SELECT id, email, name, created_at FROM customers WHERE id = ${customerId}`);
    customer = customers.length > 0 ? customers[0] : null;
  } catch {
    customer = null;
  }

  // Try to get orders from DB
  let ordersFromDb: any[] = [];
  try {
    const orders = db(`SELECT o.*, (SELECT SUM(oi.price * oi.quantity) FROM order_items oi WHERE oi.order_id = o.id) as item_total
      FROM orders o WHERE o.customer_id = ${customerId} ORDER BY o.created_at DESC`);
    ordersFromDb = orders.map((order: any) => {
      let items: any[] = [];
      try {
        items = db(`SELECT oi.*, p.name as product_name, p.category FROM order_items oi
          JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ${order.id}`);
      } catch {}
      return { ...order, items };
    });
  } catch {
    ordersFromDb = [];
  }

  const totalSpent = ordersFromDb.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
  const orderCount = ordersFromDb.length;
  const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;

  return {
    customer: customer || { id: customerId, name: "", email: "", created_at: new Date().toISOString() },
    orders: ordersFromDb,
    analytics: {
      totalSpent,
      orderCount,
      avgOrderValue,
      memberSince: customer?.created_at || new Date().toISOString(),
    }
  };
});

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();

  const customerStr = typeof window !== "undefined" ? localStorage.getItem("luxelane_customer") : null;

  if (!customerStr) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">🔐</div>
          <h1 className="text-2xl font-display font-bold mb-2">Sign In Required</h1>
          <p className="text-gray-500 mb-6">Please sign in or create an account to view your profile.</p>
          <div className="flex gap-4 justify-center">
            <Link to="/login" className="btn-primary">Sign In</Link>
            <Link to="/signup" className="btn-secondary">Create Account</Link>
          </div>
        </div>
      </div>
    );
  }

  return <ProfileDashboard customerStr={customerStr} />;
}

function ProfileDashboard({ customerStr }: { customerStr: string }) {
  const customer = JSON.parse(customerStr);
  const [data, setData] = React.useState<any>(null);
  const [localOrders, setLocalOrders] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const navigate = useNavigate();

  React.useEffect(() => {
    // Load local orders
    const stored = JSON.parse(localStorage.getItem(FALLBACK_ORDERS_KEY) || "[]");
    const customerOrders = stored.filter((o: any) => o.customerId === customer.id);
    setLocalOrders(customerOrders);

    // Try to load from DB
    getCustomerData({ customerId: customer.id }).then((result) => {
      setData(result);
      setLoading(false);
    });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("luxelane_token");
    localStorage.removeItem("luxelane_customer");
    navigate({ to: "/" });
  };

  // Merge DB orders with local orders
  const allOrders = [
    ...(data?.orders || []).map((o: any) => ({
      ...o,
      id: `db-${o.id}`,
      _source: "db",
    })),
    ...localOrders.map((o: any) => ({
      id: o.orderId,
      total: o.total,
      status: o.status || "completed",
      created_at: o.createdAt || new Date().toISOString(),
      items: (o.items || []).map((item: any, idx: number) => ({
        id: `local-${idx}`,
        product_name: item.name,
        price: item.price,
        quantity: item.quantity,
        category: item.category,
      })),
      _source: "local",
    })),
  ];

  // Calculate analytics from all orders
  const totalSpent = allOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
  const orderCount = allOrders.length;
  const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Profile header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">My Profile</h1>
          <p className="text-gray-500 mt-1">{customer.email}</p>
          <p className="text-xs text-gray-400 mt-1">
            Member since {new Date().toLocaleDateString()}
          </p>
        </div>
        <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-500 underline">
          Sign Out
        </button>
      </div>

      {/* Analytics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="bg-white border border-gray-100 p-4 md:p-6">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Total Spent</p>
          <p className="text-2xl md:text-3xl font-bold">${totalSpent.toFixed(2)}</p>
        </div>
        <div className="bg-white border border-gray-100 p-4 md:p-6">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Orders</p>
          <p className="text-2xl md:text-3xl font-bold">{orderCount}</p>
        </div>
        <div className="bg-white border border-gray-100 p-4 md:p-6">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Avg Order</p>
          <p className="text-2xl md:text-3xl font-bold">${avgOrderValue.toFixed(2)}</p>
        </div>
        <div className="bg-white border border-gray-100 p-4 md:p-6">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Status</p>
          <p className="text-lg md:text-xl font-medium text-green-600 mt-1">Active</p>
        </div>
      </div>

      {/* Order History */}
      <div className="mb-10">
        <h2 className="text-xl font-display font-bold mb-4">Order History</h2>
        {allOrders.length === 0 ? (
          <div className="bg-white border border-gray-100 p-8 text-center">
            <p className="text-gray-500 mb-4">No orders yet</p>
            <Link to="/products" className="btn-primary text-sm">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {allOrders.map((order: any) => (
              <div key={order.id} className="bg-white border border-gray-100 p-4 md:p-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-sm font-medium">Order #{order.id}</span>
                    <span className="text-xs text-gray-400 ml-3">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium uppercase tracking-wider px-2 py-1 ${
                      order.status === "completed" ? "bg-green-100 text-green-700" :
                      order.status === "shipped" ? "bg-blue-100 text-blue-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>
                      {order.status}
                    </span>
                    {order._source === "local" && (
                      <span className="text-xs text-gray-400">(demo)</span>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span>{item.product_name || item.name} <span className="text-gray-400">x{item.quantity}</span></span>
                      <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between">
                  <span className="text-sm font-medium">Total</span>
                  <span className="text-sm font-bold">${(order.total || 0).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Account Info */}
      <div className="bg-white border border-gray-100 p-6">
        <h2 className="text-xl font-display font-bold mb-4">Account Details</h2>
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-4">
            <span className="text-gray-500 w-24">Name:</span>
            <span className="font-medium">{customer.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-500 w-24">Email:</span>
            <span className="font-medium">{customer.email}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-500 w-24">Joined:</span>
            <span className="font-medium">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}