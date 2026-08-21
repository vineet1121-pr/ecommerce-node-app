import { Category, Product } from "../../models/index.js";
import { AppError, ERROR_CODES } from "../../utils/errors.js";

export const createCategory = async (data) => {
  const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const category = await Category.create({ ...data, slug });
  return category;
};

export const updateCategory = async (id, data) => {
  const category = await Category.findByPk(id);
  if (!category) throw new AppError("Category not found", 404, ERROR_CODES.NOT_FOUND);
  if (data.name) {
    data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }
  await category.update(data);
  return category;
};

export const deleteCategory = async (id) => {
  const category = await Category.findByPk(id);
  if (!category) throw new AppError("Category not found", 404, ERROR_CODES.NOT_FOUND);
  const childCount = await Category.count({ where: { parentId: id } });
  if (childCount > 0) throw new AppError("Cannot delete category with children", 400, ERROR_CODES.BAD_REQUEST);
  const productCount = await Product.count({ where: { categoryId: id } });
  if (productCount > 0) throw new AppError("Cannot delete category with products", 400, ERROR_CODES.BAD_REQUEST);
  await category.destroy();
};

export const getCategories = async () => {
  const categories = await Category.findAll({
    include: [{ model: Category, as: "children", attributes: ["id", "name", "slug"] }],
    where: { parentId: null },
    order: [["name", "ASC"]],
  });
  return categories;
};

export const getCategoryById = async (id) => {
  const category = await Category.findByPk(id, {
    include: [
      { model: Category, as: "children" },
      { model: Category, as: "parent", attributes: ["id", "name", "slug"] },
    ],
  });
  if (!category) throw new AppError("Category not found", 404, ERROR_CODES.NOT_FOUND);
  return category;
};
