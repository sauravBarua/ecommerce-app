import { Router } from "express";
import { BrandController } from "./brand.controller";
import auth from "../../middlewares/auth";
import { multerUpload } from "../../../config/multer.config";
import { parseBody } from "../../middlewares/bodyParser";
import { UserRole } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import { brandValidationSchemas } from "./brand.validation";

const router = Router();

router.get("/", BrandController.getAllBrands);

router.post(
  "/",
  auth(UserRole.ADMIN),
  multerUpload.single("file"),
  parseBody,
  validateRequest(brandValidationSchemas.createBrand),
  BrandController.createBrand
);

router.patch(
  "/:id/update",
  auth(UserRole.ADMIN, UserRole.USER),
  multerUpload.single("file"),
  parseBody,
  validateRequest(brandValidationSchemas.updateBrand),
  BrandController.updateBrand
);

router.delete(
  "/:id/delete",
  auth(UserRole.ADMIN, UserRole.USER),
  validateRequest(brandValidationSchemas.deleteBrand),
  BrandController.deleteBrand
);

router.get(
  "/:id",
  validateRequest(brandValidationSchemas.getSingleBrand),
  BrandController.getSingleBrand
);

export const BrandRoutes = router;
