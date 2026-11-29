
const express = require("express");
const crypto = require("crypto");
const mongoose = require("mongoose");

const Feedback = require("../models/Feedback");
const Product = require("../models/Product");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Format feedback for the frontend
const formatFeedback = (feedback) => ({
  feedbackId: feedback.feedbackId,
  name: feedback.anonymous ? "Anonymous" : feedback.name,
  email: feedback.anonymous ? "" : feedback.email,
  rating: feedback.rating,
  message: feedback.message,
  createdAt: feedback.createdAt,
});

// POST: Submit feedback (public endpoint)
router.post("/", async (req, res) => {
  try {
    const {
      productId,
      name,
      email,
      message,
      rating,
      anonymous = false,
    } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Feedback message is required.",
      });
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5.",
      });
    }

    if (!anonymous && (!name?.trim() || !email?.trim())) {
      return res.status(400).json({
        message: "Name and email are required for non-anonymous feedback.",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or inactive.",
      });
    }

    const feedback = await Feedback.create({
      feedbackId: crypto.randomUUID(),
      productId: product._id,
      name: anonymous ? "Anonymous" : name.trim(),
      email: anonymous ? "" : email.trim().toLowerCase(),
      message: message.trim(),
      rating,
      anonymous: Boolean(anonymous),
    });

    // Recalculate product rating and feedback count
    const stats = await Feedback.aggregate([
      {
        $match: {
          productId: product._id,
        },
      },
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    await Product.findByIdAndUpdate(product._id, {
      totalFeedback: stats[0].totalFeedback,
      averageRating: Number(stats[0].averageRating.toFixed(2)),
    });

    res.status(201).json({
      message: "Feedback submitted successfully.",
      feedback: formatFeedback(feedback),
    });
  } catch (error) {
    console.error("Submit feedback error:", error.message);
    res.status(500).json({
      message: "Failed to submit feedback.",
    });
  }
});

// GET: Fetch all feedback belonging to the logged-in owner
router.get("/", protect, async (req, res) => {
  try {
    const products = await Product.find({
      ownerId: req.user._id,
    }).select("_id");

    const productIds = products.map((product) => product._id);

    const feedback = await Feedback.find({
      productId: { $in: productIds },
    }).sort({ createdAt: -1 });

    res.json(feedback.map(formatFeedback));
  } catch (error) {
    console.error("Fetch feedback error:", error.message);
    res.status(500).json({
      message: "Failed to fetch feedback.",
    });
  }
});

// GET: Export owner's feedback as CSV
router.get("/export", protect, async (req, res) => {
  try {
    const products = await Product.find({
      ownerId: req.user._id,
    }).select("_id");

    const productIds = products.map((product) => product._id);

    const feedback = await Feedback.find({
      productId: { $in: productIds },
    }).sort({ createdAt: -1 });

    const escapeCsv = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [
      ["Feedback ID", "Name", "Email", "Rating", "Message", "Created At"],
      ...feedback.map((item) => [
        item.feedbackId,
        item.anonymous ? "Anonymous" : item.name,
        item.anonymous ? "" : item.email,
        item.rating,
        item.message,
        item.createdAt.toISOString(),
      ]),
    ];

    const csv = rows
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="feedlytics-feedback.csv"'
    );

    res.send("\uFEFF" + csv);
  } catch (error) {
    console.error("Export feedback error:", error.message);
    res.status(500).json({
      message: "Failed to export feedback.",
    });
  }
});

module.exports = router;
