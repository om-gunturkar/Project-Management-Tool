import User from "../model/userModel.js";
import { JWT_SECRET } from "../config/env.js";
import { removeAccount } from "../services/accounts.js";
import { createDemoUser } from "../services/demo.js";
import { emailConfigured } from "../services/reminders.js";
import validator from 'validator'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const TOKEN_EXPIRES='24h';

const MAX_AVATAR_LENGTH=90000;
const AVATAR_PATTERN=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

const DEMO_MESSAGE="This isn't available in the demo. Create a free account to use it.";
const isText=(...values)=>values.every((value)=>typeof value === 'string' && value);

const createToken=(user)=>jwt.sign({id:user._id, version:user.tokenVersion}, JWT_SECRET, {expiresIn:TOKEN_EXPIRES})

// .sign() method is used to create (sign) a new JSON Web Token (JWT) using a payload, a secret key, and optional settings like expiration.



//REGISTER FUNCTION

export async function registerUser(req,res){
    const {name,email,password} = req.body || {};

    // To check if the fields are filled properly
    if(!isText(name,email,password)){
        return res.status(400).json({success: false, message:"All Fields Are Required"})
    }
    if(!validator.isEmail(email)){ //will check if email IS email
        return res.status(400).json({success:false,message:"Invalid Email"})
    }
    if(password.length<8){
        return res.status(400).json({success:false,message:"Password must be at least 8 characters"})
    }

    // TO Check if user Exists
    try{
        if(await User.findOne({email})){
            return res.status(409).json({success:false,message:"User Already Exists"})
        }
        const hashed= await bcrypt.hash(password,10); // 10 is salt value (how many hashing algo is applied) , more the number more the security but less the speed
        const user = await User.create({name,email,password:hashed});
        const token=createToken(user);

        res.status(201).json({success:true,token,user:{id:user._id,name:user.name,email:user.email}})
    }
    catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    } 
}

//LOGIN Function
export async function loginUser(req,res){
    const {email,password} = req.body || {};
    if(!isText(email,password)){
        return res.status(400).json({success: false, message:"Email And Password Are Required"})
    }
    try{
        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({success:false, message:"Invalid Credentials"})
        }
        const match = await bcrypt.compare(password,user.password);
        if(!match){
            return res.status(401).json({success:false,message:"Invalid Credentials"})
        }
        const token = createToken(user);
        res.json({success:true,token,user:{id:user._id, name:user.name,email:user.email,avatar:user.avatar}});

    }
    catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

//START A DEMO (a private account with sample data, deleted after a day)
export async function startDemo(req,res){
    try{
        const user = await createDemoUser();
        res.status(201).json({success:true,token:createToken(user),user:{id:user._id,name:user.name,email:user.email,avatar:user.avatar}});
    }
    catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

// GET CURRENT USER
export async function getCurrentUser(req,res){
    try{
        const user=await User.findById(req.user.id).select("name email avatar emailReminders")
        if(!user){
            return res.status(400).json({success:false,message:"User Not Found"})
        }
        res.json({success:true,user,emailConfigured})
    }catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

//UPDATE USER PROFILE

export async function updateProfile(req,res){
    const {name,email} =req.body || {};

    if(req.user.isDemo){
        return res.status(403).json({success:false,message:DEMO_MESSAGE})
    }
    if(!isText(name,email) || !validator.isEmail(email)){
        return res.status(400).json({success:false,message:"Valid name and Email required"})
    }

    try{
        const exists= await User.findOne({email, _id:{$ne:req.user.id}});
        if(exists){
            return res.status(409).json({success:false,message:"email already used by another account"})
        }
        const user = await User.findByIdAndUpdate(
            req.user.id,
            {name,email},
            {new:true,runValidators:true}
        )
        res.json({success:true,user:{name:user.name,email:user.email}})
    }catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

//Change Password Function

export async function updatePassword(req,res){
    const {currentPassword,newPassword} = req.body || {};
    if(req.user.isDemo){
        return res.status(403).json({success:false,message:DEMO_MESSAGE})
    }
    if(!isText(currentPassword,newPassword) || newPassword.length<8){
        return res.status(400).json({success:false,message:"Password invalid or too Short"})
    }
    try{
        const user = await User.findById(req.user.id).select("password")
        if(!user){
            return res.status(404).json({success:false,message:"User Not Found"})
        }
        const match = await bcrypt.compare(currentPassword,user.password);
        if(!match){
            return res.status(401).json({success:false,message:"current password invalid"})
        }
        user.password=await bcrypt.hash(newPassword,10);
        await user.save();
        res.json({success:true,message:"password changed"})
    }catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

//UPDATE PROFILE PHOTO (an empty string removes it)

export async function updateAvatar(req,res){
    const {avatar} = req.body;
    if(typeof avatar !== 'string' || (avatar && (avatar.length>MAX_AVATAR_LENGTH || !AVATAR_PATTERN.test(avatar)))){
        return res.status(400).json({success:false,message:"Please choose a smaller JPG, PNG or WebP image"})
    }
    try{
        await User.updateOne({_id:req.user.id},{avatar});
        res.json({success:true,avatar})
    }catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

//UPDATE EMAIL REMINDERS

export async function updatePreferences(req,res){
    const {emailReminders} = req.body;
    if(typeof emailReminders !== 'boolean'){
        return res.status(400).json({success:false,message:"Invalid preference"})
    }
    if(req.user.isDemo){
        return res.status(403).json({success:false,message:DEMO_MESSAGE})
    }
    if(emailReminders && !emailConfigured){
        return res.status(503).json({success:false,message:"Email is not set up on the server yet"})
    }
    try{
        await User.updateOne({_id:req.user.id},{emailReminders});
        res.json({success:true,emailReminders})
    }catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

//LOG OUT OF ALL DEVICES (older tokens stop matching tokenVersion)

export async function logoutAll(req,res){
    try{
        await User.updateOne({_id:req.user.id},{$inc:{tokenVersion:1}});
        res.json({success:true,message:"Logged out of all devices"})
    }catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}

//DELETE ACCOUNT (its work in other people's projects passes to the project owner)

export async function deleteAccount(req,res){
    const {password} = req.body || {};
    if(req.user.isDemo){
        return res.status(403).json({success:false,message:"Demo accounts are deleted automatically after a day"})
    }
    if(typeof password !== 'string' || !password){
        return res.status(400).json({success:false,message:"Password is required"})
    }
    try{
        const user = await User.findById(req.user.id).select("password");
        if(!await bcrypt.compare(password,user.password)){
            return res.status(401).json({success:false,message:"Password is incorrect"})
        }
        await removeAccount(user._id);
        res.json({success:true,message:"Account deleted"})
    }catch(err){
        console.log(err);
        res.status(500).json({success:false,message:'Server Error'})
    }
}
