import { app } from "../config/firebase.js";
import { getAuth } from "firebase-admin/auth";
import userModel from "../models/user.model.js";
import crypto from "crypto";
import config from "../config/config.js";
import redis from "../../../shared/redis/redis.js";

export const login = async (req, res) => {
  try {
    const { token } = req.body;
    const decoded = await getAuth(app).verifyIdToken(token);
    let user = await userModel.findOne({
      firebaseUid: decoded.uid,
    });

    if (!user) {
      user = await userModel.create({
        firebaseUid: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        avtar: decoded.picture,
      });
    }

    const sessionId = crypto.randomUUID();
    const sessionTTL = 7 * 24 * 60 * 60; // 7 days in seconds

    await redis.set(`user-session-${user._id}`, sessionId, "EX", sessionTTL);
    await redis.set(
      `session-${sessionId}`,
      JSON.stringify({
        name: user.name,
        _id: user._id,
        email: user.email,
        avtar: user.avtar,
        credits: user.credits,
      }),
      "EX",
      sessionTTL
    );

    res.cookie("session", sessionId, {
      httpOnly: true,
      secure: config.NODE_ENV === "production", // Production (HTTPS) mein true karein
      sameSite: config.NODE_ENV === "production"?"none":"lax",
      maxAge: sessionTTL * 1000,
    });

    return res.status(200).json(user);
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: `Login error: ${error.message}` });
  }
};

export const logout = async (req, res) => {
  try {
    const sessionId = req.cookies?.session;

    if (sessionId) {
      // Optional: user-session key bhi delete karne ke liye pehle session data get kar sakte hain
      const sessionData = await redis.get(`session-${sessionId}`);
      if (sessionData) {
        const parsedUser = JSON.parse(sessionData);
        await redis.del(`user-session-${parsedUser._id}`);
      }
      await redis.del(`session-${sessionId}`);
    }

    res.clearCookie("session");
    return res.status(200).json({ message: "Logout Successfully" });
  } catch (error) {
    return res.status(500).json({ message: `Logout error: ${error.message}` });
  }
};

export const deductCredits = async (req, res) => {
  try {
    const { userId, amount } = req.body;

    if (!userId || !amount || amount <= 0) {
      return res.status(400).json({
        message: "Valid userId and amount are required",
      });
    }

    // .select("credits") hata diya hai taaki Redis update ke liye user ka poora data mile
    const user = await userModel.findOneAndUpdate(
      { _id: userId, credits: { $gte: amount } },
      { $inc: { credits: -amount } },
      { returnDocument: "after" }
    );

    if (!user) {
      return res.status(400).json({
        message: "Insufficient credits or user not found",
      });
    }

    // Check karein ki user ka active session Redis mein hai ya nahi
    const sessionId = await redis.get(`user-session-${userId}`);
    if (sessionId) {
      const ttl = await redis.ttl(`session-${sessionId}`); // Bacha hua expiry time preserve karein
      await redis.set(
        `session-${sessionId}`,
        JSON.stringify({
          name: user.name,
          _id: user._id,
          email: user.email,
          avtar: user.avtar,
          credits: user.credits,
        }),
        "EX",
        ttl > 0 ? ttl : 7 * 24 * 60 * 60
      );
    }

    return res.status(200).json({
      credits: user.credits,
    });
  } catch (error) {
    console.error("Deduct Credits Error:", error);
    return res.status(500).json({
      message: `Deduct credits error: ${error.message}`,
    });
  }
};


export const addCredits = async (req, res) => {
  try {
    const { userId, plan, credits } = req.body;

    if (!userId || !credits || Number(credits) <= 0) {
      return res.status(400).json({
        message: "Valid userId and credits are required",
      });
    }

    // Credits ADD karne ke liye +Number(credits) aur optional plan update
    const updateData = { $inc: { credits: Number(credits) } };
    if (plan) {
      updateData.$set = { plan };
    }

    const user = await userModel.findOneAndUpdate(
      { _id: userId },
      updateData,
      { returnDocument: "after" }
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Active session Redis mein update karein
    const sessionId = await redis.get(`user-session-${userId}`);
    if (sessionId) {
      const ttl = await redis.ttl(`session-${sessionId}`);
      await redis.set(
        `session-${sessionId}`,
        JSON.stringify({
          name: user.name,
          _id: user._id,
          email: user.email,
          avtar: user.avtar,
          plan: user.plan,
          credits: user.credits,
        }),
        "EX",
        ttl > 0 ? ttl : 7 * 24 * 60 * 60
      );
    }

    return res.status(200).json({
      credits: user.credits,
    });
  } catch (error) {
    console.error("Add Credits Error:", error);
    return res.status(500).json({
      message: `Add credits error: ${error.message}`,
    });
  }
};

