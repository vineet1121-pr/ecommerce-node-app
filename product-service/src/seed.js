import { connectDB } from "./config/database.js";
import { Category, Product } from "./models/index.js";

const seed = async () => {
  try {
    await connectDB();

    await Product.destroy({ where: {} });
    await Category.destroy({ where: {} });

    const electronics = await Category.create({ name: "Electronics", slug: "electronics", description: "Electronic devices and gadgets" });
    const phones = await Category.create({ name: "Phones", slug: "phones", description: "Smartphones and accessories", parentId: electronics.id });
    const laptops = await Category.create({ name: "Laptops", slug: "laptops", description: "Laptops and notebooks", parentId: electronics.id });
    const clothing = await Category.create({ name: "Clothing", slug: "clothing", description: "Apparel and fashion" });
    const books = await Category.create({ name: "Books", slug: "books", description: "Books and publications" });

    await Product.bulkCreate([
      { name: "iPhone 15 Pro", slug: "iphone-15-pro", description: "Latest Apple smartphone with A17 Pro chip", shortDescription: "Apple's flagship phone", price: 999.99, compareAtPrice: 1099.99, sku: "APL-IP15P", categoryId: phones.id, brand: "Apple", status: "active", isFeatured: true, tags: ["phone", "apple", "smartphone"], thumbnail: "https://example.com/iphone15.jpg" },
      { name: "Samsung Galaxy S24", slug: "samsung-galaxy-s24", description: "Samsung's latest flagship with AI features", shortDescription: "Samsung's AI-powered phone", price: 899.99, compareAtPrice: 999.99, sku: "SAM-GS24", categoryId: phones.id, brand: "Samsung", status: "active", isFeatured: true, tags: ["phone", "samsung", "smartphone"] },
      { name: "Google Pixel 8", slug: "google-pixel-8", description: "Google's smartphone with best camera", shortDescription: "Best camera phone", price: 699.99, sku: "GOO-PX8", categoryId: phones.id, brand: "Google", status: "active", tags: ["phone", "google", "smartphone"] },
      { name: "MacBook Pro 16", slug: "macbook-pro-16", description: "Apple MacBook Pro with M3 Max chip", shortDescription: "Professional laptop from Apple", price: 2499.99, compareAtPrice: 2699.99, sku: "APL-MBP16", categoryId: laptops.id, brand: "Apple", status: "active", isFeatured: true, tags: ["laptop", "apple", "professional"] },
      { name: "Dell XPS 15", slug: "dell-xps-15", description: "Dell's premium ultrabook", shortDescription: "Premium Dell laptop", price: 1799.99, sku: "DEL-XPS15", categoryId: laptops.id, brand: "Dell", status: "active", tags: ["laptop", "dell"] },
      { name: "ThinkPad X1 Carbon", slug: "thinkpad-x1-carbon", description: "Lenovo's business ultrabook", shortDescription: "Business laptop", price: 1599.99, sku: "LEN-X1C", categoryId: laptops.id, brand: "Lenovo", status: "active", tags: ["laptop", "lenovo", "business"] },
      { name: "Classic Cotton T-Shirt", slug: "classic-cotton-tshirt", description: "100% organic cotton t-shirt", shortDescription: "Comfortable everyday tee", price: 29.99, sku: "CLT-001", categoryId: clothing.id, brand: "BasicWear", status: "active", tags: ["tshirt", "cotton", "casual"] },
      { name: "Slim Fit Jeans", slug: "slim-fit-jeans", description: "Modern slim fit denim jeans", shortDescription: "Stylish denim", price: 79.99, compareAtPrice: 99.99, sku: "JNS-001", categoryId: clothing.id, brand: "DenimCo", status: "active", tags: ["jeans", "denim"] },
      { name: "Node.js Design Patterns", slug: "nodejs-design-patterns", description: "Comprehensive guide to Node.js patterns", shortDescription: "Node.js patterns book", price: 44.99, sku: "BK-NDP", categoryId: books.id, brand: "Packt", status: "active", isFeatured: true, tags: ["nodejs", "programming", "javascript"] },
      { name: "Clean Code", slug: "clean-code", description: "A handbook of agile software craftsmanship", shortDescription: "Software engineering classic", price: 39.99, sku: "BK-CC", categoryId: books.id, brand: "Prentice Hall", status: "active", tags: ["programming", "software", "classic"] },
    ]);

    console.log("Product Service seeded successfully");
    console.log("Created 5 categories and 10 products");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seed();
