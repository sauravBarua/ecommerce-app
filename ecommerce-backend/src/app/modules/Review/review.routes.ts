import express from "express";
import auth from "../../middlewares/auth";
import { ReviewController } from "./review.controller";
import validateRequest from "../../middlewares/validateRequest";
import { reviewValidationSchemas } from "./review.validation";
import { UserRole } from "@prisma/client";

const router = express.Router();

// Get all reviews (paginated)
router.get("/", ReviewController.getAllFromDB);

// Get reviews for a specific product (paginated)
router.get("/:productId", ReviewController.getProductReviews);

// Create a new review
router.post(
  "/",
  auth(UserRole.CUSTOMER),
  validateRequest(reviewValidationSchemas.createReview),
  ReviewController.createReview
);

export const ReviewRoutes = router;
