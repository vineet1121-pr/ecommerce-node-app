import { Op } from "sequelize";
import { Product, Category } from "../../models/index.js";
import { AppError, ERROR_CODES } from "../../utils/errors.js";

export const createProduct = async (data) => {
  const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const existing = await Product.findOne({ where: { slug } });
  if (existing) {
    data.slug = `${slug}-${Date.now()}`;
  } else {
    data.slug = slug;
  }
  const product = await Product.create(data);
  return product;
};

export const updateProduct = async (id, data) => {
  const product = await Product.findByPk(id);
  if (!product) throw new AppError("Product not found", 404, ERROR_CODES.NOT_FOUND);
  if (data.name) {
    data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }
  await product.update(data);
  return product;
};

export const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);
  if (!product) throw new AppError("Product not found", 404, ERROR_CODES.NOT_FOUND);
  await product.destroy();
};

export const getProductById = async (id) => {
  const product = await Product.findByPk(id, { include: [{ model: Category, as: "category" }] });
  if (!product) throw new AppError("Product not found", 404, ERROR_CODES.NOT_FOUND);
  return product;
};

export const getProductBySlug = async (slug) => {
  const product = await Product.findOne({ where: { slug }, include: [{ model: Category, as: "category" }] });
  if (!product) throw new AppError("Product not found", 404, ERROR_CODES.NOT_FOUND);
  return product;
};

export const getProducts = async (filters = {}) => {
  const {
    page = 1,
    limit = 20,
    search,
    categoryId,
    brand,
    minPrice,
    maxPrice,
    status,
    isFeatured,
    sortBy = "createdAt",
    sortOrder = "DESC",
  } = filters;

  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
      { brand: { [Op.iLike]: `%${search}%` } },
    ];
  }
  if (categoryId) where.categoryId = categoryId;
  if (brand) where.brand = { [Op.iLike]: brand };
  if (minPrice) where.price = { ...where.price, [Op.gte]: minPrice };
  if (maxPrice) where.price = { ...where.price, [Op.lte]: maxPrice };
  if (status) where.status = status;
  if (isFeatured !== undefined) where.isFeatured = isFeatured === "true";

  const validSortFields = ["createdAt", "price", "name", "updatedAt"];
  const order = validSortFields.includes(sortBy)
    ? [[sortBy, sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC"]]
    : [["createdAt", "DESC"]];

  const parsedPage = parseInt(page) || 1;
  const parsedLimit = parseInt(limit) || 20;
  const offset = (parsedPage - 1) * parsedLimit;
  const { rows: products, count: total } = await Product.findAndCountAll({
    where,
    include: [{ model: Category, as: "category", attributes: ["id", "name", "slug"] }],
    order,
    limit: parsedLimit,
    offset,
  });

  return {
    products,
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(total / limit),
  };
};

export const getProductsByIds = async (ids) => {
  const products = await Product.findAll({
    where: { id: { [Op.in]: ids } },
    include: [{ model: Category, as: "category", attributes: ["id", "name", "slug"] }],
  });
  return products;
};

export const toggleProductStatus = async (id) => {
  const product = await Product.findByPk(id);
  if (!product) throw new AppError("Product not found", 404, ERROR_CODES.NOT_FOUND);
  product.status = product.status === "active" ? "inactive" : "active";
  await product.save();
  return product;
};
