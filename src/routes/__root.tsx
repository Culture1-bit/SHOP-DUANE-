import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  Link,
  useRouterState,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "~/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "LuxeLane — Premium Fashion & Lifestyle" },
      { name: "description", content: "Curated premium fashion, footwear, fragrances, and jewelry. Discover your style at LuxeLane." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" },
    ],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6">
      <h1 className="text-6xl font-display font-bold">404</h1>
      <p className="text-gray-500">Page not found</p>
      <Link to="/" className="btn-primary mt-4">Back to Home</Link>
    </div>
  ),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <Scripts />
      </body>
    </html>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="font-display text-2xl md:text-3xl font-bold tracking-tight text-luxe-dark">
            Luxe<span className="text-luxe-gold">Lane</span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/products" className="text-sm font-medium text-gray-700 hover:text-luxe-dark uppercase tracking-wider transition-colors">
              All
            </Link>
            <Link to="/products?category=clothing" className="text-sm font-medium text-gray-700 hover:text-luxe-dark uppercase tracking-wider transition-colors">
              Clothing
            </Link>
            <Link to="/products?category=shoes" className="text-sm font-medium text-gray-700 hover:text-luxe-dark uppercase tracking-wider transition-colors">
              Shoes
            </Link>
            <Link to="/products?category=perfumes" className="text-sm font-medium text-gray-700 hover:text-luxe-dark uppercase tracking-wider transition-colors">
              Fragrances
            </Link>
            <Link to="/products?category=jewelry" className="text-sm font-medium text-gray-700 hover:text-luxe-dark uppercase tracking-wider transition-colors">
              Jewelry
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <Link to="/cart" className="text-gray-700 hover:text-luxe-dark transition-colors p-2" aria-label="Cart">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
            </Link>
            <Link to="/profile" className="text-gray-700 hover:text-luxe-dark transition-colors p-2" aria-label="Account">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </Link>
            {/* Mobile menu button */}
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}

function MobileMenu() {
  return (
    <details className="md:hidden group">
      <summary className="list-none p-2 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
      </summary>
      <div className="absolute top-full left-0 right-0 bg-white border-b border-gray-100 shadow-lg p-4 flex flex-col gap-3">
        <Link to="/products" className="text-sm font-medium uppercase tracking-wider py-2">All</Link>
        <Link to="/products?category=clothing" className="text-sm font-medium uppercase tracking-wider py-2">Clothing</Link>
        <Link to="/products?category=shoes" className="text-sm font-medium uppercase tracking-wider py-2">Shoes</Link>
        <Link to="/products?category=perfumes" className="text-sm font-medium uppercase tracking-wider py-2">Fragrances</Link>
        <Link to="/products?category=jewelry" className="text-sm font-medium uppercase tracking-wider py-2">Jewelry</Link>
      </div>
    </details>
  );
}

function Footer() {
  return (
    <footer className="bg-luxe-dark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="font-display text-2xl font-bold mb-4">
              Luxe<span className="text-luxe-gold">Lane</span>
            </div>
            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              Curated premium fashion & lifestyle. Discover your signature style with our handpicked collection of clothing, footwear, fragrances, and jewelry.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-300">Shop</h4>
            <div className="flex flex-col gap-2 text-sm text-gray-400">
              <Link to="/products?category=clothing" className="hover:text-white transition-colors">Clothing</Link>
              <Link to="/products?category=shoes" className="hover:text-white transition-colors">Shoes</Link>
              <Link to="/products?category=perfumes" className="hover:text-white transition-colors">Fragrances</Link>
              <Link to="/products?category=jewelry" className="hover:text-white transition-colors">Jewelry</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-300">Account</h4>
            <div className="flex flex-col gap-2 text-sm text-gray-400">
              <Link to="/profile" className="hover:text-white transition-colors">My Profile</Link>
              <Link to="/cart" className="hover:text-white transition-colors">Cart</Link>
              <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              <Link to="/signup" className="hover:text-white transition-colors">Register</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-10 pt-8 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} LuxeLane. All rights reserved.
        </div>
      </div>
    </footer>
  );
}