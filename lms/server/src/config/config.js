
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({
    path: fileURLToPath(new URL("../../.env", import.meta.url)),
});

const config = {
    MONGO_URI: process.env.MONGO_URI,
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRES_IN: process.env.ACCESS_TOKEN_EXPIRES_IN,
    REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN,

    ADMIN_NAME: process.env.ADMIN_NAME,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,

    INSTRUCTOR_NAME: process.env.INSTRUCTOR_NAME,
    INSTRUCTOR_EMAIL: process.env.INSTRUCTOR_EMAIL,
    INSTRUCTOR_PASSWORD: process.env.INSTRUCTOR_PASSWORD,

    IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,
    IMAGEKIT_PUBLIC_KEY: process.env.IMAGEKIT_PUBLIC_KEY,
    IMAGEKIT_URL_ENDPOINT: process.env.IMAGEKIT_URL_ENDPOINT,

    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,

    // Twilio OTP configuration
    TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
    TWILIO_VERIFY_SERVICE_SID: process.env.TWILIO_VERIFY_SERVICE_SID,

    NODE_ENV: process.env.NODE_ENV || "development",
    IS_RENDER: process.env.RENDER === "true",
    API_BASE_URL: process.env.API_BASE_URL,
    FRONTEND_URL: process.env.FRONTEND_URL,

   WHATSAPP_FROM: process.env.WHATSAPP_FROM || "whatsapp:+17372508034",  
   APPOINTMENT_TEMPLATE_SID: process.env.APPOINTMENT_TEMPLATE_SID || "HXfe5ab5f00277942d4d4200328b4d403c",

   GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
   GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
   GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL,

   LIVEKIT_URL:process.env.LIVEKIT_URL,
   LIVEKIT_API_KEY:process.env.LIVEKIT_API_KEY,
   LIVEKIT_API_SECRET:process.env.LIVEKIT_API_SECRET,
   LIVEKIT_WEBHOOK_URL: process.env.LIVEKIT_WEBHOOK_URL,
   bankEncryptionKey: process.env.BANK_ENCRYPTION_KEY,

   GROQ_API_KEY:process.env.GROQ_API_KEY,
   GROQ_MODEL:process.env.GROQ_MODEL,
   GROQ_VISION_MODEL: process.env.GROQ_VISION_MODEL,

   PINECONE_API_KEY:process.env.PINECONE_API_KEY,
   PINECONE_INDEX_NAME:process.env.PINECONE_INDEX_NAME,

   TAVILY_API_KEY:process.env.TAVILY_API_KEY,
   
      // AWS S3 Configuration
   AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
   AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
   AWS_REGION: process.env.AWS_REGION,
   AWS_S3_BUCKET: process.env.AWS_S3_BUCKET,

   FAST2SMS_API_KEY: process.env.FAST2SMS_API_KEY,

   REDIS_URL: process.env.REDIS_URL,

};

export default config;
