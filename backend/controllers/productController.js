import { v2 as cloudinary } from "cloudinary";
import { assertSupabase } from "../config/supabase.js";
import { mapProductRow, serializeSizesWithPrices } from "../utils/mappers.js";
import { emitStoreEvent } from "../utils/events.js";

// function to add product
const addProduct = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const {
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      sizePrices,
      bestseller,
      stock,
      material,
      dimensions,
      weight,
      origin,
    } = req.body;

    const image1 = req.files?.image1?.[0];
    const image2 = req.files?.image2?.[0];
    const image3 = req.files?.image3?.[0];
    const image4 = req.files?.image4?.[0];

    const images = [image1, image2, image3, image4].filter(
      (item) => item !== undefined
    );

    const uploadBufferToCloudinary = (image) => {
      const uploadOpts = {
        resource_type: "image",
        folder: "divinekarts",
        quality: "auto",
        fetch_format: "auto",
      };
      if (image.buffer) {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            uploadOpts,
            (err, result) => {
              if (err) reject(err);
              else resolve(result.secure_url);
            }
          );
          stream.end(image.buffer);
        });
      }
      return cloudinary.uploader
        .upload(image.path, uploadOpts)
        .then((result) => result.secure_url);
    };

    let imagesUrl = await Promise.all(
      images.map((image) => uploadBufferToCloudinary(image))
    );

    if (imagesUrl.length === 0 && req.body.imageUrls) {
      try {
        const parsed = JSON.parse(req.body.imageUrls);
        if (Array.isArray(parsed)) imagesUrl = parsed;
      } catch {
        // ignore invalid imageUrls
      }
    }

    let parsedSizes = [];
    if (Array.isArray(sizes)) {
      parsedSizes = sizes;
    } else if (typeof sizes === "string" && sizes.trim()) {
      parsedSizes = JSON.parse(sizes);
    }

    let parsedSizePrices = {};
    if (sizePrices && typeof sizePrices === "object") {
      parsedSizePrices = sizePrices;
    } else if (typeof sizePrices === "string" && sizePrices.trim()) {
      try {
        parsedSizePrices = JSON.parse(sizePrices);
      } catch {
        parsedSizePrices = {};
      }
    }

    const customPriceValues = parsedSizes
      .map((s) => Number(parsedSizePrices[s]))
      .filter((v) => !Number.isNaN(v) && v > 0);
    const effectiveBasePrice =
      Number(price) > 0
        ? Number(price)
        : customPriceValues.length > 0
        ? Math.min(...customPriceValues)
        : 0;

    const storedSizes = serializeSizesWithPrices(
      parsedSizes,
      parsedSizePrices,
      effectiveBasePrice
    );

    const { data, error } = await supabase
      .from("products")
      .insert({
        name,
        description,
        price: effectiveBasePrice,
        category,
        sub_category: subCategory,
        bestseller: bestseller === "true" || bestseller === true,
        sizes: storedSizes,
        image: imagesUrl,
        stock: stock !== undefined && stock !== "" ? Number(stock) : 25,
        material: material || "Seasoned Sheesham Wood & Cast Antique Brass",
        dimensions: dimensions || "12 x 8 x 5 inches",
        weight: weight || "1.8 kg",
        origin: origin || "Jaipur & Moradabad Guilds, India",
        date: Date.now(),
      })
      .select("*")
      .single();

    if (error) throw error;

    const mapped = mapProductRow(data);
    emitStoreEvent("products_changed", { action: "add", id: mapped._id });

    res.json({
      success: true,
      message: "Product added",
      product: mapped,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// function to list products
const listProducts = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("date", { ascending: false });

    if (error) throw error;
    res.json({ success: true, products: (data || []).map(mapProductRow) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// function to remove product
const removeProduct = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", req.body.id);

    if (error) throw error;
    emitStoreEvent("products_changed", { action: "remove", id: req.body.id });
    res.json({ success: true, message: "Product removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// function to fetch single product
const singleProduct = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { productId } = req.body;
    if (!productId) {
      return res.json({ success: false, message: "Product not found" });
    }
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, product: mapProductRow(data) });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Admin: update existing product & inventory
const updateProduct = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const {
      id,
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      sizePrices,
      bestseller,
      stock,
      material,
      dimensions,
      weight,
      origin,
    } = req.body;

    if (!id) {
      return res.json({ success: false, message: "Product ID is required" });
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = Number(price);
    if (category !== undefined) updates.category = category;
    if (subCategory !== undefined) updates.sub_category = subCategory;
    if (bestseller !== undefined) {
      updates.bestseller = bestseller === "true" || bestseller === true;
    }
    if (sizes !== undefined || sizePrices !== undefined) {
      let parsedSizes = sizes;
      if (typeof sizes === "string" && sizes.trim()) {
        parsedSizes = JSON.parse(sizes);
      }
      if (!Array.isArray(parsedSizes)) {
        const { data: existingRow } = await supabase
          .from("products")
          .select("sizes, price")
          .eq("id", id)
          .single();
        const mappedExisting = mapProductRow(existingRow);
        parsedSizes = mappedExisting?.sizes || [];
      }
      let parsedSizePrices = sizePrices;
      if (typeof sizePrices === "string" && sizePrices.trim()) {
        parsedSizePrices = JSON.parse(sizePrices);
      }
      const baseP = Number(price ?? updates.price ?? 0);
      updates.sizes = serializeSizesWithPrices(
        parsedSizes,
        parsedSizePrices || {},
        baseP
      );
    }
    if (stock !== undefined) updates.stock = Number(stock);
    if (material !== undefined) updates.material = material;
    if (dimensions !== undefined) updates.dimensions = dimensions;
    if (weight !== undefined) updates.weight = weight;
    if (origin !== undefined) updates.origin = origin;

    const { data, error } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;
    const mapped = mapProductRow(data);
    emitStoreEvent("products_changed", { action: "update", id: mapped._id });
    res.json({
      success: true,
      message: "Product updated",
      product: mapped,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  addProduct,
  listProducts,
  removeProduct,
  singleProduct,
  updateProduct,
};
