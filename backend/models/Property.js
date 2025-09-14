import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  address: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  barangay: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ["Apartment", "Dorm", "House", "Studio"], // Optional: Restrict category options
  },
  numberOfRooms: {
    type: Number,
    min: 0,
    default: 0, // 0 can represent studio / open layout
  },
  areaSqm: {
    type: Number,
    min: 0,
    default: 0,
  },
  petFriendly: {
    type: Boolean,
    default: false,
  },
  allowedPets: {
    type: String,
    default: "",
  },
  occupancy: {
    type: Number,
    required: true,
    default: 1, 
  },
  parking: {
    type: Boolean,
    default: false,
  },
  rules: {
    type: String,
    default: "",
  },
  landmarks: {
    type: String,
    default: "",
  },
  images: {
    type: [String], // Storing image URLs
    default: [],
  },
  latitude: {
    type: Number,
    default: null,
  },
  longitude: {
    type: Number,
    default: null,
  },
  // Optional single video clip for the property (e.g. walkthrough) – stored as relative path like /uploads/properties/12345.mp4
  video: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    enum: ['approved','pending','rejected','archived'],
    default: 'approved',
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Property", propertySchema);
