import { body, validationResult } from "express-validator";

export const createInterviewCategoryValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ max: 80 })
    .withMessage("Category name cannot exceed 80 characters"),

  body("slug")
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage("Category slug is required")
    .isLength({ max: 80 })
    .withMessage("Category slug cannot exceed 80 characters")
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Category slug must use lowercase letters, numbers, and hyphens"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Category description cannot exceed 500 characters"),

  body("order")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Order must be a non-negative integer")
    .toInt(),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    next();
  },
];
