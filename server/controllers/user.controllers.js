import User from "../models/user.models.js";
import bcrypt from 'bcryptjs';
import { generateToken } from "../lib/utils.js";
import cloudinary from "../lib/cloudinary.js";

export const signup = async (req, res)=>{

    const {fullName, email, password, bio} = req.body;

    try {
        if (!fullName || !email || !password || !bio) {
            return res.json({success: false, message: "Missing user Details !!"});
        }
        const user = await User.findOne({email});

        if (user) {
            return res.json({success:false, message: "User already existed!!"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({
            fullName,
            email,
            password: hashedPassword,
            bio
        });

        const token = generateToken(newUser._id);
        res.json({success: true, userData: newUser, token, message: "Account created successfully!!"});

    } catch (error) {
        console.log("Sign Up Error : ", error.message);
        res.json({success: false, message: "Sign Up Error"});
    }
}

// controller to user login 

export const login = async(req, res)=>{
    try {
        const {email, password} = req.body;
        const userData = await User.findOne({email});

        const isPasswordCorrect = await bcrypt.compare(password, userData.password);

        if (!isPasswordCorrect) {
            return res.json({success:false, message: "Invalid Password !!"});
        }

        const token = generateToken(userData._id);

        res.json({success: true, userData, token, message: "Login successfully!!"});

    } catch (error) {
        console.log("Login Error : ", error.message);
        res.json({success: false, message: "Login Error"});
    }
}

//controller to check if user is authenticated

export const checkAuth = (req, res)=>{
    res.json({success: true, user: req.user})
}

//Update user-profile details
export const updateUserProfile = async (req, res)=>{
    try {
        const {profilePic, bio, fullName} = req.body;

        const userId = req.user._id;

        let updateUser ;

        if(!profilePic) {
            updateUser = await User.findByIdAndUpdate(userId, {bio, fullName}, {new: true});
        }

        const uploadImage = await cloudinary.uploader.upload(profilePic);
        updateUser = await User.findByIdAndUpdate(userId, {profilePic: uploadImage.secure_url, bio, fullName}, {new: true});

        res.json({success: true, user: updateUser, message: "User data updated succesfully!!"});
        
    } catch (error) {
        console.log("Updation Error : ", error);
        res.json({success: false, message: "User data not updated succesfully!!"});
    }
}