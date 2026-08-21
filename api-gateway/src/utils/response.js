export const success = (res, message, data = null, statusCode = 200) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

export const error = (res, message, statusCode = 500, errorCode = "ERROR") => {
  return res.status(statusCode).json({ success: false, message, errorCode });
};

export const unauthorized = (res, message = "Unauthorized") => {
  return res.status(401).json({ success: false, message, errorCode: "UNAUTHORIZED" });
};

export const forbidden = (res, message = "Forbidden") => {
  return res.status(403).json({ success: false, message, errorCode: "FORBIDDEN" });
};
