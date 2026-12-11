import ApiError from "../utils/ApiError.js";

const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    return next(
      new ApiError(400, "Invalid search parameters", errors)
    );
  }

  req.validatedQuery = result.data;

  return next();
};

export default validateQuery;
