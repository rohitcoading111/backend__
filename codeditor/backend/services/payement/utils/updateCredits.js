import axios from "axios"
import config from "../config/config.js"
export const adCredits = async (userId,credits) => {
    try {
        const {data} = await axios.post(`${config.AUTH_SERVICE}/user/add-credits`,{userId,credits})
        return data;
    } catch (error) {
        console.log(error);
        return null;
    }
}
