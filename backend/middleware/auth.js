import jwt from 'jsonwebtoken';
import User from '../model/userModel.js';
import { JWT_SECRET } from '../config/env.js';

export default async function authMiddleware(req,res,next){
    //Grab The Bearer Token From Auth header
    const authHeader = req.headers?.authorization;
    if(!authHeader || !authHeader.startsWith('Bearer')){
        return res
        .status(401)
        .json({success:false,message:"Not Authorized, token missing"})
    }

    const token = authHeader.split(' ')[1];
    
    //Verify And Attach User Object
    try{
        const payload = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(payload.id).select('-password -avatar');
        if(!user){
            return res.status(401).json({success:false,message:"User Not Found"})
        }
        if((payload.version ?? 0) !== user.tokenVersion){
            return res.status(401).json({success:false,message:"Session ended, please log in again"})
        }
        req.user = user;
        next();
    }catch(err){
        console.log("JWT Verification Failed:",err.message)
        return res.status(401).json({success:false,message:"Token Invalid or Expired"})
    }
}