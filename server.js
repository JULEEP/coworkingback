// ======================================================
// ✅ LOAD ENV VARIABLES FIRST
// ======================================================
require("dotenv").config();

// ======================================================
// 🔥 CRITICAL DNS FIX (MongoDB Atlas Fix)
// ======================================================
const dns = require("dns");

// Force stable DNS providers
dns.setServers([
  "8.8.8.8",
  "8.8.4.4",
  "1.1.1.1",
  "208.67.222.222"
]);

// Force IPv4
const originalLookup = dns.lookup;
dns.lookup = (hostname, options, callback) => {
  if (typeof options === "function") {
    callback = options;
    options = { family: 4, hints: dns.ADDRCONFIG };
  } else {
    options = options || {};
    options.family = 4;
    options.hints = dns.ADDRCONFIG;
  }
  return originalLookup(hostname, options, callback);
};

console.log("🔧 DNS Fix Applied");
console.log("📡 Active DNS Servers:", dns.getServers());

// ======================================================
// ✅ IMPORT PACKAGES
// ======================================================
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet");
const compression = require("compression");

// ======================================================
// ✅ INITIALIZE EXPRESS
// ======================================================
const app = express();

// ======================================================
// ✅ SECURITY + PERFORMANCE MIDDLEWARE
// ======================================================
app.use(helmet());
app.use(compression());

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://yourfrontend.vercel.app",
  "http://62.72.29.27:4005"
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Debug logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ======================================================
// ✅ ROUTES
// ======================================================
app.use("/api/auth", require("./routes/auth"));
app.use("/api/cabins", require("./routes/cabins"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/bookings", require("./routes/bookings"));

// ======================================================
// ✅ HEALTH CHECK ROUTE
// ======================================================
app.get("/", (req, res) => {
  res.json({
    status: "✅ Server Running",
    database:
      mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
    dnsServers: dns.getServers(),
    uptime: process.uptime(),
  });
});

// ======================================================
// 🔥 MONGODB CONNECTION (PRODUCTION SAFE)
// ======================================================
const MONGO_URI = process.env.MONGO_URL;

console.log("🔄 Connecting to MongoDB...");

mongoose
  .connect(MONGO_URI, {
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
    socketTimeoutMS: 60000,
    family: 4,
    tls: true,
    tlsAllowInvalidCertificates: true,
    tlsAllowInvalidHostnames: true,
    retryWrites: true,
    retryReads: true,
    w: "majority",
    maxPoolSize: 10,
    minPoolSize: 1,
    bufferCommands: true,
    heartbeatFrequencyMS: 10000,
  })
  .then(() => {
    console.log("✅ MongoDB Connected Successfully!");
    console.log("📊 Database:", mongoose.connection.name);
    console.log("🌐 Host:", mongoose.connection.host);
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Failed ❌");
    console.error("Error:", err.message);

    if (err.name === "MongooseServerSelectionError") {
      console.error("🔍 FIX:");
      console.error("1️⃣  Use VPN");
      console.error("2️⃣  Check Atlas IP whitelist (0.0.0.0/0)");
      console.error("3️⃣  Avoid mobile hotspot");
      console.error("4️⃣  Run: ipconfig /flushdns");
    }
  });

// ======================================================
// 🚀 START SERVER
// ======================================================
const PORT = process.env.PORT || 5050;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`💻 DNS Servers: ${dns.getServers().join(", ")}\n`);
});

// Port error handling
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} already in use`);
  } else {
    console.error("❌ Server Error:", err);
  }
});

// ======================================================
// ✅ GLOBAL ERROR HANDLERS (Production Safe)
// ======================================================
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Promise Rejection:", err);
});

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
  process.exit(1);
});

// ======================================================
// ✅ GRACEFUL SHUTDOWN
// ======================================================
process.on("SIGINT", async () => {
  console.log("\n👋 Shutting down gracefully...");
  await mongoose.connection.close();
  server.close(() => {
    console.log("👋 Server closed");
    process.exit(0);
  });
});