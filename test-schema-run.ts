import { MongoClient } from "mongodb";
import * as dotenv from "dotenv";
import { generateBusinessJSONLD } from "./src/lib/utils/schema";

dotenv.config({ path: ".env.development" });

async function runTest() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("No MONGODB_URI");

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB?.trim() || "qtick");
    
    const slugs = ["pk-beauty-parlour", "muthu-spa"];
    
    for (const slug of slugs) {
      const bizData = await db.collection("bizProfile").findOne({ slug });
      if (bizData) {
        console.log(`\n--- SCHEMA FOR: ${slug} ---`);
        const jsonLd = generateBusinessJSONLD(bizData as any);
        console.log(JSON.stringify(jsonLd, null, 2));
      } else {
        console.log(`\n--- NOT FOUND: ${slug} ---`);
      }
    }

  } finally {
    await client.close();
  }
}

runTest().catch(console.error);
