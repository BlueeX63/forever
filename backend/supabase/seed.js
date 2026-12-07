import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import { v2 as cloudinary } from "cloudinary";
import connectCloudinary from "../config/Cloudinary.js";
import { assertSupabase } from "../config/supabase.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadLocalAsset = async (filename) => {
  const localPath = path.join(__dirname, "..", "assets", "divinekarts", filename);
  try {
    const res = await cloudinary.uploader.upload(localPath, {
      resource_type: "image",
      folder: "divinekarts/heritage",
    });
    return res.secure_url;
  } catch (err) {
    console.warn(`Cloudinary upload fallback for ${filename}:`, err.message);
    return `http://localhost:${process.env.PORT || 4000}/assets/divinekarts/${filename}`;
  }
};

const runSeed = async () => {
  connectCloudinary();
  const supabase = assertSupabase();

  console.log("Uploading sacred heritage product images...");
  const [crossLampUrl, obsidianOmUrl, walnutOmUrl] = await Promise.all([
    uploadLocalAsset("sacred-cross-lamp.jpg"),
    uploadLocalAsset("obsidian-om-incense.jpg"),
    uploadLocalAsset("walnut-om-altar.jpg"),
  ]);

  const now = Date.now();

  const sampleProducts = [
    {
      name: "Sheesham & Cast Brass Sacred Cross Table Lamp",
      description:
        "An heirloom-grade sanctuary lamp crafted from seasoned North Indian Sheesham wood. Centered within a hand-turned circular halo sits a solid brushed-brass cross, crowned by a woven raw-linen shade that casts a warm, contemplative golden glow.",
      price: 185,
      image: [crossLampUrl],
      category: "Sacred Lamps",
      sub_category: "Wood & Brass",
      sizes: ["Standard (18 in)", "Grand (24 in)"],
      bestseller: true,
      stock: 14,
      material: "Seasoned Sheesham Wood, Solid Cast Brass & Raw Jute Linen",
      dimensions: "18 x 9.5 x 9.5 inches",
      weight: "2.4 kg",
      origin: "Saharanpur & Moradabad Guilds, India",
      date: now - 100000,
    },
    {
      name: "Obsidian Carved Om Incense Cone Sanctuary",
      description:
        "Sculpted with architectural poise, this deep obsidian-lacquered meditation stand frames a crisp pierced Om emblem inside a twin-pillared altar arch. Designed to hold dhoop cones above a recessed ash basin for tranquil pranayama and evening aarti.",
      price: 120,
      image: [obsidianOmUrl],
      category: "Incense & Rituals",
      sub_category: "Meditation Vessels",
      sizes: ["Altar Size (10 in)", "Sanctum Size (14 in)"],
      bestseller: true,
      stock: 22,
      material: "Hand-Glazed Stoneware & Obsidian Lacquer Finish",
      dimensions: "10.5 x 6.5 x 4 inches",
      weight: "1.3 kg",
      origin: "Jaipur Heritage Pottery Atelier, India",
      date: now - 200000,
    },
    {
      name: "Royal Walnut Carved Om Altar Frame",
      description:
        "Hand-chiseled by third-generation woodcarvers from single-plank antique walnut, this ceremonial Om arch stands atop an elevated plinth with recessed brass-accented joinery. Built to anchor home mandirs, prayer alcoves, and serene living spaces.",
      price: 240,
      image: [walnutOmUrl],
      category: "Wooden Heritage",
      sub_category: "Altar Centerpieces",
      sizes: ["Classic (14 in)", "Palace Edition (20 in)"],
      bestseller: true,
      stock: 9,
      material: "Hand-Carved Antique Walnut & Beeswax Polish",
      dimensions: "14 x 9 x 4.5 inches",
      weight: "2.1 kg",
      origin: "Jodhpur Royal Woodcraft Guild, India",
      date: now - 300000,
    },
    {
      name: "Chola Bronze Seated Ganesha Sanctuary Idol",
      description:
        "Cast using the ancient lost-wax Madhuchista Vidhana method, this seated Ganesha idol features intricate crown filigree, lotus pedestal engravings, and an aged temple patina.",
      price: 390,
      image: [walnutOmUrl, obsidianOmUrl],
      category: "Sacred Sculptures",
      sub_category: "Cast Brass & Bronze",
      sizes: ["9 inches", "12 inches", "16 inches"],
      bestseller: true,
      stock: 6,
      material: "Panchdhatu Lost-Wax Temple Bronze",
      dimensions: "12 x 8 x 6 inches",
      weight: "4.6 kg",
      origin: "Swamimalai Master Bronzesmiths, Tamil Nadu",
      date: now - 400000,
    },
    {
      name: "Kashi Carved Rosewood Pooja Diya Stand",
      description:
        "An ornate vertical brass & rosewood oil lamp stand inspired by royal temple sanctums, engineered with balanced oil reservoirs and warm reflective brilliance.",
      price: 145,
      image: [crossLampUrl, walnutOmUrl],
      category: "Sacred Lamps",
      sub_category: "Temple Brassware",
      sizes: ["Pair (12 in)", "Grand Single (18 in)"],
      bestseller: false,
      stock: 18,
      material: "Solid Moradabad Brass & Rosewood Base",
      dimensions: "12 x 5 x 5 inches",
      weight: "1.7 kg",
      origin: "Varanasi & Moradabad Artisans, India",
      date: now - 500000,
    },
    {
      name: "Vedic Teakwood Carved Mandir Toran & Bell",
      description:
        "Architectural wooden altar arch accented with suspended temple bells, bringing reverberating resonance and heritage majesty to your daily worship ritual.",
      price: 310,
      image: [walnutOmUrl, crossLampUrl],
      category: "Mandir Architecture",
      sub_category: "Carved Doors & Arches",
      sizes: ["24 inches", "36 inches"],
      bestseller: false,
      stock: 5,
      material: "Reclaimed Burma Teak & Hand-Tuned Bell Brass",
      dimensions: "24 x 18 x 5 inches",
      weight: "5.2 kg",
      origin: "Udaipur Palace Restoration Guild, India",
      date: now - 600000,
    },
  ];

  const { data: existingProducts } = await supabase
    .from("products")
    .select("name");
  const existingNames = new Set((existingProducts || []).map((p) => p.name));

  const toInsert = sampleProducts.filter((p) => !existingNames.has(p.name));
  if (toInsert.length > 0) {
    const { error } = await supabase.from("products").insert(toInsert);
    if (error) throw error;
    console.log(`Inserted ${toInsert.length} DivineKarts products into Supabase.`);
  } else {
    console.log("DivineKarts products already exist in Supabase.");
  }

  // Seed default coupons
  await supabase.from("coupons").upsert(
    [
      {
        code: "ROYAL10",
        discount_percent: 10,
        min_order: 100,
        description: "Heritage Patron Privilege — 10% off orders above $100",
        active: true,
      },
      {
        code: "SANCTUM15",
        discount_percent: 15,
        min_order: 250,
        description: "Palace Sanctuary Collection — 15% off orders above $250",
        active: true,
      },
    ],
    { onConflict: "code" }
  );

  console.log("DivineKarts Supabase seed complete.");
};

runSeed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
