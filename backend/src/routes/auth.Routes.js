const express=require("express");

const router=express.Router();

const {registerUser,verifyEmail,loginUser,verifyLoginOTP}=require("../controllers/auth.Controller");

router.post("/register",registerUser);
router.post("/verify-email",verifyEmail);
router.post("/login",loginUser);
router.post("/verify-login-otp",verifyLoginOTP);


module.exports=router;