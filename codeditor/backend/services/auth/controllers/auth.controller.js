import {app} from "../config/firebase.js"
import {getAuth} from "firebase-admin/auth"
import userModel from "../models/user.model.js"
export const login = async (req,res)=>{
    try {
        const {token} = req.body;
        const decoded =await getAuth(app).verifyIdToken(token);
        let user = await userModel.findOne({
            firebaseUid:decoded.uid
        })

        if(!user){
            user = await userModel.create({
                firebaseUid:decoded.uid,
                name:decoded.name,
                email:decoded.email,
                avtar:decoded.picture,
            })
        }

         

        return res.json({decoded})
        
    } catch (error) {
        return res.status(500).json({message:`login error ${error}`})
    }
}