const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    // 🔹 Basic Info
    name: { type: String },
    email: { type: String },
    mobile: { type: String },
    password: { type: String },
    companyName: { type: String },

    // 🔹 Documents
    aadhaarCardUrl: { type: String },
    panCardUrl: { type: String },
    location: { type: String },

    // 🔹 Employee Limits
    employeesCount: { type: Number, default: 0 },     // total allowed
    myAddedEmployee: { type: Number, default: 0 },    // already added

    // 🔹 Client Identifier
    clientId: { type: String }, // DB me store hoga

    // 🔹 Product Access
    accessibleProducts: { type: [String], default: [] },

    // 🔹 Status
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Client", clientSchema);
