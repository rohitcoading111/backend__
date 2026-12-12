import dotenv from "dotenv";
dotenv.config();

const config = {
    PORT:process.env.PORT,
    FRONTEND_URL:process.env.FRONTEND_URL,
    AUTH_SERVICE:process.env.AUTH_SERVICE
}

export default config;