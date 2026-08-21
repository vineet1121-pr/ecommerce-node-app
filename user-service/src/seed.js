import mongoose from "mongoose";
import bcrypt from "bcrypt";
import config from "./config/index.js";
import User from "./models/user.model.js";

const seed = async () => {
  try {
    await mongoose.connect(config.mongoUri);
    console.log("Connected to MongoDB for seeding");

    await User.deleteMany({});

    const adminPassword = await bcrypt.hash("admin123", 12);
    const customerPassword = await bcrypt.hash("customer123", 12);

    const users = await User.insertMany([
      {
        email: "admin@example.com",
        password: adminPassword,
        firstName: "Admin",
        lastName: "User",
        phone: "555-0100",
        role: "admin",
        isActive: true,
      },
      {
        email: "customer@example.com",
        password: customerPassword,
        firstName: "John",
        lastName: "Doe",
        phone: "555-0101",
        role: "customer",
        isActive: true,
        addresses: [
          {
            label: "Home",
            fullName: "John Doe",
            phone: "555-0101",
            street: "123 Main St",
            city: "Springfield",
            state: "IL",
            zipCode: "62701",
            country: "US",
            isDefault: true,
          },
          {
            label: "Work",
            fullName: "John Doe",
            phone: "555-0102",
            street: "456 Office Blvd",
            city: "Springfield",
            state: "IL",
            zipCode: "62702",
            country: "US",
            isDefault: false,
          },
        ],
      },
    ]);

    console.log(`Seeded ${users.length} users`);
    console.log("Admin: admin@example.com / admin123");
    console.log("Customer: customer@example.com / customer123");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seed();
