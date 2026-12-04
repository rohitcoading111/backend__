
import mongoose from "mongoose";

const liveRecordingSchema = new mongoose.Schema(
  {
    liveSession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LiveSession",
      required: true,
      unique: true,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
    },

    title: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    roomId: {
      type: String,
      required: true,
    },

    egressId: {
      type: String,
      unique: true,
      sparse: true,
    },

    status: {
      type: String,
      enum: [
        "NOT_STARTED",
        "RECORDING",
        "PROCESSING",
        "COMPLETED",
        "FAILED",
      ],
      default: "NOT_STARTED",
    },

    storageProvider: {
      type: String,
      enum: ["S3"],
      default: "S3",
    },

    storageKey: {
      type: String,
      default: null,
    },

    fileSize: {
      type: Number,
      default: 0,
    },

    duration: {
      type: Number,
      default: 0,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    stoppedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    failureReason: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

liveRecordingSchema.index({
  course: 1,
  status: 1,
});

liveRecordingSchema.index({
  instructor: 1,
  createdAt: -1,
});

const LiveRecording = mongoose.model(
  "LiveRecording",
  liveRecordingSchema
);

export default LiveRecording;
