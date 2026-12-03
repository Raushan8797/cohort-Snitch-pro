import { body, validationResult } from "express-validator";

export const createProductValidator = [
  body("title")
    .exists()
    .withMessage("title is required")
    .bail()
    .isString()
    .withMessage("title must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("title length must be between 2 to 100 characters")
    .isAlpha("en-US", { ignore: " " })
    .withMessage("title must contain only letters")
    .bail(),
  body("description")
    .exists()
    .withMessage("description is required")
    .bail()
    .isString()
    .withMessage("description must be a string")
    .bail()
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage("description length must be between 10 to 200 characters"),
  body("price.amount")
    .exists()
    .withMessage("price amount is required")
    .bail()
    .isFloat({ gt: 0 })
    .withMessage("price.amount must be a positive number"),
  body("price.currency")
    .exists()
    .withMessage("price currency is required")
    .bail()
    .isString()
    .withMessage("price.currency must be a string")
    .bail()
    .isIn(["INR", "USD"])
    .withMessage("price.currency must be either INR or USD"),
  body("category").exists(),
];
