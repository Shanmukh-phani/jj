import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export const validateRequest = (validations = []) => async (req, _res, next) => {
  await Promise.all(validations.map((validation) => validation.run(req)));

  const result = validationResult(req);
  if (!result.isEmpty()) {
    next(
      new ApiError(
        400,
        'Validation failed',
        result.array().map((item) => item.msg),
      ),
    );
    return;
  }

  next();
};
