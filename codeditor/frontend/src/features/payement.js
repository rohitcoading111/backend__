import { api } from "../utils/axios"

export const createPayement =  async (plan)=>{
    try {
        const {data} = await api.post("/api/payement/create",{plan})
        return data;
    } catch (error) {
        console.log(error);
        return null;
    }
}


export const verifyPayement =  async ({razorpay_order_id, razorpay_payment_id, razorpay_signature})=>{
    try {
        const {data} = await api.post("/api/payement/verify",{razorpay_order_id, razorpay_payment_id, razorpay_signature})
        return data;
    } catch (error) {
        console.log(error);
        return null;
    }
}
