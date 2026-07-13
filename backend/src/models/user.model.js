const mongoose=require("mongoose");
const bcrypt=require("bcryptjs");
const validator=require("validator");

const userSchema=new mongoose.Schema({
    fullName:{
        type:String,
        required:[true,"Full name is required"],
        trim:true
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        unique:true,
        lowercase:true,
        trim:true,
        validate:[validator.isEmail,"Please enter a valid email"]
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minlength:6,
        select:false
    },
    role:{
        type:String,
        enum:["student","teacher","admin"],
        default:"student"
    },
    isEmailVerified:{
        type:Boolean,
        default:false
    },
    otp:{
        type:String,
        default:null
    },
    otpExpiry:{
        type:Date,
        default:null
    },
    isActive:{
        type:Boolean,
        default:true
    },
},
{timestamps:true}
);

userSchema.pre("save",async function (next) {
    if(!this.isModified("password")){
        return ;
    }
    this.password=await bcrypt.hash(this.password,10);
    
});


userSchema.methods.comparePassword=async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword,this.password);

    
};

module.exports=mongoose.model("User",userSchema);