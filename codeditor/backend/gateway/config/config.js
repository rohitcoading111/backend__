import dotenv from "dotenv";
dotenv.config();

const config = {
    PORT:process.env.PORT,
    FRONTEND_URL:process.env.FRONTEND_URL,
    AUTH_SERVICE:process.env.AUTH_SERVICE,
    PROJECT_SERVICE:process.env.PROJECT_SERVICE,
    FILE_SERVICE:process.env.FILE_SERVICE,
    AI_SERVICE:process.env.AI_SERVICE,
    TERMINAL_SERVICE:process.env.TERMINAL_SERVICE,
    PAYEMENT_SERVICE:process.env.PAYEMENT_SERVICE
}

export default config;