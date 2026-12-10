import { createContext, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

export const shopContext = createContext();

const DEFAULT_SETTINGS = {
  brandName: "DivineKarts",
  tagline: "Where Divinity Meets Timeless Craftsmanship",
  announcementText:
    "Free protective packaging on all spiritual idols, lamps & wooden decor",
  heroEyebrow: "HANDCRAFTED IN INDIA • ROYAL SPIRITUAL DECOR",
  heroHeadline: "Sacred Craftsmanship That Lasts",
  heroSubheadline:
    "Hand-carved wooden altars, pure brass temple lamps, and incense holders crafted by skilled Indian artisans for your home.",
  heroPrimaryCta: "Shop Collection",
  heroSecondaryCta: "About Us",
  shippingFee: 10,
  freeShippingThreshold: 250,
  supportEmail: "concierge@divinekarts.com",
  supportPhone: "+91 141 402 8890",
  atelierAddress:
    "DivineKarts Workshop, Roorkee 247667, Uttarakhand, India",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const readValidStoredToken = () => {
  const stored = localStorage.getItem("token") || "";
  if (!stored) return "";
  try {
    const parts = stored.split(".");
    if (parts.length !== 3) return "";
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    const expired = payload?.exp && Number(payload.exp) * 1000 <= Date.now();
    if (!payload?.id || !UUID_REGEX.test(String(payload.id)) || expired) {
      localStorage.removeItem("token");
      return "";
    }
    return stored;
  } catch {
    localStorage.removeItem("token");
    return "";
  }
};

const ShopContextProvider = (props) => {
  const currency = "₹";
  const backend_url =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

  const [token, setToken] = useState(readValidStoredToken);
  const [products, setProducts] = useState(() => {
    try {
      const cached = sessionStorage.getItem("dk_products_cache");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [lastOrderEventAt, setLastOrderEventAt] = useState(0);
  const [lastReviewEventAt, setLastReviewEventAt] = useState(0);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem("dk_guest_cart");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("dk_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [userProfile, setUserProfile] = useState(null);
  const [publicCoupons, setPublicCoupons] = useState([]);
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const cached = sessionStorage.getItem("dk_settings_cache");
      return cached ? { ...DEFAULT_SETTINGS, ...JSON.parse(cached) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const delivery_fee = Number(siteSettings?.shippingFee ?? 10);

  const getProducts = useCallback(async () => {
    try {
      const res = await axios.get(backend_url + "/api/product/list");
      if (res.data.success && Array.isArray(res.data.products)) {
        setProducts(res.data.products);
        try {
          sessionStorage.setItem(
            "dk_products_cache",
            JSON.stringify(res.data.products)
          );
        } catch {
          // ignore storage quota
        }
      } else {
        setProducts([]);
      }
    } catch {
      setProducts([]);
    } finally {
      setProductsLoaded(true);
    }
  }, [backend_url]);

  const getSiteSettings = useCallback(async () => {
    try {
      const res = await axios.get(backend_url + "/api/store/settings");
      if (res.data.success && res.data.settings) {
        const merged = { ...DEFAULT_SETTINGS, ...res.data.settings };
        setSiteSettings(merged);
        try {
          sessionStorage.setItem("dk_settings_cache", JSON.stringify(merged));
        } catch {
          // ignore
        }
      }
    } catch {
      // keep default editorial copy
    }
  }, [backend_url]);

  const getPublicCoupons = useCallback(async () => {
    try {
      const res = await axios.get(backend_url + "/api/store/coupons/public");
      if (res.data.success && Array.isArray(res.data.coupons)) {
        setPublicCoupons(res.data.coupons);
      } else {
        setPublicCoupons([]);
      }
    } catch {
      setPublicCoupons([]);
    }
  }, [backend_url]);

  const clearStaleSession = useCallback(() => {
    localStorage.removeItem("token");
    setToken("");
    setUserProfile(null);
  }, []);

  const isSessionError = (error, data) =>
    error?.response?.status === 401 ||
    data?.sessionExpired === true ||
    String(data?.message || error?.response?.data?.message || "").includes(
      "invalid input syntax for type uuid"
    );

  useEffect(() => {
    const id = axios.interceptors.response.use(
      (res) => res,
      (error) => {
        if (error?.response?.status === 401 && token) {
          clearStaleSession();
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(id);
  }, [token, clearStaleSession]);

  const getUserCart = useCallback(
    async (activeToken) => {
      if (!activeToken) return;
      try {
        const res = await axios.post(
          backend_url + "/api/cart/get",
          {},
          { headers: { token: activeToken } }
        );
        if (res.data.success) {
          setCartItems(res.data.cartData || {});
        } else if (isSessionError(null, res.data)) {
          clearStaleSession();
        }
      } catch (error) {
        if (isSessionError(error)) {
          clearStaleSession();
        }
      }
    },
    [backend_url, clearStaleSession]
  );

  const fetchUserProfile = useCallback(
    async (activeToken = token) => {
      if (!activeToken) {
        setUserProfile(null);
        return null;
      }
      try {
        const res = await axios.get(backend_url + "/api/user/profile", {
          headers: { token: activeToken },
        });
        if (res.data.success && res.data.user) {
          setUserProfile(res.data.user);
          if (Array.isArray(res.data.user.wishlist)) {
            setWishlist(res.data.user.wishlist);
            localStorage.setItem(
              "dk_wishlist",
              JSON.stringify(res.data.user.wishlist)
            );
          }
          return res.data.user;
        } else if (isSessionError(null, res.data)) {
          clearStaleSession();
        }
      } catch (error) {
        if (isSessionError(error)) {
          clearStaleSession();
        }
      }
      return null;
    },
    [backend_url, token, clearStaleSession]
  );

  useEffect(() => {
    getProducts();
    getSiteSettings();
    getPublicCoupons();
  }, [getProducts, getSiteSettings, getPublicCoupons]);

  // Real-time SSE sync + tab-focus refresh (instant updates without reload)
  useEffect(() => {
    const source = new EventSource(`${backend_url}/api/events`);
    source.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "products_changed") {
          getProducts();
        } else if (msg.type === "settings_changed") {
          getSiteSettings();
        } else if (msg.type === "coupons_changed") {
          getPublicCoupons();
        } else if (msg.type === "orders_changed") {
          setLastOrderEventAt(Date.now());
        } else if (msg.type === "reviews_changed") {
          setLastReviewEventAt(Date.now());
        }
      } catch {
        // ignore ping
      }
    };

    const onFocus = () => {
      getProducts();
      getSiteSettings();
      getPublicCoupons();
      if (token) setLastOrderEventAt(Date.now());
    };
    window.addEventListener("focus", onFocus);

    return () => {
      source.close();
      window.removeEventListener("focus", onFocus);
    };
  }, [backend_url, getProducts, getSiteSettings, getPublicCoupons, token]);

  useEffect(() => {
    if (token) {
      getUserCart(token);
      fetchUserProfile(token);
    } else {
      setUserProfile(null);
    }
  }, [token, getUserCart, fetchUserProfile]);

  useEffect(() => {
    if (!token) {
      localStorage.setItem("dk_guest_cart", JSON.stringify(cartItems));
    }
  }, [cartItems, token]);

  const addToCart = async (itemId, size) => {
    if (!size) {
      toast.error("Please select an edition or dimension first");
      return;
    }

    const cartData = structuredClone(cartItems);
    if (cartData[itemId]) {
      cartData[itemId][size] = (cartData[itemId][size] || 0) + 1;
    } else {
      cartData[itemId] = { [size]: 1 };
    }
    setCartItems(cartData);
    toast.success("Artifact added to your sanctuary cart");

    if (token) {
      try {
        const res = await axios.post(
          backend_url + "/api/cart/add",
          { itemId, size },
          { headers: { token } }
        );
        if (!res.data.success) {
          if (isSessionError(null, res.data)) {
            clearStaleSession();
          } else {
            toast.error(res.data.message);
          }
        }
      } catch (error) {
        if (isSessionError(error)) {
          clearStaleSession();
        } else {
          console.log(error);
          toast.error(error?.response?.data?.message || error.message);
        }
      }
    }
  };

  const getCartCount = () => {
    let totalCount = 0;
    for (const items in cartItems) {
      for (const item in cartItems[items]) {
        if (cartItems[items][item] > 0) {
          totalCount += cartItems[items][item];
        }
      }
    }
    return totalCount;
  };

  const updateQuantity = async (itemId, size, quantity) => {
    const updated = structuredClone(cartItems);
    if (!updated[itemId]) updated[itemId] = {};
    if (quantity <= 0) {
      delete updated[itemId][size];
      if (Object.keys(updated[itemId]).length === 0) {
        delete updated[itemId];
      }
    } else {
      updated[itemId][size] = quantity;
    }
    setCartItems(updated);

    if (token) {
      try {
        const res = await axios.post(
          backend_url + "/api/cart/update",
          { itemId, size, quantity },
          { headers: { token } }
        );
        if (res.data.success) {
          await getUserCart(token);
        } else if (isSessionError(null, res.data)) {
          clearStaleSession();
        }
      } catch (error) {
        if (isSessionError(error)) {
          clearStaleSession();
        } else {
          console.log(error);
          toast.error(error?.response?.data?.message || error.message);
        }
      }
    }
  };

  const getProductPrice = (product, size) => {
    if (!product) return 0;
    if (size && product.sizePrices && Number(product.sizePrices[size]) > 0) {
      return Number(product.sizePrices[size]);
    }
    return Number(product.price || 0);
  };

  const cartTotal = () => {
    let totalCost = 0;
    for (const items in cartItems) {
      const itemInfo = products.find((product) => product._id === items);
      if (!itemInfo) continue;
      for (const item in cartItems[items]) {
        if (cartItems[items][item] > 0) {
          totalCost += getProductPrice(itemInfo, item) * cartItems[items][item];
        }
      }
    }
    return totalCost;
  };

  const toggleWishlist = async (productId) => {
    const exists = wishlist.includes(productId);
    const localNext = exists
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId];
    setWishlist(localNext);
    localStorage.setItem("dk_wishlist", JSON.stringify(localNext));

    if (token) {
      try {
        const res = await axios.post(
          backend_url + "/api/user/wishlist",
          { productId },
          { headers: { token } }
        );
        if (res.data.success) {
          setWishlist(res.data.wishlist);
          localStorage.setItem("dk_wishlist", JSON.stringify(res.data.wishlist));
          toast.success(res.data.message);
        }
      } catch {
        // keep optimistic local state
      }
    } else {
      toast.success(
        exists ? "Removed from sacred wishlist" : "Saved to sacred wishlist"
      );
    }
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    setToken("");
    setUserProfile(null);
    setCartItems({});
  };

  const values = {
    products,
    productsLoaded,
    getProducts,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItems,
    addToCart,
    getCartCount,
    updateQuantity,
    cartTotal,
    getProductPrice,
    backend_url,
    setToken,
    token,
    setCartItems,
    getUserCart,
    wishlist,
    toggleWishlist,
    userProfile,
    setUserProfile,
    fetchUserProfile,
    siteSettings,
    publicCoupons,
    logoutUser,
    lastOrderEventAt,
    lastReviewEventAt,
  };

  return (
    <shopContext.Provider value={values}>{props.children}</shopContext.Provider>
  );
};

export default ShopContextProvider;
