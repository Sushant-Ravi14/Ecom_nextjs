import "dotenv/config";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local if present (dotenv/config only loads .env by default)
import dotenv from "dotenv";
const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath, override: true });
}

import { Product } from "../src/models/Product";
import { User } from "../src/models/User";

const ADMIN_EMAIL = "admin@ecomstore.test";
const ADMIN_PASSWORD = "Admin@12345";
const ADMIN_NAME = "Store Administrator";

const DEMO_USER_EMAIL = "customer@ecomstore.test";
const DEMO_USER_PASSWORD = "User@12345";
const DEMO_USER_NAME = "Aarav Sharma";

interface RawProduct {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isActive?: boolean;
}

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in .env.local or environment.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB:", uri);

  const productFilePath = path.resolve(process.cwd(), "product.json");
  if (!fs.existsSync(productFilePath)) {
    throw new Error(`Dataset not found at ${productFilePath}`);
  }

  const rawProducts: RawProduct[] = JSON.parse(
    fs.readFileSync(productFilePath, "utf-8")
  );

  // Remove products not present in product.json so seeded catalog matches cleanly
  const validNames = rawProducts.map((p) => p.name);
  await Product.deleteMany({ name: { $nin: validNames } });

  let inserted = 0;
  let updated = 0;

  for (const item of rawProducts) {
    const existing = await Product.findOne({ name: item.name });
    if (existing) {
      await Product.updateOne(
        { _id: existing._id },
        {
          $set: {
            description: item.description,
            price: item.price,
            stock: item.stock,
            category: item.category,
            subCategory: item.subCategory,
            brand: item.brand,
            images: item.images,
            variants: item.variants,
            isActive: item.isActive ?? true,
          },
        }
      );
      updated++;
    } else {
      await Product.create({
        ...item,
        rating: 0,
        numReviews: 0,
        isActive: item.isActive ?? true,
      });
      inserted++;
    }
  }

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.findOneAndUpdate(
    { email: ADMIN_EMAIL },
    {
      $set: {
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: adminHash,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true }
  );

  const userHash = await bcrypt.hash(DEMO_USER_PASSWORD, 12);
  await User.findOneAndUpdate(
    { email: DEMO_USER_EMAIL },
    {
      $set: {
        name: DEMO_USER_NAME,
        email: DEMO_USER_EMAIL,
        password: userHash,
        role: "USER",
      },
    },
    { upsert: true, new: true }
  );

  console.log(
    `Products seeded -> inserted: ${inserted}, updated: ${updated}, total in file: ${rawProducts.length}`
  );
  console.log("--------------------------------------------------");
  console.log("Seeded Test Accounts:");
  console.log(`  ADMIN -> email: ${ADMIN_EMAIL} | password: ${ADMIN_PASSWORD}`);
  console.log(`  USER  -> email: ${DEMO_USER_EMAIL} | password: ${DEMO_USER_PASSWORD}`);
  console.log("--------------------------------------------------");

  await mongoose.disconnect();
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
