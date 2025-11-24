import express from "express";
import { PaymentController } from "./payment.controller";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/success", PaymentController.validatePayment);

router.post(
  "/init/:orderId",
  auth(UserRole.CUSTOMER),
  PaymentController.initPayment
);

export const PaymentRoutes = router;
