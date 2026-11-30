import mongoose from "mongoose";

const projectInquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    // Request type: Predefined package or custom project
    projectType: {
      type: String,
      enum: ["custom", "Basic", "Medium", "Advanced"],
      required: true,
    },

    // Reference to the selected predefined package
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SoftwarePackage",
      default: null,
    },

    // Package snapshot at the time of request
    packageName: {
      type: String,
      default: "",
    },

    packagePrice: {
      type: Number,
      default: null,
    },

    // Custom project fields (will be used later)
    requirements: {
      type: [String],
      default: [],
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    budget: {
      type: String,
      default: "",
    },

    timeline: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Pending", "Contacted", "In Discussion", "Completed", "Rejected"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

const ProjectInquiry = mongoose.model(
  "ProjectInquiry",
  projectInquirySchema
);

export default ProjectInquiry;