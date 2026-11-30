
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

const allowedOrigins = [
  "http://localhost:8000",
  "https://feedlytics-eta.vercel.app",
  "https://feedlytics-fwqx4axnk-roopesh-29s-projects.vercel.app"
];

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());
// Authentication routes
app.use("/auth", require("./routes/auth"));
// Admin routes
app.use("/admin", require("./routes/admin"));
// Product routes
app.use("/products", require("./routes/products"));
// Feedback routes
app.use("/feedback", require("./routes/feedback"));
// Analytics routes
app.use("/analytics", require("./routes/analytics"));

app.get("/", (req, res) => {
  res.json({
    message: "Feedlytics API is running!"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Feedlytics API running on port ${PORT}`);
  });
};

startServer();
