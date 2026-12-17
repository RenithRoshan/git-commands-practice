import { MongoClient } from "mongodb";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.development" });

async function checkCategories() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("No MONGODB_URI");

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB?.trim() || "qtick");
    
    // Check what bizType fields exist inside the 'business' child object across ALL documents
    const uniqueTypes = await db.collection("bizProfile").distinct("business.bizType", { "reviews.0": { $exists: true } });
    console.log("Valid business.bizTypes with reviews:", uniqueTypes);

    const rootTypes = await db.collection("bizProfile").distinct("bizType", { "reviews.0": { $exists: true } });
    console.log("Valid root bizTypes with reviews:", rootTypes);

  } finally {
    await client.close();
  }
}

checkCategories().catch(console.error);
