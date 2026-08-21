import Joi from "joi";

export const createProductSchema = Joi.object({
  name: Joi.string().min(1).max(200).required(),
  description: Joi.string().max(5000).allow("", null),
  shortDescription: Joi.string().max(500).allow("", null),
  price: Joi.number().positive().precision(2).required(),
  compareAtPrice: Joi.number().positive().precision(2).allow(null),
  sku: Joi.string().max(100).allow("", null),
  categoryId: Joi.string().uuid().allow(null),
  brand: Joi.string().max(100).allow("", null),
  images: Joi.array().items(Joi.string().max(500)),
  thumbnail: Joi.string().max(500).allow("", null),
  tags: Joi.array().items(Joi.string()),
  status: Joi.string().valid("active", "inactive", "draft").default("draft"),
  isFeatured: Joi.boolean(),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().min(1).max(200),
  description: Joi.string().max(5000).allow("", null),
  shortDescription: Joi.string().max(500).allow("", null),
  price: Joi.number().positive().precision(2),
  compareAtPrice: Joi.number().positive().precision(2).allow(null),
  sku: Joi.string().max(100).allow("", null),
  categoryId: Joi.string().uuid().allow(null),
  brand: Joi.string().max(100).allow("", null),
  images: Joi.array().items(Joi.string().max(500)),
  thumbnail: Joi.string().max(500).allow("", null),
  tags: Joi.array().items(Joi.string()),
  status: Joi.string().valid("active", "inactive", "draft"),
  isFeatured: Joi.boolean(),
}).min(1);

export const createCategorySchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(1000).allow("", null),
  image: Joi.string().max(500).allow("", null),
  parentId: Joi.string().uuid().allow(null),
});

export const updateCategorySchema = Joi.object({
  name: Joi.string().min(1).max(100),
  description: Joi.string().max(1000).allow("", null),
  image: Joi.string().max(500).allow("", null),
  parentId: Joi.string().uuid().allow(null),
  isActive: Joi.boolean(),
}).min(1);
