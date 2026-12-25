import dotenv from "dotenv";
dotenv.config();

const config = {
    PORT:process.env.PORT,
    FRONTEND_URL:process.env.FRONTEND_URL,
    AUTH_SERVICE:process.env.AUTH_SERVICE,
    PROJECT_SERVICE:process.env.PROJECT_SERVICE,
    FILE_SERVICE:process.env.FILE_SERVICE,
    AI_SERVICE:process.env.AI_SERVICE
}

export default config;