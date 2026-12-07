export const extractSizesAndPrices = (rawSizes, basePrice = 0) => {
  const sizes = [];
  const sizePrices = {};

  if (!Array.isArray(rawSizes)) {
    return { sizes, sizePrices };
  }

  for (const entry of rawSizes) {
    if (typeof entry === "string") {
      if (entry.trim()) sizes.push(entry);
    } else if (entry && typeof entry === "object" && entry.size) {
      const label = String(entry.size).trim();
      if (!label) continue;
      sizes.push(label);
      const p = Number(entry.price);
      if (!Number.isNaN(p) && p > 0) {
        sizePrices[label] = p;
      } else if (basePrice > 0) {
        sizePrices[label] = Number(basePrice);
      }
    }
  }

  return { sizes, sizePrices };
};

export const serializeSizesWithPrices = (sizes, sizePrices, basePrice) => {
  if (!Array.isArray(sizes)) return [];
  const hasCustomPrices =
    sizePrices &&
    typeof sizePrices === "object" &&
    Object.values(sizePrices).some((v) => Number(v) > 0);

  if (!hasCustomPrices) {
    return sizes;
  }

  return sizes.map((label) => {
    const custom = Number(sizePrices[label]);
    return {
      size: label,
      price: !Number.isNaN(custom) && custom > 0 ? custom : Number(basePrice),
    };
  });
};

export const mapProductRow = (row) => {
  if (!row) return null;
  const basePrice = Number(row.price);
  const { sizes, sizePrices } = extractSizesAndPrices(row.sizes, basePrice);

  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    description: row.description,
    price: basePrice,
    image: Array.isArray(row.image) ? row.image : [],
    category: row.category,
    subCategory: row.sub_category,
    sizes,
    sizePrices,
    bestseller: Boolean(row.bestseller),
    stock: row.stock ?? 25,
    material: row.material || "Seasoned Sheesham Wood & Cast Antique Brass",
    dimensions: row.dimensions || "12 x 8 x 5 inches",
    weight: row.weight || "1.8 kg",
    origin: row.origin || "Roorkee Workshop, Uttarakhand, India",
    date: Number(row.date),
    createdAt: row.created_at,
  };
};

export const mapOrderRow = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    userId: row.user_id,
    items: Array.isArray(row.items) ? row.items : [],
    amount: Number(row.amount),
    address: row.address || {},
    status: row.status,
    paymentMethod: row.payment_method,
    payment: Boolean(row.payment),
    date: Number(row.date),
    returnStatus: row.return_status || "none",
    returnRequestDate: row.return_request_date
      ? Number(row.return_request_date)
      : null,
    returnReason: row.return_reason || null,
    cancelRequestDate: row.cancel_request_date
      ? Number(row.cancel_request_date)
      : null,
    cancelReason: row.cancel_reason || null,
    couponCode: row.coupon_code || null,
    discountAmount: Number(row.discount_amount || 0),
    createdAt: row.created_at,
  };
};

export const mapUserProfile = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || "",
    cartData: row.cart_data || {},
    wishlist: Array.isArray(row.wishlist) ? row.wishlist : [],
    addresses: Array.isArray(row.addresses) ? row.addresses : [],
    createdAt: row.created_at,
  };
};
