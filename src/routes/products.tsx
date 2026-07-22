import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";

const FALLBACK_PRODUCTS = [
  {id:"cl-001",name:"Ivory Silk Blouse",category:"clothing",description:"Elegant silk blouse with relaxed fit.",price:185,brand:"LuxeLane",gender:"women",image:"/assets/clothing/womens-silk-blouse.jpg"},
  {id:"cl-002",name:"Navy Tailored Blazer",category:"clothing",description:"Sharp single-breasted blazer in premium wool.",price:420,brand:"LuxeLane",gender:"men",image:"/assets/clothing/mens-tailored-blazer.jpg"},
  {id:"cl-003",name:"White Linen Shirt",category:"clothing",description:"Essential linen button-down, breathable and refined.",price:145,brand:"LuxeLane",gender:"men",image:"/assets/clothing/mens-linen-shirt.jpg"},
  {id:"cl-004",name:"Burgundy Evening Gown",category:"clothing",description:"Show-stopping floor-length gown in deep burgundy satin.",price:780,brand:"LuxeLane",gender:"women",image:"/assets/clothing/womens-evening-gown.jpg"},
  {id:"cl-005",name:"Charcoal Cashmere Turtleneck",category:"clothing",description:"Ultra-soft cashmere turtleneck.",price:295,brand:"LuxeLane",gender:"men",image:"/assets/clothing/mens-cashmere-sweater.jpg"},
  {id:"cl-006",name:"Black Tailored Trousers",category:"clothing",description:"High-waisted wool crepe trousers.",price:230,brand:"LuxeLane",gender:"women",image:"/assets/clothing/womens-tailored-trousers.jpg"},
  {id:"sh-001",name:"Black Oxford Dress Shoes",category:"shoes",description:"Classic cap-toe Oxfords in polished black calfskin.",price:380,brand:"LuxeLane",gender:"men",image:"/assets/shoes/mens-oxford-shoes.jpg"},
  {id:"sh-002",name:"Nude Stiletto Pumps",category:"shoes",description:"Pointed-toe stiletto heels in nude patent leather.",price:295,brand:"LuxeLane",gender:"women",image:"/assets/shoes/womens-stiletto-heels.jpg"},
  {id:"sh-003",name:"White Premium Sneakers",category:"shoes",description:"Minimalist leather sneakers in pristine white.",price:220,brand:"LuxeLane",gender:"men",image:"/assets/shoes/mens-white-sneakers.jpg"},
  {id:"sh-004",name:"Cognac Knee-High Boots",category:"shoes",description:"Rich cognac leather knee-high boots.",price:520,brand:"LuxeLane",gender:"women",image:"/assets/shoes/womens-leather-boots.jpg"},
  {id:"sh-005",name:"Brown Suede Tassel Loafers",category:"shoes",description:"Italian-crafted suede loafers.",price:340,brand:"LuxeLane",gender:"men",image:"/assets/shoes/mens-loafers.jpg"},
  {id:"sh-006",name:"Cream & Gold Fashion Sneakers",category:"shoes",description:"Platform sneakers with gold accents.",price:310,brand:"LuxeLane",gender:"women",image:"/assets/shoes/womens-fashion-sneakers.jpg"},
  {id:"pf-001",name:"Rose Petal Eau de Parfum",category:"perfumes",description:"Romantic floral bouquet of rose, jasmine, and white musk.",price:185,brand:"LuxeLane",gender:"women",image:"/assets/perfumes/womens-floral-perfume.jpg"},
  {id:"pf-002",name:"Oud Noir Cologne",category:"perfumes",description:"Dark oud blended with amber and black pepper.",price:210,brand:"LuxeLane",gender:"men",image:"/assets/perfumes/mens-oud-cologne.jpg"},
  {id:"pf-003",name:"Cedar & Sage Eau de Toilette",category:"perfumes",description:"Fresh woody scent with cedarwood and sage.",price:155,brand:"LuxeLane",gender:"men",image:"/assets/perfumes/mens-woody-cologne.jpg"},
  {id:"pf-004",name:"Noir Minimal Eau de Parfum",category:"perfumes",description:"Androgynous scent of vetiver, leather, and smoked tea.",price:195,brand:"LuxeLane",gender:"unisex",image:"/assets/perfumes/unisex-niche-perfume.jpg"},
  {id:"pf-005",name:"Vanilla Orchid Perfume",category:"perfumes",description:"Warm gourmand notes of vanilla orchid and sandalwood.",price:175,brand:"LuxeLane",gender:"women",image:"/assets/perfumes/womens-gourmand-perfume.jpg"},
  {id:"pf-006",name:"Luxe Discovery Set",category:"perfumes",description:"Curated set of three miniature fragrances.",price:85,brand:"LuxeLane",gender:"unisex",image:"/assets/perfumes/perfume-gift-set.jpg"},
  {id:"jw-001",name:"Platinum Diamond Solitaire Ring",category:"jewelry",description:"Brilliant round-cut diamond set in platinum.",price:2800,brand:"LuxeLane",gender:"women",image:"/assets/jewelry/diamond-ring.jpg"},
  {id:"jw-002",name:"Gold Diamond Pendant Necklace",category:"jewelry",description:"Delicate 18K gold chain with diamond pendant.",price:890,brand:"LuxeLane",gender:"women",image:"/assets/jewelry/gold-necklace.jpg"},
  {id:"jw-003",name:"Blue Dial Automatic Watch",category:"jewelry",description:"Stainless steel automatic watch with sunburst blue dial.",price:1200,brand:"LuxeLane",gender:"men",image:"/assets/jewelry/luxury-watch.jpg"},
  {id:"jw-004",name:"South Sea Pearl Drop Earrings",category:"jewelry",description:"Lustrous South Sea pearls on 18K gold hooks.",price:650,brand:"LuxeLane",gender:"women",image:"/assets/jewelry/pearl-earrings.jpg"},
  {id:"jw-005",name:"Diamond Tennis Bracelet",category:"jewelry",description:"Continuous line of sparkling diamonds set in 18K gold.",price:1850,brand:"LuxeLane",gender:"women",image:"/assets/jewelry/gold-bracelet.jpg"},
  {id:"jw-006",name:"Emerald & Diamond Cocktail Ring",category:"jewelry",description:"Striking emerald-cut emerald surrounded by diamonds.",price:3400,brand:"LuxeLane",gender:"women",image:"/assets/jewelry/gemstone-cocktail-ring.jpg"},
];

const getProduct = createServerFn({ method: "GET" }).handler(async (id: number) => {
  try {
    const products = db(`SELECT * FROM products WHERE id = ${JSON.stringify(id)}`);
    return products.length > 0 ? products[0] : FALLBACK_PRODUCTS.find((p: any) => p.id === id) || null;
  } catch {
    return FALLBACK_PRODUCTS.find((p: any) => p.id === id) || null;
  }
});

export const Route = createFileRoute("/products")({
  loader: async () => {
    let products;
    try {
      products = db("SELECT * FROM products ORDER BY category, name");
    } catch {
      products = FALLBACK_PRODUCTS;
    }
    return { products };
  },
  component: ProductsPage,
  validateSearch: (search: Record<string, unknown>) => {
    return {
      category: (search.category as string) || "",
      detail: search.detail ? Number(search.detail) : undefined,
    };
  },
});

const categoryIcons: Record<string, string> = {
  clothing: "👗",
  shoes: "👠",
  perfumes: "🌸",
  jewelry: "💎",
};

function ProductsPage() {
  const { products } = Route.useLoaderData();
  const search = useSearch({ from: "/products" });
  const navigate = useNavigate();
  const [detailProduct, setDetailProduct] = React.useState<any>(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);

  const activeCategory = search.category || "";

  React.useEffect(() => {
    if (search.detail) {
      setLoadingDetail(true);
      getProduct(search.detail).then((product) => {
        setDetailProduct(product);
        setLoadingDetail(false);
      });
    } else {
      setDetailProduct(null);
    }
  }, [search.detail]);

  const categories = Array.from(new Set(products.map((p: any) => p.category)));

  const filtered = activeCategory
    ? products.filter((p: any) => p.category === activeCategory)
    : products;

  const openDetail = (productId: number) => {
    navigate({ to: "/products", search: { ...search, detail: productId } });
  };

  const closeDetail = () => {
    navigate({ to: "/products", search: { category: activeCategory || undefined } });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Page header */}
      <div className="mb-8 md:mb-10">
        <h1 className="section-title">
          {activeCategory
            ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}`
            : "All Products"}
        </h1>
        <p className="text-gray-500 mt-2">{filtered.length} items</p>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          to="/products"
          className={`px-4 py-2 text-sm font-medium uppercase tracking-wider transition-colors ${
            !activeCategory
              ? "bg-luxe-dark text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          All
        </Link>
        {categories.map((cat: string) => (
          <Link
            key={cat}
            to="/products"
            search={{ category: cat }}
            className={`px-4 py-2 text-sm font-medium uppercase tracking-wider transition-colors ${
              activeCategory === cat
                ? "bg-luxe-dark text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Product grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500">No products found in this category.</p>
          <Link to="/products" className="btn-primary mt-4 inline-block">
            View All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {filtered.map((product: any) => (
            <ProductCard key={product.id} product={product} onView={() => openDetail(product.id)} />
          ))}
        </div>
      )}

      {/* Product Detail Modal */}
      {detailProduct && (
        <ProductDetailModal product={detailProduct} onClose={closeDetail} loading={loadingDetail} />
      )}
    </div>
  );
}

function ProductCard({ product, onView }: { product: any; onView: () => void }) {
  return (
    <div className="product-card flex flex-col cursor-pointer" onClick={onView}>
      <div className="aspect-[3/4] bg-gray-100 overflow-hidden flex items-center justify-center">
        <div className="text-5xl opacity-50">
          {categoryIcons[product.category] || "✨"}
        </div>
      </div>
      <div className="p-3 md:p-4 flex flex-col flex-1">
        <span className="text-xs text-gray-400 uppercase tracking-wider">{product.brand}</span>
        <h3 className="text-sm md:text-base font-medium mt-1 line-clamp-1">{product.name}</h3>
        <p className="text-xs text-gray-500 mt-1 line-clamp-2 flex-1">{product.description}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm md:text-base font-semibold">${product.price.toFixed(2)}</span>
          <span className="text-xs text-luxe-gold font-medium uppercase tracking-wider">View</span>
        </div>
      </div>
    </div>
  );
}

function ProductDetailModal({ product, onClose, loading }: { product: any; onClose: () => void; loading: boolean }) {
  const handleAddToCart = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const quantity = parseInt(formData.get("quantity") as string) || 1;

    const cart = JSON.parse(localStorage.getItem("luxelane_cart") || "[]");
    const existing = cart.findIndex((item: any) => item.productId === product.id);
    if (existing >= 0) {
      cart[existing].quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
        quantity,
      });
    }
    localStorage.setItem("luxelane_cart", JSON.stringify(cart));

    const btn = form.querySelector("button") as HTMLButtonElement;
    const originalText = btn.innerHTML;
    btn.innerHTML = "✓ Added to Cart";
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="relative">
          <button onClick={onClose} className="absolute top-4 right-4 z-10 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-100">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        {loading ? (
          <div className="p-12 text-center"><p className="text-gray-500">Loading...</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-10">
            <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center">
              <div className="text-8xl opacity-30">{categoryIcons[product.category] || "✨"}</div>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-gray-400 uppercase tracking-wider mb-2">{product.brand}</span>
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-2">{product.name}</h2>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl md:text-3xl font-bold">${product.price.toFixed(2)}</span>
                {product.price > 100 && <span className="text-sm text-green-600 font-medium">Free Shipping</span>}
              </div>
              <div className="flex items-center gap-2 mb-6">
                <span className="inline-block bg-luxe-cream text-luxe-dark text-xs font-medium uppercase tracking-wider px-3 py-1">{product.category}</span>
                {product.size && <span className="inline-block bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1">{product.size}</span>}
                {product.color && product.color !== "N/A" && <span className="inline-block bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1">{product.color}</span>}
              </div>
              <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>
              <form onSubmit={handleAddToCart} className="space-y-4 mb-6">
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium">Quantity:</label>
                  <select name="quantity" className="border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-luxe-gold/30" defaultValue="1">
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <button type="submit" className="btn-primary w-full md:w-auto text-sm">Add to Cart</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React from "react";