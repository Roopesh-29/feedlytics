
const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// All admin routes require admin authentication
router.use(protect, adminOnly);

// GET: Fetch pending owner registrations
router.get("/owners", async (req, res) => {
  try {
    const owners = await User.find({
      role: "owner",
      status: "pending",
    })
      .select("name email status createdAt")
      .sort({ createdAt: -1 });

    res.json(
      owners.map((owner) => ({
        id: owner._id.toString(),
        name: owner.name,
        email: owner.email,
        status: owner.status,
        createdAt: owner.createdAt,
      }))
    );
  } catch (error) {
    console.error("Fetch owners error:", error.message);
    res.status(500).json({ message: "Failed to fetch owners." });
  }
});

// POST: Approve an owner
router.post("/owners/:id/approve", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid owner ID." });
    }

    const owner = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "owner",
        status: "pending",
      },
      { status: "approved" },
      { new: true }
    );

    if (!owner) {
      return res.status(404).json({
        message: "Pending owner not found.",
      });
    }

    res.json({ message: "Owner approved successfully." });
  } catch (error) {
    console.error("Approve owner error:", error.message);
    res.status(500).json({ message: "Failed to approve owner." });
  }
});

// POST: Reject an owner
router.post("/owners/:id/reject", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid owner ID." });
    }

    const owner = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "owner",
        status: "pending",
      },
      { status: "rejected" },
      { new: true }
    );

    if (!owner) {
      return res.status(404).json({
        message: "Pending owner not found.",
      });
    }

    res.json({ message: "Owner rejected successfully." });
  } catch (error) {
    console.error("Reject owner error:", error.message);
    res.status(500).json({ message: "Failed to reject owner." });
  }
});

module.exports = router;
