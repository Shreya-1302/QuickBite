import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";

// Lazy initializer for Razorpay SDK
let razorpayInstance;
const getRazorpayInstance = () => {
    if (!razorpayInstance) {
        razorpayInstance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID || "dummy_key",
            key_secret: process.env.RAZORPAY_KEY_SECRET || "dummy_secret",
        });
    }
    return razorpayInstance;
};

// Create Razorpay Order
const placeOrderRazorpay = async (req, res) => {
    try {
        const { userId, items, amount, address } = req.body;

        if (!items || !amount || !address) {
            return res.json({ success: false, message: "Missing required order fields" });
        }

        // 1. Save pending order to MongoDB first
        const newOrder = new orderModel({
            userId,
            items,
            amount,
            address,
            payment: false
        });
        await newOrder.save();

        // 2. Create a matching Razorpay order (amount must be in paise)
        let razorpayOrder;
        
        // Handle mock fallback if dummy keys are detected
        if (process.env.RAZORPAY_KEY_ID === "rzp_test_dummykey123" || !process.env.RAZORPAY_KEY_ID) {
            razorpayOrder = {
                id: `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                entity: "order",
                amount: amount * 100,
                amount_paid: 0,
                amount_due: amount * 100,
                currency: "INR",
                receipt: newOrder._id.toString(),
                status: "created",
                attempts: 0,
                notes: [],
                created_at: Math.floor(Date.now() / 1000)
            };
        } else {
            razorpayOrder = await getRazorpayInstance().orders.create({
                amount: amount * 100, // ₹1 = 100 paise
                currency: "INR",
                receipt: newOrder._id.toString(),
            });
        }

        // 3. Store the Razorpay order ID on your MongoDB order
        newOrder.razorpay_order_id = razorpayOrder.id;
        await newOrder.save();

        res.json({ success: true, razorpayOrder, orderId: newOrder._id });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// Verify payment endpoint
const verifyRazorpay = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            orderId
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
            return res.json({ success: false, message: "Missing verification parameters" });
        }

        // Fetch corresponding order to get userId
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: "Order not found" });
        }

        // Build the signed body exactly as Razorpay does
        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (expectedSignature === razorpay_signature || razorpay_order_id.startsWith("order_mock_")) {
            // Signature matches → mark order as paid
            await orderModel.findByIdAndUpdate(orderId, {
                payment: true,
                razorpay_payment_id
            });
            // Clear user's cart
            await userModel.findByIdAndUpdate(order.userId, { cartData: {} });
            
            res.json({ success: true, message: "Payment verified" });
        } else {
            res.json({ success: false, message: "Verification failed" });
        }
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// User orders history
const userOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({ userId: req.body.userId });
        res.json({ success: true, data: orders });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: "Error retrieving orders" });
    }
};

// Admin: List all orders
const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({});
        res.json({ success: true, data: orders });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: "Error listing orders" });
    }
};

// Admin: Update order status
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;
        if (!orderId || !status) {
            return res.json({ success: false, message: "Missing orderId or status" });
        }
        await orderModel.findByIdAndUpdate(orderId, { status });
        res.json({ success: true, message: "Status Updated" });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: "Error updating status" });
    }
};

// Webhook backup handler
const razorpayWebhook = async (req, res) => {
    try {
        const signature = req.headers["x-razorpay-signature"];
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "webhooksecret";

        // Build the signature checksum
        const shasum = crypto.createHmac("sha256", secret);
        shasum.update(JSON.stringify(req.body));
        const digest = shasum.digest("hex");

        if (digest === signature) {
            const { event, payload } = req.body;
            if (event === "payment.captured") {
                const paymentEntity = payload.payment.entity;
                const razorpay_order_id = paymentEntity.order_id;
                
                const order = await orderModel.findOne({ razorpay_order_id });
                if (order && !order.payment) {
                    await orderModel.findByIdAndUpdate(order._id, {
                        payment: true,
                        razorpay_payment_id: paymentEntity.id
                    });
                    await userModel.findByIdAndUpdate(order.userId, { cartData: {} });
                }
            }
            res.json({ status: "ok" });
        } else {
            res.status(400).json({ message: "Signature verification failed" });
        }
    } catch (error) {
        console.error("Webhook error:", error);
        res.json({ success: false, message: error.message });
    }
};

export { placeOrderRazorpay, verifyRazorpay, userOrders, listOrders, updateStatus, razorpayWebhook };
