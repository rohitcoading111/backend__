import crypto from "node:crypto";
import config from "../../../config/config.js";

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_KEY_PREFIX = "mobile-otp:";

const hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");

const normalizeMobile = (mobile) =>
  String(mobile || "").replace(/\D/g, "").slice(-10);

export const createMobileOtpService = ({
  redis,
  fetchImpl = fetch,
  randomInt = crypto.randomInt,
  apiKey = config?.FAST2SMS_API_KEY || process.env.FAST2SMS_API_KEY,
}) => {
  const getOtpKey = (mobile) => `${OTP_KEY_PREFIX}${normalizeMobile(mobile)}`;

  const sendMobileOTP = async (mobile) => {
    const number = normalizeMobile(mobile);

    if (!/^[6-9]\d{9}$/.test(number)) {
      throw new Error("Invalid mobile number");
    }
    if (!apiKey) {
      throw new Error("FAST2SMS_API_KEY missing");
    }

    const otp = String(randomInt(100000, 999999));
    const key = getOtpKey(number);

    await redis.set(key, hashOtp(otp), "EX", Math.ceil(OTP_TTL_MS / 1000));

    try {
      const response = await fetchImpl("https://www.fast2sms.com/dev/bulkV2", {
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

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.return === false) {
        throw new Error(data.message || "Failed to send OTP");
      }
    } catch (error) {
      await redis.del(key);
      throw error;
    }

    return true;
  };

  const verifyMobileOTP = async (mobile, code) => {
    const number = normalizeMobile(mobile);
    const cleanCode = String(code ?? "").trim();
    if (!number || !cleanCode) return false;

    const key = getOtpKey(number);
    const storedHash = await redis.get(key);
    if (!storedHash) return false;

    const isValid = hashOtp(cleanCode) === storedHash;
    if (isValid) await redis.del(key);

    return isValid;
  };

  return { sendMobileOTP, verifyMobileOTP };
};

const getMobileOtpService = async () => {
  const { default: redis } = await import("../../../config/bullmq.js");
  return createMobileOtpService({ redis });
};

export const sendMobileOTP = async (mobile) =>
  (await getMobileOtpService()).sendMobileOTP(mobile);

export const verifyMobileOTP = async (mobile, code) =>
  (await getMobileOtpService()).verifyMobileOTP(mobile, code);