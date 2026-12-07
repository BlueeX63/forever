import { assertSupabase } from "../config/supabase.js";

// add products to user cart
const addToCart = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { userId, itemId, size } = req.body;
    if (!itemId || !size) {
      return res.json({ success: false, message: "Product ID and size are required" });
    }

    const { data: userdata, error: fetchErr } = await supabase
      .from("users")
      .select("cart_data")
      .eq("id", userId)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!userdata) {
      return res.status(401).json({
        success: false,
        sessionExpired: true,
        message: "Account session expired. Please sign in again.",
      });
    }

    const cartData = structuredClone(userdata?.cart_data || {});
    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }

    const { error: updateErr } = await supabase
      .from("users")
      .update({ cart_data: cartData })
      .eq("id", userId);

    if (updateErr) throw updateErr;
    res.json({ success: true, message: "Added to cart" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// update product to user cart
const updateCart = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { userId, itemId, size, quantity } = req.body;

    const { data: userdata, error: fetchErr } = await supabase
      .from("users")
      .select("cart_data")
      .eq("id", userId)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!userdata) {
      return res.status(401).json({
        success: false,
        sessionExpired: true,
        message: "Account session expired. Please sign in again.",
      });
    }

    const cartData = structuredClone(userdata?.cart_data || {});
    if (!cartData[itemId]) cartData[itemId] = {};
    if (quantity <= 0) {
      delete cartData[itemId][size];
      if (Object.keys(cartData[itemId]).length === 0) {
        delete cartData[itemId];
      }
    } else {
      cartData[itemId][size] = quantity;
    }

    const { error: updateErr } = await supabase
      .from("users")
      .update({ cart_data: cartData })
      .eq("id", userId);

    if (updateErr) throw updateErr;
    res.json({ success: true, message: "Updated successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// get user cart data
const getUserCart = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { userId } = req.body;

    const { data: userdata, error } = await supabase
      .from("users")
      .select("cart_data")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;
    if (!userdata) {
      return res.status(401).json({
        success: false,
        sessionExpired: true,
        message: "Account session expired. Please sign in again.",
      });
    }
    const cartData = userdata?.cart_data || {};
    res.json({ success: true, cartData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { addToCart, updateCart, getUserCart };
