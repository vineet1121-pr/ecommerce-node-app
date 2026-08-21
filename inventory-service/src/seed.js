import { connectDB } from "./config/database.js";
import { Inventory } from "./models/index.js";

const seed = async () => {
  try {
    await connectDB();

    await Inventory.destroy({ where: {} });

    let products;
    try {
      const response = await fetch("http://localhost:3002/products?limit=20");
      const data = await response.json();
      products = data.data;
    } catch (error) {
      console.error("Could not fetch products from product service. Is it running on port 3002?");
      process.exit(1);
    }

    const inventoryData = products.map((p, i) => ({
      productId: p.id,
      productName: p.name,
      sku: p.sku || `SKU-${i + 1}`,
      quantity: [50, 75, 40, 25, 30, 35, 200, 150, 100, 120][i] || 50,
      reservedQuantity: 0,
      lowStockThreshold: i < 6 ? 10 : 15,
    }));

    await Inventory.bulkCreate(inventoryData);
    console.log(`Inventory seeded with ${inventoryData.length} products (matching product service UUIDs)`);
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error.message);
    process.exit(1);
  }
};

seed();
