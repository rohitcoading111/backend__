import config from "../config/config.js";
import razorpay from "../config/razorpay.js";
import Payment from "../models/payement.model.js";
import crypto from "crypto";
import { adCredits } from "../utils/updateCredits.js";

const Plans = {
  pro: {
    name: "Pro",
    amount: 29900,
    credits: 500,
  },
  team: {
    name: "Team",
    amount: 79900,
    credits: 2000,
  },
};

export const createOrder = async (req, res) => { // 1. (res, res) ko (req, res) kiya
  try {
    const userId = req.headers["x-user-id"]; // 2. res.headers ki jagah req.headers

    if (!userId) {
      return res.status(400).json({
        message: "user id is missing",
      });
    }

    const { plan } = req.body;
    const selectedPlan = Plans[plan];

    if (!selectedPlan) {
      return res.status(400).json({
        message: "plan not found",
      });
    }

    const order = await razorpay.orders.create({
      amount: selectedPlan.amount,
      currency: "INR", // 3. "INR " se extra space hataya
      receipt: `receipt-${Date.now()}`,
      notes: { userId, plan },
    });

    const payement = await Payment.create({
      userId,
      plan,
      amount: selectedPlan.amount,
      credits: selectedPlan.credits, // 4. Schema mein credits required hai, isliye add kiya
      razorpayOrderId: order.id,
      currency: "INR",
      status: "created",
    });

    return res.status(201).json({
      order: {
        id: order.id,
        amount: order.amount,
        currency: "INR",
      },
      plan: {
        name: selectedPlan.name,
        credits: selectedPlan.credits,
      },
      key_id: config.ROZARPAY_KEY_ID,
    });
  } catch (error) {
    return res.status(500).json({
      message: `create error ${error.message}`,
    });
  }
};

export const verify = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"]; // 5. res.headers ki jagah req.headers

    if (!userId) {
      return res.status(400).json({
        message: "user id is missing",
      });
    }

    // 6. Razorpay frontend se 'razorpay_payment_id' bhejta hai (payement nahi)
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        message:
          "razorpay_order_id, razorpay_payment_id, razorpay_signature not found",
      });
    }

    const payement = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!payement) {
      return res.status(400).json({
        message: "payment not found",
      });
    }

    if (payement.status === "paid") {
      return res.status(400).json({
        message: "payment is already verified",
      });
    }

    // 7. Pipe '|' ke aas-paas spaces nahi hone chahiye warna signature match nahi hoga
    const generatedSignature = crypto
      .createHmac("sha256", config.ROZARPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (razorpay_signature !== generatedSignature) {
      payement.status = "failed";
      await payement.save();
      return res.status(400).json({
        message: "invalid payment signature",
      });
    }

    payement.status = "paid";
    payement.razorpayPaymentId = razorpay_payment_id;
    await payement.save();

    const data = await adCredits({ userId, credits: payement.credits });

    return res.status(200).json({
      message: "payment verified",
    });
  } catch (error) {
    return res.status(500).json({
      message: `verify payment err ${error.message}`,
    });
  }
};
