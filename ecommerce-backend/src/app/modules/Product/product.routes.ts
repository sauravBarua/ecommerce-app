import express from "express";
import { ProductController } from "./product.controller";
import auth from "../../middlewares/auth";
import { multerUpload } from "../../../config/multer.config";
import { parseBody, parseBodyOptional } from "../../middlewares/bodyParser";
import { UserRole } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import { productValidationSchemas } from "./product.validation";

const router = express.Router();

router.get("/", ProductController.getProducts);

// Generate slugs for existing products (admin only)
router.post(
  "/generate-slugs",
  auth(UserRole.ADMIN),
  ProductController.generateSlugs
);

// Get product by slug
router.get("/slug/:slug", ProductController.getProductBySlug);

router.get(
  "/:id",
  validateRequest(productValidationSchemas.getSingleProductSchema),
  ProductController.getProduct
);

router.post(
  "/create-product",
  auth(UserRole.ADMIN), // Restrict to moderators
  multerUpload.fields([{ name: "file" }]),
  parseBody,
  validateRequest(productValidationSchemas.createProductSchema),
  ProductController.createProduct
);

router.patch(
  "/:id",
  auth(UserRole.ADMIN), // Restrict to moderators
  multerUpload.fields([{ name: "file" }]),
  parseBodyOptional,
  validateRequest(productValidationSchemas.updateProductSchema),
  ProductController.updateProduct
);

// Alternative update route that accepts both 'file' and 'images' field names
// router.patch(
//   "/:id/update-with-images",
//   auth(UserRole.ADMIN),
//   multerUpload.fields([
//     { name: "file", maxCount: 10 },
//     { name: "images", maxCount: 10 },
//   ]),
//   parseBodyOptional,
//   ProductController.updateProduct
// );

router.delete(
  "/:id/delete",
  auth(UserRole.ADMIN),
  validateRequest(productValidationSchemas.deleteProductSchema),
  ProductController.deleteProduct
);

export const ProductRoutes = router;
