import { AppError, ERROR_CODES } from "../utils/errors.js";

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      const messages = error.details.map((d) => d.message).join(", ");
      return next(new AppError(messages, 400, ERROR_CODES.VALIDATION_ERROR));
    }
    req.body = value;
    next();
  };
};

export default validate;
