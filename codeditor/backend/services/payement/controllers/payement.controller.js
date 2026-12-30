import config from "../config/config.js"
import razorpay from "../config/razorpay.js"
import Payment from "../models/payement.model.js"
const Plans = {
  pro: {
    name: "Pro",
    amount: 29900,
    credits: 500,
  },
  team: {
    name: "Team",
    amount: 79900,
    credits: 2000,
  },
};


export const createOrder = async(res,res) => {
    try {
        const userId = res.headers["x-user-id"];

        if(!userId) {
          return res.status(400).json({
            message:"user id is missing"
          })
        }

        const {plan} = req.body;
        const selectedPlan = Plans[plan]

        if(!selectedPlan){
          return res.status(400).json({
            message:"plan not found"
          })
        }

        const order = await razorpay.orders.create({
          amount:selectedPlan.amount,
          currency:"INR ",
          receipt:`reciept-${Date.now()}`,
          notes:{userId,plan}
        });

        const payement = await Payment.create({
          userId,
          plan,
          amount:selectedPlan.amount,
          razorpayOrderId:order.id,
          currency:"INR",
          status:"created"
        })

        return res.status(201).json({
          order:{
            id:order.id,
            amount:order.amount,
            currency:"INR"
          },
          plan:{
            name:selectedPlan.name,
            credits:selectedPlan.credits
          },
          key_id:config.ROZARPAY_KEY_ID
        })

    } catch (error) {
        return res.status(500).json({
          message:`create error ${error}`
        })
    }
}   