import express from "express";
import auth from "../../middlewares/auth";
import { CategoryController } from "./category.controller";
import { multerUpload } from "../../../config/multer.config";
import { parseBody } from "../../middlewares/bodyParser";
import validateRequest from "../../middlewares/validateRequest";
import { CategoryValidtaion } from "./category.validation";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", CategoryController.getAllFromDB);

router.post(
  "/",
  auth(UserRole.ADMIN),
  multerUpload.single("file"),
  parseBody,
  validateRequest(CategoryValidtaion.createsValidtaionSchema),
  CategoryController.createCategory
);

router.patch(
  "/:id/update",
  auth(UserRole.ADMIN),
  multerUpload.single("file"),
  parseBody,
  validateRequest(CategoryValidtaion.updateValidationSchema),
  CategoryController.updateCategory
);

router.delete(
  "/:id/delete",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  CategoryController.deleteFromDB
);

router.get(
  "/:id",
  validateRequest(CategoryValidtaion.getSingleCategoryValidationSchema),
  CategoryController.getSingleCategory
);

export const CategoryRoutes = router;
