
const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");

// 1. Add product to cart
router.post("/:userId", async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Invalid quantity"
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        let cart = await Cart.findOne({
            userId: req.params.userId
        });

        if (!cart) {
            cart = new Cart({
                userId: req.params.userId,
                items: []
            });
        }

        const item = cart.items.find(
            i => i.productId.toString() === productId
        );

        if (item) {
            item.quantity += quantity;
        } else {
            cart.items.push({ productId, quantity });
        }

        await cart.save();

        res.status(201).json({
            message: "Product added to cart",
            cart
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 2. View cart
router.get("/:userId", async (req, res) => {
    try {
        const cart = await Cart.findOne({
            userId: req.params.userId
        }).populate("items.productId");

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        res.status(200).json(cart);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 3. Update product quantity
router.put("/:userId/:productId", async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Invalid quantity"
            });
        }

        const cart = await Cart.findOne({
            userId: req.params.userId
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            i => i.productId.toString() === req.params.productId
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const product = await Product.findById(req.params.productId);

        if (!product || product.stock < quantity) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        item.quantity = quantity;

        await cart.save();

        res.status(200).json({
            message: "Cart updated",
            cart
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 4. Remove product from cart
router.delete("/:userId/:productId", async (req, res) => {
    try {
        const cart = await Cart.findOne({
            userId: req.params.userId
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            i => i.productId.toString() !== req.params.productId
        );

        await cart.save();

        res.status(200).json({
            message: "Product removed from cart",
            cart
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;

