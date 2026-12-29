import mongoose from "mongoose";

const userSchema= new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
    },
    avatar:{
        type:String,
        default:''
    },
    emailReminders:{
        type:Boolean,
        default:false
    },
    tokenVersion:{
        type:Number,
        default:0
    },
    isDemo:{
        type:Boolean,
        default:false
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
})

const userModel=mongoose.models.user || mongoose.model("user", userSchema);
//mongoose.models.user: Checks if the User model is already defined in Mongoose’s internal registry.
//mongoose.model("user", userSchema): If not defined, it creates a new model named "user" using userSchema.


export default userModel;