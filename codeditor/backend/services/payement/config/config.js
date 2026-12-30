import dotenv from "dotenv";
dotenv.config();

const config = {
    PORT:process.env.PORT,
    MONGO_URI:process.env.MONGO_URI,
    ROZARPAY_KEY_ID:process.env.ROZARPAY_KEY_ID,
    ROZARPAY_KEY_SECRET:process.env.ROZARPAY_KEY_SECRET,
    AUTH_SERVICE:process.env.AUTH_SERVICE
}

export default config;