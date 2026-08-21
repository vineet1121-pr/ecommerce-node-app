import http from "http";

const BASE_URL = process.env.API_GATEWAY_URL || "http://localhost:3000";

const request = (method, path, data = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: { "Content-Type": "application/json" },
    };

    if (token) options.headers["Authorization"] = `Bearer ${token}`;

    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => { body += chunk; });
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on("error", reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
};

let passed = 0;
let failed = 0;

const assert = (condition, message) => {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.log(`  ✗ ${message}`);
  }
};

let adminToken, customerToken, customerRefreshToken;

const runTests = async () => {
  console.log("\n=== E-Commerce Backend Integration Tests ===\n");

  console.log("1. Health Check");
  const health = await request("GET", "/api/v1/auth/me");
  assert(health.status === 401 || health.status === 404, "Gateway responds");

  console.log("\n2. User Registration");
  const reg = await request("POST", "/api/v1/auth/register", {
    email: "testuser@example.com",
    password: "test123456",
    firstName: "Test",
    lastName: "User",
    phone: "555-0199",
  });
  assert(reg.status === 201, `Register returns 201 (got ${reg.status})`);
  customerToken = reg.data?.data?.accessToken;
  customerRefreshToken = reg.data?.data?.refreshToken;
  assert(!!customerToken, "Customer receives access token");
  assert(!!customerRefreshToken, "Customer receives refresh token");

  console.log("\n3. User Login");
  const login = await request("POST", "/api/v1/auth/login", {
    email: "testuser@example.com",
    password: "test123456",
  });
  assert(login.status === 200, `Login returns 200 (got ${login.status})`);
  customerToken = login.data?.data?.accessToken;

  const badLogin = await request("POST", "/api/v1/auth/login", {
    email: "testuser@example.com",
    password: "wrongpassword",
  });
  assert(badLogin.status === 401, `Bad password returns 401 (got ${badLogin.status})`);

  console.log("\n4. Admin Login");
  const adminLogin = await request("POST", "/api/v1/auth/login", {
    email: "admin@example.com",
    password: "admin123",
  });
  assert(adminLogin.status === 200, `Admin login returns 200 (got ${adminLogin.status})`);
  adminToken = adminLogin.data?.data?.accessToken;

  console.log("\n5. Get Profile");
  const profile = await request("GET", "/api/v1/auth/me", null, customerToken);
  assert(profile.status === 200, `Get profile returns 200 (got ${profile.status})`);
  assert(profile.data?.data?.email === "testuser@example.com", "Profile has correct email");

  console.log("\n6. Refresh Token");
  const refresh = await request("POST", "/api/v1/auth/refresh-token", {
    refreshToken: customerRefreshToken,
  });
  assert(refresh.status === 200, `Refresh token returns 200 (got ${refresh.status})`);

  console.log("\n7. Get Products");
  const products = await request("GET", "/api/v1/products");
  assert(products.status === 200, `Get products returns 200 (got ${products.status})`);
  assert(Array.isArray(products.data?.data), "Products returns array");

  console.log("\n8. Get Categories");
  const categories = await request("GET", "/api/v1/categories");
  assert(categories.status === 200, `Get categories returns 200 (got ${categories.status})`);

  console.log("\n9. Search Products");
  const search = await request("GET", "/api/v1/products?search=phone");
  assert(search.status === 200, `Search products returns 200 (got ${search.status})`);

  console.log("\n10. Get Product by ID");
  if (products.data?.data?.length > 0) {
    const productId = products.data.data[0].id;
    const product = await request("GET", `/api/v1/products/${productId}`);
    assert(product.status === 200, `Get product by ID returns 200 (got ${product.status})`);
  } else {
    console.log("  ⊘ Skipped - no products found");
  }

  console.log("\n11. Admin - Create Product");
  const newProduct = await request("POST", "/api/v1/products", {
    name: "Test Product",
    description: "A test product",
    price: 49.99,
    sku: "TEST-001",
    status: "active",
  }, adminToken);
  assert(newProduct.status === 201, `Create product returns 201 (got ${newProduct.status})`);

  console.log("\n12. Cart - Add Item");
  if (products.data?.data?.length > 0) {
    const productId = products.data.data[0].id;
    const addToCart = await request("POST", "/api/v1/cart/items", {
      productId,
      quantity: 2,
    }, customerToken);
    assert(addToCart.status === 201 || addToCart.status === 200, `Add to cart returns 201 (got ${addToCart.status})`);

    console.log("\n13. Cart - Get Cart");
    const cart = await request("GET", "/api/v1/cart", null, customerToken);
    assert(cart.status === 200, `Get cart returns 200 (got ${cart.status})`);

    console.log("\n14. Cart - Update Quantity");
    const updateCart = await request("PUT", `/api/v1/cart/items/${productId}`, {
      quantity: 3,
    }, customerToken);
    assert(updateCart.status === 200, `Update cart returns 200 (got ${updateCart.status})`);
  } else {
    console.log("  ⊘ Cart tests skipped - no products found");
  }

  console.log("\n15. Addresses - Add Address");
  const addAddress = await request("POST", "/api/v1/auth/me/addresses", {
    fullName: "Test User",
    phone: "555-0199",
    street: "789 Test St",
    city: "Testville",
    state: "TS",
    zipCode: "12345",
  }, customerToken);
  assert(addAddress.status === 201 || addAddress.status === 200, `Add address returns 201 (got ${addAddress.status})`);

  console.log("\n16. Addresses - Get Addresses");
  const getAddresses = await request("GET", "/api/v1/auth/me/addresses", null, customerToken);
  assert(getAddresses.status === 200, `Get addresses returns 200 (got ${getAddresses.status})`);

  console.log("\n17. Order - Create Order");
  if (products.data?.data?.length > 0) {
    const createOrder = await request("POST", "/api/v1/orders", {
      shippingAddress: {
        fullName: "Test User",
        phone: "555-0199",
        street: "789 Test St",
        city: "Testville",
        state: "TS",
        zipCode: "12345",
        country: "US",
      },
      paymentSucceed: true,
    }, customerToken);
    assert(createOrder.status === 201 || createOrder.status === 200, `Create order returns 201 (got ${createOrder.status})`);
  } else {
    console.log("  ⊘ Order tests skipped - no products found");
  }

  console.log("\n18. Orders - Get My Orders");
  const myOrders = await request("GET", "/api/v1/orders/my", null, customerToken);
  assert(myOrders.status === 200, `Get my orders returns 200 (got ${myOrders.status})`);

  console.log("\n19. Admin - Get All Orders");
  const allOrders = await request("GET", "/api/v1/admin/orders", null, adminToken);
  assert(allOrders.status === 200, `Admin get all orders returns 200 (got ${allOrders.status})`);

  console.log("\n20. Notifications");
  const notifications = await request("POST", "/api/v1/notifications", {
    userId: "test-user",
    type: "ORDER_CREATED",
    title: "Test Notification",
    message: "This is a test notification",
  });
  assert(notifications.status === 201, `Create notification returns 201 (got ${notifications.status})`);

  console.log("\n21. Authorization - Customer Cannot Access Admin");
  const unauthorizedAdmin = await request("GET", "/api/v1/admin/orders", null, customerToken);
  assert(unauthorizedAdmin.status === 403, `Customer accessing admin returns 403 (got ${unauthorizedAdmin.status})`);

  console.log("\n22. Authorization - Unauthenticated Access Denied");
  const unauthed = await request("GET", "/api/v1/cart");
  assert(unauthed.status === 401, `Unauthenticated cart access returns 401 (got ${unauthed.status})`);

  console.log("\n=== Test Results ===");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${passed + failed}`);
  console.log(failed === 0 ? "\n✓ All tests passed!" : "\n✗ Some tests failed");
  process.exit(failed > 0 ? 1 : 0);
};

runTests().catch((error) => {
  console.error("Test runner error:", error.message);
  process.exit(1);
});
