import express from "express";
import { googleAuth, signin, signup, signout, signupGoogle } from "../controllers/auth.js";

const router = express.Router();


//CREATE A USER
router.post("/signup", signup)

//SIGN IN
router.post("/signin", signin)

//GOOGLE AUTH
router.post("/google", signupGoogle)

//SIGN OUT
router.post("/signout", signout)

//GOOGLE-SIGNIN
router.post("/gsign", googleAuth)

export default router;
