import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "userModel", // Quotes mein model ka naam likhein
      required: true,
    },
    plan: { // 'plsm' ko 'plan' kiya
      type: String,
      enum: ["pro", "team"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    credits: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    razorpayOrderId: {
      type: String,
      required: true, // 'reqquired' ki spelling theek ki
    },
    razorpayPaymentId: { // 'razorpayPayementId' ki spelling theek ki
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["paid", "created", "failed"], // 'pain' ko 'paid' kiya
      default: "created", // Quotes lagaye (bina quotes ke ReferenceError aayega)
    },
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
