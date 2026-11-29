import mongoose from "mongoose";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { createError } from "../error.js";
import jwt from "jsonwebtoken";
import {OAuth2Client} from "google-auth-library"

export const signup = async (req, res, next) => {
  try {

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(req.body.password, salt);
    const user = new User({ ...req.body, password: hash });
   
   
    await user.save()        
    .then(user => {
            res.json({
                id: user._id,
                name: user.name,
                email: user.email,
            });
        });
    res.status(200).send("User has been created!");
  } catch (err) {
    next(err);
  }
};

export const signupGoogle = async (req, res, next) => {
  try {

    const user = new User({...req.body, fromGoogle: true});
   
    await user.save()        
    .then(user => {
            res.json({
                id: user._id,
                name: user.name,
                email: user.email,
                fromGoogle: user.fromGoogle,
            });
        });
    res.status(200).send("User has been created!");
  } catch (err) {
    next(err);
  }
};

export const signin = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return next(createError(404, "User not found!"));

    const isCorrect = await bcrypt.compare(req.body.password, user.password);

    if (!isCorrect) return next(createError(400, "Wrong Credentials!"));

    const token = jwt.sign({ id: user._id }, "shhhh");
    const { password, ...others } = user._doc;

  res.cookie("access_token", token, {httpOnly: true}).status(200).json(others);

  } catch (err) {
    next(err);
  }
};

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

export const googleLogin = async (req, res, next) => {
  try {

    const {token} = req.body;
    const ticket = await client.verifyGoogleToken({

      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID 
    });
    const payload=ticket.getPayload();
    const {sub,email,name}= payload;

    let user = await User.findOne({email})
    if(!user){
      return res.status(400).json({
        message: "User not found",
        body: req.body.email
      })
    }
    const jwtToken= jwt.sign(user._id," shhhh")
    return res.status(200).json({
      message: "Google Route Working",
      body: [req.body,client]
    });
    } catch (err) {
    return
    next(err);
  }
}
;



     
    } catch (err) {
    return
    next(err);
  }
}
;

export const signout = (req, res) => {

    res.clearCookie("token");
    res.json({
        message: "User has signed out"
    });

}
