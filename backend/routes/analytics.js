
const express = require("express");
const Product = require("../models/Product");
const Feedback = require("../models/Feedback");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    // Find products belonging to the logged-in owner
    const products = await Product.find({
      ownerId: req.user._id,
      isActive: true,
    }).select("_id");

    const productIds = products.map((product) => product._id);

    // Find all feedback for those products
    const allFeedback = await Feedback.find({
      productId: { $in: productIds },
    }).sort({ createdAt: -1 });

    const totalProducts = products.length;
    const totalFeedback = allFeedback.length;

    // Initialize rating distribution
    const ratingDistribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let ratingSum = 0;
    let fiveStarCount = 0;

    const uniqueEmails = new Set();

    allFeedback.forEach((item) => {
      ratingDistribution[item.rating]++;
      ratingSum += item.rating;

      if (item.rating === 5) {
        fiveStarCount++;
      }

      if (item.email && !item.anonymous) {
        uniqueEmails.add(item.email.toLowerCase());
      }
    });

    const averageRating =
      totalFeedback > 0
        ? Number((ratingSum / totalFeedback).toFixed(2))
        : 0;

    const uniqueUsers = uniqueEmails.size;

    const fiveStarPercentage =
      totalFeedback > 0
        ? Number(((fiveStarCount / totalFeedback) * 100).toFixed(2))
        : 0;

    // Current and previous calendar month
    const now = new Date();

    const currentMonthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const previousMonthStart = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    const currentMonthFeedback = allFeedback.filter(
      (item) => item.createdAt >= currentMonthStart
    );

    const previousMonthFeedback = allFeedback.filter(
      (item) =>
        item.createdAt >= previousMonthStart &&
        item.createdAt < currentMonthStart
    );

    // Calculate average rating for a feedback group
    const getAverage = (items) => {
      if (items.length === 0) return 0;

      const sum = items.reduce(
        (total, item) => total + item.rating,
        0
      );

      return sum / items.length;
    };

    // Calculate percentage change
    const getTrend = (current, previous) => {
      if (previous === 0) {
        return current > 0 ? 100 : 0;
      }

      return Number(
        (((current - previous) / previous) * 100).toFixed(2)
      );
    };

    const currentFiveStarPercentage =
      currentMonthFeedback.length > 0
        ? (currentMonthFeedback.filter(
            (item) => item.rating === 5
          ).length / currentMonthFeedback.length) * 100
        : 0;

    const previousFiveStarPercentage =
      previousMonthFeedback.length > 0
        ? (previousMonthFeedback.filter(
            (item) => item.rating === 5
          ).length / previousMonthFeedback.length) * 100
        : 0;

    const feedbackTrend = getTrend(
      currentMonthFeedback.length,
      previousMonthFeedback.length
    );

    const ratingTrend = getTrend(
      getAverage(currentMonthFeedback),
      getAverage(previousMonthFeedback)
    );

    const fiveStarTrend = getTrend(
      currentFiveStarPercentage,
      previousFiveStarPercentage
    );

    // Format recent feedback for frontend
    const recentFeedback = allFeedback
      .slice(0, 10)
      .map((item) => ({
        feedbackId: item.feedbackId,
        name: item.anonymous ? "Anonymous" : item.name,
        email: item.anonymous ? "" : item.email,
        rating: item.rating,
        message: item.message,
        createdAt: item.createdAt,
      }));

    res.json({
      totalProducts,
      totalFeedback,
      averageRating,
      uniqueUsers,
      fiveStarPercentage,
      feedbackTrend,
      ratingTrend,
      fiveStarTrend,
      ratingDistribution,
      feedback: recentFeedback,
    });
  } catch (error) {
    console.error("Analytics error:", error.message);

    res.status(500).json({
      message: "Failed to load analytics.",
    });
  }
});

module.exports = router;
