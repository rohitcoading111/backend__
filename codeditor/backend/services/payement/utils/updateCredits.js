import axios from "axios"
import config from "../config/config.js"
export const adCredits = async (userId,credits) => {
    const {data} = await axios.post(`${config.AUTH_SERVICE}/user/add-credits`,{userId,credits})
    return data;
}
