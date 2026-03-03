const mongoose = require("mongoose");

const cabinSchema = new mongoose.Schema({
    owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Client", // 🔥 client hi owner
  },
  name: { type: String, },
  description: { type: String },
  capacity: { type: String, },
  price: { type: Number,  },
  images: { type: [String] },
  address: { type: String, },
  amenities: {
    wifi: { type: Boolean, default: false },
    parking: { type: Boolean, default: false },
    lockers: { type: Boolean, default: false },
    privateWashroom: { type: Boolean, default: false },
    secureAccess: { type: Boolean, default: false },
    comfortSeating: { type: Boolean, default: false },
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Cabin", cabinSchema);
