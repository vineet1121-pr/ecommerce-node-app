export const success = (res, message, data = null, statusCode = 200) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

export const successWithPagination = (res, message, data, pagination) => {
  return res.status(200).json({ success: true, message, data, pagination });
};

export const error = (res, message, statusCode = 500, errorCode = "ERROR") => {
  return res.status(statusCode).json({
    success: false,
    message,
    errorCode,
  });
};
