const ROUTE_META = {
  "/": {
    title: "DivineKarts — Handcrafted Spiritual Sculptures & Sacred Decor",
    description:
      "Shop handcrafted wooden altars, brass lamps, and spiritual sculptures made by skilled Indian artisans at DivineKarts.",
    robots: "index, follow",
  },
  "/collection": {
    title: "All Products | DivineKarts",
    description:
      "Browse our complete collection of spiritual sculptures, brass temple lamps, carved wood frames, and prayer decor.",
    robots: "index, follow",
  },
  "/about": {
    title: "About Us | DivineKarts",
    description:
      "Learn about DivineKarts and our family workshops crafting heirloom spiritual sculptures and brass lamps.",
    robots: "index, follow",
  },
  "/contact": {
    title: "Contact Us | DivineKarts",
    description:
      "Get in touch with DivineKarts for custom orders, sculpture guidance, or order assistance.",
    robots: "index, follow",
  },
  "/faq": {
    title: "Frequently Asked Questions | DivineKarts",
    description:
      "Answers to common questions about materials, delivery, returns, and caring for DivineKarts sculptures.",
    robots: "index, follow",
  },
  "/shipping-returns": {
    title: "Shipping & Returns | DivineKarts",
    description:
      "Read DivineKarts shipping timelines, packaging guarantees, and easy return policy.",
    robots: "index, follow",
  },
  "/login": {
    title: "Sign In | DivineKarts",
    description: "Sign in or create your DivineKarts account.",
    robots: "noindex, nofollow",
  },
  "/cart": {
    title: "Shopping Cart | DivineKarts",
    description: "Review items in your DivineKarts cart.",
    robots: "noindex, nofollow",
  },
  "/place-order": {
    title: "Checkout | DivineKarts",
    description: "Complete your DivineKarts order securely.",
    robots: "noindex, nofollow",
  },
  "/orders": {
    title: "My Orders | DivineKarts",
    description: "Track your DivineKarts orders and returns.",
    robots: "noindex, nofollow",
  },
  "/profile": {
    title: "My Account | DivineKarts",
    description: "Manage your profile and delivery addresses.",
    robots: "noindex, nofollow",
  },
  "/wishlist": {
    title: "Wishlist | DivineKarts",
    description: "Your saved items on DivineKarts.",
    robots: "noindex, nofollow",
  },
  "/verify": {
    title: "Payment Verification | DivineKarts",
    description: "Verifying your DivineKarts payment.",
    robots: "noindex, nofollow",
  },
};

const upsertMeta = (selector, attrName, attrVal, content) => {
  if (!content) return;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export const applySeoMeta = ({ title, description, robots = "index, follow", canonicalPath, image }) => {
  if (title) {
    document.title = title;
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
  }
  if (description) {
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[property="og:description"]', "property", "og:description", description);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
  }
  if (robots) {
    upsertMeta('meta[name="robots"]', "name", "robots", robots);
  }
  if (image) {
    upsertMeta('meta[property="og:image"]', "property", "og:image", image);
  }
  if (canonicalPath && typeof window !== "undefined") {
    const href = `${window.location.origin}${canonicalPath}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", href);
    upsertMeta('meta[property="og:url"]', "property", "og:url", href);
  }
};

export const applyRouteSeo = (pathname) => {
  const clean = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
  const meta = ROUTE_META[clean];
  if (meta) {
    applySeoMeta({ ...meta, canonicalPath: clean });
  } else if (clean.startsWith("/product/")) {
    applySeoMeta({ canonicalPath: clean, robots: "index, follow" });
  }
};

export const setProductJsonLd = (product, price) => {
  const existing = document.getElementById("product-jsonld");
  if (!product) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement("script");
  script.id = "product-jsonld";
  script.type = "application/ld+json";
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || "",
    image: Array.isArray(product.image) ? product.image : [],
    category: product.category || "Sacred Artifacts",
    brand: { "@type": "Brand", name: "DivineKarts" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: Number(price || product.price || 0),
      availability:
        Number(product.stock ?? 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  });
  if (!existing) document.head.appendChild(script);
};
