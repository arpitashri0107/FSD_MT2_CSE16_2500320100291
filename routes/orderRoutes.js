const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// 1. Place Order
router.post("/:userId", async (req, res) => {
    try {
        const userId = req.params.userId;

        const cart = await Cart.findOne({ userId });

        if (!cart || cart.items.length === 0) {
            return res.status(404).json({
                message: "Cart is empty"
            });
        }

        let totalAmount = 0;

        for (const item of cart.items) {
            const product = await Product.findById(item.productId);

            if (!product || product.stock < item.quantity) {
                return res.status(400).json({
                    message: "Product unavailable or insufficient stock"
                });
            }

            totalAmount += product.price * item.quantity;
        }

        const order = new Order({
            userId,
            items: cart.items,
            totalAmount
        });

        await order.save();

        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. Get all orders
router.get("/", async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("items.productId");

        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 3. Get order by ID
router.get("/:orderId", async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId)
            .populate("items.productId");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json(order);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 4. Update order status
router.put("/:orderId", async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(
            req.params.orderId,
            { status: req.body.status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order status updated",
            order
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 5. Cancel order
router.delete("/:orderId", async (req, res) => {
    try {
        const order = await Order.findByIdAndDelete(
            req.params.orderId
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order cancelled",
            order
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;