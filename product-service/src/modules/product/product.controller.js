import * as productService from "./product.service.js";
import { success, successWithPagination } from "../../utils/response.js";

export const createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.body);
    return success(res, "Product created successfully", product, 201);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    return success(res, "Product updated successfully", product);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);
    return success(res, "Product deleted successfully");
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    return success(res, "Product fetched successfully", product);
  } catch (error) {
    next(error);
  }
};

export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await productService.getProductBySlug(req.params.slug);
    return success(res, "Product fetched successfully", product);
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const result = await productService.getProducts(req.query);
    return successWithPagination(res, "Products fetched successfully", result.products, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductsByIds = async (req, res, next) => {
  try {
    const { ids } = req.body;
    const products = await productService.getProductsByIds(ids);
    return success(res, "Products fetched successfully", products);
  } catch (error) {
    next(error);
  }
};

export const toggleProductStatus = async (req, res, next) => {
  try {
    const product = await productService.toggleProductStatus(req.params.id);
    return success(res, "Product status updated successfully", product);
  } catch (error) {
    next(error);
  }
};
