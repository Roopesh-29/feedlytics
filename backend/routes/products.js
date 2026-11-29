
const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Convert MongoDB product into frontend format
const formatProduct = (product) => ({
  productId: product._id.toString(),
  ownerId: product.ownerId.toString(),
  name: product.name,
  slug: product.slug,
  description: product.description,
  category: product.category,
  isActive: product.isActive,
  totalFeedback: product.totalFeedback,
  averageRating: product.averageRating,
  createdAt: product.createdAt,
});

// GET: All active products for customers (public)
router.get("/", async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
    }).sort({ createdAt: -1 });

    res.json(products.map(formatProduct));
  } catch (error) {
    console.error("Get public products error:", error.message);
    res.status(500).json({ message: "Failed to fetch products." });
  }
});

// GET: Products belonging to logged-in owner
router.get("/my-products", protect, async (req, res) => {
    console.log("MY-PRODUCTS ROUTE HIT");
  try {
    console.log("Authenticated user:", {
      id: req.user._id.toString(),
      email: req.user.email,
    });

    const products = await Product.find({
      ownerId: req.user._id,
    }).sort({ createdAt: -1 });

    console.log(
      "Products returned:",
      products.map((p) => ({
        name: p.name,
        ownerId: p.ownerId.toString(),
      }))
    );

    res.json(products.map(formatProduct));
  } catch (error) {
    console.error("Get owner products error:", error.message);
    res.status(500).json({
      message: "Failed to fetch your products.",
    });
  }
});

// GET: Product by slug
router.get("/:slug", async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.json(formatProduct(product));
  } catch (error) {
    console.error("Get product error:", error.message);
    res.status(500).json({ message: "Failed to fetch product." });
  }
});

// POST: Create product
router.post("/", protect, async (req, res) => {
  try {
    const { name, description, category } = req.body;

    if (!name?.trim() || !description?.trim() || !category?.trim()) {
      return res.status(400).json({
        message: "Name, description and category are required.",
      });
    }

    const slug = `${name.trim().toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString(36)}`;

    const product = await Product.create({
      ownerId: req.user._id,
      name: name.trim(),
      slug,
      description: description.trim(),
      category: category.trim(),
    });

    res.status(201).json(formatProduct(product));
  } catch (error) {
    console.error("Create product error:", error.message);
    res.status(500).json({ message: "Failed to create product." });
  }
});

// PUT: Update product
router.put("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const { name, description, category, isActive } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description.trim();
    if (category !== undefined) updates.category = category.trim();
    if (isActive !== undefined) updates.isActive = isActive;

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.json(formatProduct(product));
  } catch (error) {
    console.error("Update product error:", error.message);
    res.status(500).json({ message: "Failed to update product." });
  }
});

// DELETE: Delete product
// DELETE: Deactivate product
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        ownerId: req.user._id,
      },
      {
        $set: { isActive: false },
      },
      {
        new: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    res.json({
      message: "Product deactivated successfully.",
    });
  } catch (error) {
    console.error("Deactivate product error:", error.message);
    res.status(500).json({
      message: "Failed to deactivate product.",
    });
  }
});

module.exports = router;
