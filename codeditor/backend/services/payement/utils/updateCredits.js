import axios from "axios";
import config from "../config/config.js";

export const adCredits = async (userId, credits, plan) => {
  try {
    const { data } = await axios.post(`${config.AUTH_SERVICE}/user/add-credits`, {
      userId,
      credits,
      plan
    });
    return data;
  } catch (error) {
    console.log(error.response?.data || error.message);
    return null;
  }
};
