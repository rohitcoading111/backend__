import dotenv from "dotenv";
dotenv.config();

const config = {
    PORT:process.env.PORT,
    FRONTEND_URL:process.env.FRONTEND_URL
}

export default config;