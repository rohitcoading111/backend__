import Razorpay from "razorpay"
import config from "./config.js"

const razorpay = new Razorpay({
    key_id:config.ROZARPAY_KEY_ID,
    key_secret:config.ROZARPAY_KEY_SECRET
})


export default razorpay;