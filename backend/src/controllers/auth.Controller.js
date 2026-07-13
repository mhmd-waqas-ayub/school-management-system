const generateToken=require("../utils/generateToken");
const User=require("../models/user.model");
const generateOTP=require("../utils/generateOTP");
const sendEmail=require("../services/email.service");


const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Validate required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Generate OTP
    const otp = generateOTP();

    // OTP expires in 10 minutes
    const otpExpiry = new Date(Date.now() + 3 * 60 * 1000);

    // Create user
    const user = await User.create({
      fullName,
      email,
      password,
      otp,
      otpExpiry,
    });

    // Send OTP email
    await sendEmail(
      email,
      "Email Verification OTP",
      `
      <h2>School Management System</h2>
      <p>Hello ${fullName},</p>

      <p>Your OTP for email verification is:</p>

      <h1>${otp}</h1>

      <p>This OTP is valid for 3 minutes.</p>

      <p>If you did not create this account, please ignore this email.</p>
      `
    );

    res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email using the OTP sent to your email address.",
      user:{
        id:user._id,
        email:user.email,
        password:user.password,
        role:user.role
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const verifyEmail=async (req,res)=>{
    try {
        const {email,otp}=req.body;
        if(!email || !otp){
            return res.status(400).json({
                success:false,
                message:"Both fields are required"
            });
        };

    const user=await User.findOne({email});
    if(!user){
        return res.status(400).json({
            success:false,
            message:"User not found"
        });
    };

    if(user.isEmailVerified){
        return res.status(400).json({
            success:false,
            message:"Email already verified"
        });
    };

    if(user.otp!=otp){
        return res.status(400).json({
            success:false,
            message:"Invalid OTP"
        });
    };

    if(user.otpExpiry<new Date()){
        return res.status(400).json({
            success:false,
            message:"OTP Expired"
        });
    };

    user.isEmailVerified=true;
    user.otp=null;
    user.otpExpiry=null;

    await user.save();

    res.status(200).json({
        success:true,
        message:"Email Verified Successfully"
    });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success:false,
            message:"Internal server error"
        });
    };
};


const loginUser=async (req,res)=>{
    try {
      
        const {email,password}=req.body;
       if(!email || !password){
        return res.status(400).json({
            success:false,
            message:"Both fields are required"
        });
       }
     
       const user=await User.findOne({email}).select("+password");
       if(!user){
                return res.status(400).json({
            success:false,
            message:"User not found"
        });
       }

       if(!user.isEmailVerified){
                return res.status(400).json({
            success:false,
            message:"First verified your email"
        });
       }
       const isMatch=await user.comparePassword(password);
       if(!isMatch){
                return res.status(400).json({
            success:false,
            message:"Password Incorrect"
        });
       }
       
       const otp=generateOTP();
       user.otp=otp;
       user.otpExpiry=new Date(Date.now()+3*60*1000);
       await user.save();


       await sendEmail(
        email,
        "Login OTP",
        `
        <h2>School Management System </h2>
        <p>Your Login OTP is:</p>

            <h1>${otp}</h1>

            <p>OTP expires in 3 minutes.</p
        `
       );

        res.status(200).json({

            success: true,
            message: "Login OTP sent successfully",
            otp,

        });


    } catch (error) {
        console.log(error);

        res.status(500).json({
            success:false,
            message:"Internal server error"
        });
    };
}

const verifyLoginOTP = async (req, res) => {

    try {

        const { email, otp } = req.body;

        if (!email || !otp) {

            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });

        }

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found"
            });

        }

        if (user.otp !== otp) {

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });

        }

        if (user.otpExpiry < new Date()) {

            return res.status(400).json({
                success: false,
                message: "OTP Expired"
            });

        }

        user.otp = null;
        user.otpExpiry = null;

        await user.save();

        const token = generateToken(user._id);

        res.status(200).json({

            success: true,

            message: "Login Successful",

            token,
            

            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

module.exports={registerUser,verifyEmail,loginUser,verifyLoginOTP};