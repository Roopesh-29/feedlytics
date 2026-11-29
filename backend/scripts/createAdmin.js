require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      console.log("An admin account already exists:", existingAdmin.email);
      return;
    }

    const admin = await User.create({
      name: "Feedlytics Admin",
      email: "admin@feedlytics.com",
      password: "ChangeThisPassword123!",
      role: "admin",
      status: "approved",
    });

    console.log("Admin account created:", admin.email);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();