import express from "express";
import { placeOrderRazorpay, verifyRazorpay, userOrders, listOrders, updateStatus, razorpayWebhook } from "../controllers/orderController.js";
import authMiddleware from "../middleware/auth.js";

const orderRouter = express.Router();

orderRouter.post("/razorpay", authMiddleware, placeOrderRazorpay);
orderRouter.post("/verify", authMiddleware, verifyRazorpay);
orderRouter.post("/userorders", authMiddleware, userOrders);
orderRouter.get("/list", listOrders);
orderRouter.post("/status", updateStatus);
orderRouter.post("/webhook", razorpayWebhook);

export default orderRouter;
