import { Router } from "express";
import auth from "../../middlewares/auth";
import { OrderController } from "./order.controller";
import { UserRole } from "@prisma/client";

const router = Router();

router.get(
  "/",
  auth(UserRole.ADMIN, UserRole.CUSTOMER),
  OrderController.getOrders
);

router.get("/my-order", auth(UserRole.CUSTOMER), OrderController.getMyOrders);

router.post(
  "/",
  auth(UserRole.CUSTOMER),
  //add zod
  OrderController.createOrder
);

//delivery status

router.patch(
  "/:id/status",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  OrderController.changeDeliveryStatus
);

router.delete(
  "/delete/:orderId",
  auth(UserRole.CUSTOMER),
  OrderController.deleteOrder
);

export const OrderRoutes = router;
