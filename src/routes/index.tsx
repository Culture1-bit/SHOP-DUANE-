import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div>
      {/* ── Hero Section ───────────────────────────────── */}
      <section className="relative flex min-h-[85dvh] items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-ivory to-accent/50" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#C9A84C08_0%,_transparent_60%)]" />

        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-secondary/10 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
            <span className="font-body text-xs font-medium tracking-widest text-secondary-dark uppercase">
              Now Open
            </span>
          </div>

          <h1 className="text-5xl font-bold text-primary sm:text-6xl md:text-8xl tracking-tight text-balance">
            Your{" "}
            <span className="gold-text">Luxe</span>{" "}
            Destination
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-text-muted md:text-xl">
            Curated fashion, footwear, fragrances & jewelry — thoughtfully selected
            for those who appreciate the finer things in life.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a href="/products" className="btn-gold px-10 py-4 text-sm">
              Shop Now
            </a>
            <a href="/products?category=new" className="btn-secondary px-10 py-4 text-sm">
              New Arrivals
            </a>
          </div>

          {/* Divider */}
          <div className="divider-gold mt-16" />

          {/* Category Pills */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
            <a href="/products?category=clothing" className="rounded-full border border-primary/10 bg-white px-5 py-2 font-body text-sm font-medium text-primary hover:border-secondary hover:text-secondary transition-colors">
              Clothing
            </a>
            <a href="/products?category=shoes" className="rounded-full border border-primary/10 bg-white px-5 py-2 font-body text-sm font-medium text-primary hover:border-secondary hover:text-secondary transition-colors">
              Footwear
            </a>
            <a href="/products?category=perfumes" className="rounded-full border border-primary/10 bg-white px-5 py-2 font-body text-sm font-medium text-primary hover:border-secondary hover:text-secondary transition-colors">
              Fragrances
            </a>
            <a href="/products?category=jewelry" className="rounded-full border border-primary/10 bg-white px-5 py-2 font-body text-sm font-medium text-primary hover:border-secondary hover:text-secondary transition-colors">
              Jewelry
            </a>
          </div>
        </div>
      </section>

      {/* ── Categories Preview ─────────────────────────── */}
      <section className="section-accent">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="section-title">Curated Collections</h2>
            <p className="section-subtitle">Four worlds of luxury, one destination</p>
            <div className="divider-gold" />
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Category: Clothing */}
            <a href="/products?category=clothing" className="card group relative overflow-hidden">
              <div className="aspect-[3/4] bg-gradient-to-br from-primary/5 to-accent flex items-center justify-center">
                <div className="text-center p-8">
                  <svg className="mx-auto h-12 w-12 text-secondary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  <span className="mt-4 block font-heading text-xl text-primary">Clothing</span>
                  <span className="mt-2 block font-body text-sm text-text-muted">Ready-to-wear & evening</span>
                </div>
              </div>
              <div className="absolute inset-0 bg-primary/0 transition-colors duration-300 group-hover:bg-primary/5" />
            </a>

            {/* Category: Shoes */}
            <a href="/products?category=shoes" className="card group relative overflow-hidden">
              <div className="aspect-[3/4] bg-gradient-to-br from-secondary/5 to-accent flex items-center justify-center">
                <div className="text-center p-8">
                  <svg className="mx-auto h-12 w-12 text-secondary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span className="mt-4 block font-heading text-xl text-primary">Footwear</span>
                  <span className="mt-2 block font-body text-sm text-text-muted">Sneakers to stilettos</span>
                </div>
              </div>
              <div className="absolute inset-0 bg-primary/0 transition-colors duration-300 group-hover:bg-primary/5" />
            </a>

            {/* Category: Fragrances */}
            <a href="/products?category=perfumes" className="card group relative overflow-hidden">
              <div className="aspect-[3/4] bg-gradient-to-br from-primary/5 to-accent flex items-center justify-center">
                <div className="text-center p-8">
                  <svg className="mx-auto h-12 w-12 text-secondary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <span className="mt-4 block font-heading text-xl text-primary">Fragrances</span>
                  <span className="mt-2 block font-body text-sm text-text-muted">Eau de parfum & cologne</span>
                </div>
              </div>
              <div className="absolute inset-0 bg-primary/0 transition-colors duration-300 group-hover:bg-primary/5" />
            </a>

            {/* Category: Jewelry */}
            <a href="/products?category=jewelry" className="card group relative overflow-hidden">
              <div className="aspect-[3/4] bg-gradient-to-br from-secondary/5 to-accent flex items-center justify-center">
                <div className="text-center p-8">
                  <svg className="mx-auto h-12 w-12 text-secondary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="mt-4 block font-heading text-xl text-primary">Jewelry</span>
                  <span className="mt-2 block font-body text-sm text-text-muted">Fine & fashion pieces</span>
                </div>
              </div>
              <div className="absolute inset-0 bg-primary/0 transition-colors duration-300 group-hover:bg-primary/5" />
            </a>
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────── */}
      <section className="section">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10">
                <svg className="h-6 w-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-heading text-lg font-semibold text-primary">Curated Selection</h3>
              <p className="mt-2 font-body text-sm text-text-muted">
                Every piece handpicked for quality, style, and craftsmanship.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10">
                <svg className="h-6 w-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h3 className="font-heading text-lg font-semibold text-primary">Secure Payments</h3>
              <p className="mt-2 font-body text-sm text-text-muted">
                Shop with confidence with encrypted transactions.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10">
                <svg className="h-6 w-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
              <h3 className="font-heading text-lg font-semibold text-primary">Premium Delivery</h3>
              <p className="mt-2 font-body text-sm text-text-muted">
                Complimentary shipping on orders over $100. Gift-wrapped with care.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Newsletter ──────────────────────────────────── */}
      <section className="section-accent">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="section-title">Join the LuxeLane Circle</h2>
          <p className="section-subtitle">
            Be the first to know about new arrivals, exclusive drops, and member-only offers.
          </p>
          <div className="divider-gold" />
          <form
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 rounded-button border border-primary/10 bg-white px-5 py-3 font-body text-sm text-primary outline-none placeholder:text-text-muted/50 focus:border-secondary focus:ring-1 focus:ring-secondary/30 transition-all"
            />
            <button type="submit" className="btn-gold whitespace-nowrap">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}