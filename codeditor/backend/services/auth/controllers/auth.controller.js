import { app } from "../config/firebase.js";
import { getAuth } from "firebase-admin/auth";
import userModel from "../models/user.model.js";
import crypto from "crypto";
import redis from "../../../shared/redis/redis.js";

export const login = async (req, res) => {
    try {
        const { token } = req.body;
        const decoded = await getAuth(app).verifyIdToken(token);
        let user = await userModel.findOne({
            firebaseUid: decoded.uid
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

        await redis.set(
            `session-${sessionId}`,
            JSON.stringify({
                name: user.name,
                userId: user._id,
                email: user.email,
                avtar: user.avtar
            }),
            "EX",
            7 * 24 * 60 * 60
        );

        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: false,
            sameSite: "lax", // 'S' capital aur 'lax' rakhein
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json(user);

    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({ message: `login error ${error.message}` });
    }
};

export const logout = async (req, res) => {
    try {
        const sessionId = req.cookies?.session; // req.cookies (plural) use karein
        
        if (sessionId) {
            await redis.del(`session-${sessionId}`);
        }
        
        res.clearCookie("session");
        return res.status(200).json({ message: "Logout Successfully" });
    } catch (error) {
        return res.status(500).json({ message: `logout error ${error.message}` });
    }
};
