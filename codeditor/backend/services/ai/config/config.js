import dotenv from "dotenv";
dotenv.config();

const config = {
    PORT:process.env.PORT,
    MONGO_URI:process.env.MONGO_URI,
    FILE_SERVICE_URL:process.env.FILE_SERVICE_URL,
    AUTH_SERVICE_URL:process.env.AUTH_SERVICE_URL
}

export default config;