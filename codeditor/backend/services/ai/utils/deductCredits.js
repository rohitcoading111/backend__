import axios from "axios"
import config from "../config/config.js"
export const deductCredits = async (userId,amount) => {
    try {
        const {data} = await axios.post(`${config.AUTH_SERVICE_URL}/user/deduct-credits`,{userId,amount})
        return data;
    } catch (error) {
        console.log(error);
        return null;
    }
}
