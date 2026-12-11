import crypto from "node:crypto";
import config from "../../../config/config.js";

const otpStore = new Map();
const OTP_TTL_MS = 5 * 60 * 1000;

const hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");

const normalizeMobile = (mobile) =>
  String(mobile || "").replace(/\D/g, "").slice(-10);

// User ke mobile number par OTP SMS bhejna
export const sendMobileOTP = async (mobile) => {
  const number = normalizeMobile(mobile);
  const apiKey = config?.FAST2SMS_API_KEY || process.env.FAST2SMS_API_KEY;


  console.log("[F2S-LOG][ENV-CHECK]", {
  fromConfig: Boolean(config?.FAST2SMS_API_KEY),
  fromEnv: Boolean(process.env.FAST2SMS_API_KEY),
});
  console.log("[F2S-LOG][3] sendMobileOTP called", {
    rawMobile: mobile,
    number,
    hasApiKey: Boolean(apiKey),
  });

  if (!/^[6-9]\d{9}$/.test(number)) {
    throw new Error("Invalid mobile number");
  }
  if (!apiKey) {
    throw new Error("FAST2SMS_API_KEY missing");
  }

  const otp = String(crypto.randomInt(100000, 999999));
  otpStore.set(number, {
    hash: hashOtp(otp),
    expiresAt: Date.now() + OTP_TTL_MS,
  });

  const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: {
      authorization: apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      route: "q",
      message: `Your OTP is ${otp}. Valid for 5 minutes.`,
      language: "english",
      flash: 0,
      numbers: number,
    }),
  });

  const data = await res.json().catch(() => ({}));
  console.log("[F2S-LOG][4] Fast2SMS response", {
    status: res.status,
    ok: res.ok,
    data,
  });

  if (!res.ok || data.return === false) {
    otpStore.delete(number);
    throw new Error(data.message || "Failed to send OTP");
  }

  return true;
};

// User ke enter kiye hue OTP ko verify karna
export const verifyMobileOTP = async (mobile, code) => {
  const number = normalizeMobile(mobile);
  const cleanCode = String(code ?? "").trim();
  const entry = otpStore.get(number);

  if (!number || !cleanCode || !entry) return false;

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(number);
    return false;
  }

  const isValid = hashOtp(cleanCode) === entry.hash;
  if (isValid) otpStore.delete(number);

  return isValid;
};