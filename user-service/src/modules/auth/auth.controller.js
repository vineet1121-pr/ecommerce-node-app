import * as authService from "./auth.service.js";
import { success } from "../../utils/response.js";

export const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return success(res, "Registration successful", {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    }, 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return success(res, "Login successful", {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user.id);
    return success(res, "Logged out successfully");
  } catch (error) {
    next(error);
  }
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    const result = await authService.refreshAccessToken(req.body.refreshToken);
    return success(res, "Token refreshed successfully", result);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.id);
    return success(res, "User fetched successfully", user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user.id, req.body);
    return success(res, "Profile updated successfully", user);
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
    return success(res, "Password changed successfully");
  } catch (error) {
    next(error);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    const address = await authService.addAddress(req.user.id, req.body);
    return success(res, "Address added successfully", address, 201);
  } catch (error) {
    next(error);
  }
};

export const updateAddress = async (req, res, next) => {
  try {
    const address = await authService.updateAddress(req.user.id, req.params.addressId, req.body);
    return success(res, "Address updated successfully", address);
  } catch (error) { 
    next(error);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    await authService.deleteAddress(req.user.id, req.params.addressId);
    return success(res, "Address deleted successfully");
  } catch (error) {
    next(error);
  }
};

export const getAddresses = async (req, res, next) => {
  try {
    const addresses = await authService.getAddresses(req.user.id);
    return success(res, "Addresses fetched successfully", addresses);
  } catch (error) {
    next(error);
  }
};

export const setDefaultAddress = async (req, res, next) => {
  try {
    const address = await authService.setDefaultAddress(req.user.id, req.params.addressId);
    return success(res, "Default address set successfully", address);
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await authService.getAllUsers(page, limit);
    return success(res, "Users fetched successfully", {
      users: result.users,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.params.id);
    return success(res, "User fetched successfully", user);
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await authService.toggleUserStatus(req.params.id);
    return success(res, "User status updated successfully", user);
  } catch (error) {
    next(error);
  }
};
