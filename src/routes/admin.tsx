import React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";

const getAdminData = createServerFn({ method: "GET" }).handler(async () => {
  // Overall stats
  const totalProducts = db("SELECT COUNT(*) as count FROM products")[0].count;
  const totalCustomers = db("SELECT COUNT(*) as count FROM customers")[0].count;
  const totalOrders = db("SELECT COUNT(*) as count FROM orders")[0].count;
  const totalRevenue = db("SELECT COALESCE(SUM(total), 0) as total FROM orders")[0].total;

  // Recent orders
  const recentOrders = db(`SELECT o.id, o.total, o.status, o.created_at, c.name as customer_name, c.email
    FROM orders o JOIN customers c ON o.customer_id = c.id ORDER BY o.created_at DESC LIMIT 10`);

  // Orders with items
  const ordersWithItems = recentOrders.map((order: any) => {
    const items = db(`SELECT oi.*, p.name as product_name, p.category FROM order_items oi
      JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ${order.id}`);
    return { ...order, items };
  });

  // Customer analytics
  const customerAnalytics = db(`SELECT c.id, c.name, c.email, c.created_at,
    COALESCE(SUM(o.total), 0) as total_spent,
    COUNT(o.id) as order_count,
    MAX(o.created_at) as last_order_date
    FROM customers c LEFT JOIN orders o ON c.id = o.customer_id
    GROUP BY c.id ORDER BY total_spent DESC LIMIT 20`);

  // Revenue by month
  const revenueByMonth = db(`SELECT strftime('%Y-%m', created_at) as month, SUM(total) as revenue
    FROM orders GROUP BY month ORDER BY month DESC LIMIT 12`);

  // Orders by status
  const ordersByStatus = db(`SELECT status, COUNT(*) as count FROM orders GROUP BY status`);

  // Products by category
  const productsByCategory = db(`SELECT category, COUNT(*) as count FROM products GROUP BY category`);

  return {
    stats: { totalProducts, totalCustomers, totalOrders, totalRevenue },
    recentOrders: ordersWithItems,
    customerAnalytics,
    revenueByMonth,
    ordersByStatus,
    productsByCategory,
  };
});

const getProducts = createServerFn({ method: "GET" }).handler(async () => {
  return db("SELECT * FROM products ORDER BY category, name");
});

export const Route = createFileRoute("/admin")({
  loader: async () => {
    const [adminData, products] = await Promise.all([
      getAdminData(),
      getProducts(),
    ]);
    return { adminData, products };
  },
  component: AdminPage,
});

function AdminPage() {
  const { adminData, products } = Route.useLoaderData();
  const [activeTab, setActiveTab] = React.useState<"dashboard" | "products" | "customers">("dashboard");

  const { stats, recentOrders, customerAnalytics, revenueByMonth, ordersByStatus, productsByCategory } = adminData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
        <span className="text-xs bg-luxe-dark text-white px-3 py-1 uppercase tracking-wider">LuxeLane</span>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-8 border-b border-gray-200">
        {(["dashboard", "products", "customers"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium uppercase tracking-wider transition-colors border-b-2 -mb-[1px] ${
              activeTab === tab
                ? "border-luxe-dark text-luxe-dark"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab === "dashboard" ? "Dashboard" : tab === "products" ? "Products" : "Customers"}
          </button>
        ))}
      </div>

      {activeTab === "dashboard" && (
        <DashboardTab stats={stats} recentOrders={recentOrders} revenueByMonth={revenueByMonth} ordersByStatus={ordersByStatus} productsByCategory={productsByCategory} />
      )}

      {activeTab === "products" && (
        <ProductsTab products={products} />
      )}

      {activeTab === "customers" && (
        <CustomersTab customers={customerAnalytics} />
      )}
    </div>
  );
}

function DashboardTab({ stats, recentOrders, revenueByMonth, ordersByStatus, productsByCategory }: any) {
  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Products" value={stats.totalProducts} color="bg-blue-50 text-blue-700" />
        <StatCard label="Customers" value={stats.totalCustomers} color="bg-green-50 text-green-700" />
        <StatCard label="Orders" value={stats.totalOrders} color="bg-purple-50 text-purple-700" />
        <StatCard label="Revenue" value={`$${Number(stats.totalRevenue).toFixed(2)}`} color="bg-luxe-gold/10 text-luxe-gold" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue by Month */}
        <div className="bg-white border border-gray-100 p-6">
          <h3 className="text-lg font-display font-bold mb-4">Revenue by Month</h3>
          {revenueByMonth.length === 0 ? (
            <p className="text-sm text-gray-500">No revenue data yet.</p>
          ) : (
            <div className="space-y-3">
              {revenueByMonth.map((row: any) => (
                <div key={row.month} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{row.month}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 md:w-48 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-luxe-gold h-2 rounded-full"
                        style={{ width: `${Math.min(100, (row.revenue / Math.max(...revenueByMonth.map((r: any) => r.revenue))) * 100)}%` }}
                      />
                    </div>
                    <span className="font-medium w-24 text-right">${Number(row.revenue).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders by Status */}
        <div className="bg-white border border-gray-100 p-6">
          <h3 className="text-lg font-display font-bold mb-4">Orders by Status</h3>
          <div className="space-y-3">
            {ordersByStatus.map((row: any) => (
              <div key={row.status} className="flex items-center justify-between text-sm">
                <span className="capitalize">{row.status}</span>
                <span className="font-medium">{row.count}</span>
              </div>
            ))}
            {ordersByStatus.length === 0 && <p className="text-sm text-gray-500">No orders yet.</p>}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-gray-100 p-6">
        <h3 className="text-lg font-display font-bold mb-4">Recent Orders</h3>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-gray-500">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="pb-3 font-medium text-gray-500">Order #</th>
                  <th className="pb-3 font-medium text-gray-500">Customer</th>
                  <th className="pb-3 font-medium text-gray-500">Items</th>
                  <th className="pb-3 font-medium text-gray-500">Total</th>
                  <th className="pb-3 font-medium text-gray-500">Status</th>
                  <th className="pb-3 font-medium text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order: any) => (
                  <tr key={order.id} className="border-b border-gray-100">
                    <td className="py-3 font-medium">#{order.id}</td>
                    <td className="py-3">
                      <div>{order.customer_name}</div>
                      <div className="text-xs text-gray-400">{order.email}</div>
                    </td>
                    <td className="py-3">
                      {order.items?.map((item: any, i: number) => (
                        <div key={i} className="text-xs">
                          {item.product_name} x{item.quantity}
                        </div>
                      ))}
                    </td>
                    <td className="py-3 font-medium">${Number(order.total).toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`text-xs font-medium uppercase px-2 py-1 ${
                        order.status === "completed" ? "bg-green-100 text-green-700" :
                        order.status === "shipped" ? "bg-blue-100 text-blue-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 text-xs">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className={`${color} p-4 md:p-6`}>
      <p className="text-xs uppercase tracking-wider opacity-70 mb-1">{label}</p>
      <p className="text-xl md:text-2xl font-bold">{value}</p>
    </div>
  );
}

function ProductsTab({ products }: { products: any[] }) {
  return (
    <div className="bg-white border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-display font-bold">All Products ({products.length})</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left">
              <th className="pb-3 font-medium text-gray-500">ID</th>
              <th className="pb-3 font-medium text-gray-500">Name</th>
              <th className="pb-3 font-medium text-gray-500">Category</th>
              <th className="pb-3 font-medium text-gray-500">Brand</th>
              <th className="pb-3 font-medium text-gray-500">Price</th>
              <th className="pb-3 font-medium text-gray-500">Size/Color</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product: any) => (
              <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 text-gray-400">{product.id}</td>
                <td className="py-3 font-medium">{product.name}</td>
                <td className="py-3">
                  <span className="text-xs bg-luxe-cream px-2 py-1 capitalize">{product.category}</span>
                </td>
                <td className="py-3 text-gray-600">{product.brand}</td>
                <td className="py-3 font-medium">${Number(product.price).toFixed(2)}</td>
                <td className="py-3 text-xs text-gray-500">
                  {product.size || "—"}
                  {product.size && product.color && product.color !== "N/A" ? " / " : ""}
                  {product.color && product.color !== "N/A" ? product.color : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CustomersTab({ customers }: { customers: any[] }) {
  return (
    <div className="bg-white border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-display font-bold">Customer Analytics ({customers.length})</h3>
      </div>
      {customers.length === 0 ? (
        <p className="text-sm text-gray-500">No customers yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="pb-3 font-medium text-gray-500">Customer</th>
                <th className="pb-3 font-medium text-gray-500">Email</th>
                <th className="pb-3 font-medium text-gray-500">Total Spent</th>
                <th className="pb-3 font-medium text-gray-500">Orders</th>
                <th className="pb-3 font-medium text-gray-500">Avg Order</th>
                <th className="pb-3 font-medium text-gray-500">Last Order</th>
                <th className="pb-3 font-medium text-gray-500">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c: any) => {
                const avgOrder = c.order_count > 0 ? Number(c.total_spent) / c.order_count : 0;
                return (
                  <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 font-medium">{c.name}</td>
                    <td className="py-3 text-gray-500 text-xs">{c.email}</td>
                    <td className="py-3 font-medium">${Number(c.total_spent).toFixed(2)}</td>
                    <td className="py-3">{c.order_count}</td>
                    <td className="py-3 text-gray-600">${avgOrder.toFixed(2)}</td>
                    <td className="py-3 text-xs text-gray-500">
                      {c.last_order_date ? new Date(c.last_order_date).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-3 text-xs text-gray-500">
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}