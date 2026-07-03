require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const fs = require("fs-extra");
const path = require("path");

const pdfRoutes = require("./routes/pdfRoutes");
const authRoutes = require("./routes/authRoutes");
const convertRoutes = require("./routes/convertRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Create required folders
fs.ensureDirSync(path.join(__dirname, "../uploads"));
fs.ensureDirSync(path.join(__dirname, "../output"));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use("/files", express.static(path.join(__dirname, "../output")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/convert", convertRoutes);

app.get("/", (req, res) => {
  res.json({ status: "PDFForge API running" });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// MongoDB Connection & Server Start
async function startServer() {
  try {
    mongoose.set("strictQuery", true);

    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ MongoDB Connection Error:");
    console.error(err); // Full error print karega
    process.exit(1);
  }
}

startServer();