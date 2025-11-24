import express from "express";
import auth from "../../middlewares/auth";
import { MetaController } from "./meta.controller";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get(
  "/metadata",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.CUSTOMER),
  MetaController.fetchDashboardMetaData
);

export const MetaRoutes = router;
