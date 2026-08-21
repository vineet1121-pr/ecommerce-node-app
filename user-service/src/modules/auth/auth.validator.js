import Joi from "joi";

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  firstName: Joi.string().min(1).max(50).required(),
  lastName: Joi.string().min(1).max(50).required(),
  phone: Joi.string().max(20).allow("", null),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const updateProfileSchema = Joi.object({
  firstName: Joi.string().min(1).max(50),
  lastName: Joi.string().min(1).max(50),
  phone: Joi.string().max(20).allow("", null),
}).min(1);

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).max(128).required(),
});

export const addressSchema = Joi.object({
  label: Joi.string().max(30).default("Home"),
  fullName: Joi.string().min(1).max(100).required(),
  phone: Joi.string().min(1).max(20).required(),
  street: Joi.string().min(1).max(200).required(),
  city: Joi.string().min(1).max(100).required(),
  state: Joi.string().min(1).max(100).required(),
  zipCode: Joi.string().min(1).max(20).required(),
  country: Joi.string().max(50).default("US"),
  isDefault: Joi.boolean(),
});

export const updateAddressSchema = Joi.object({
  label: Joi.string().max(30),
  fullName: Joi.string().min(1).max(100),
  phone: Joi.string().min(1).max(20),
  street: Joi.string().min(1).max(200),
  city: Joi.string().min(1).max(100),
  state: Joi.string().min(1).max(100),
  zipCode: Joi.string().min(1).max(20),
  country: Joi.string().max(50),
  isDefault: Joi.boolean(),
}).min(1);

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});
