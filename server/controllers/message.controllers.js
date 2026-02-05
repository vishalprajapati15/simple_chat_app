import Messgae from "../models/message.models.js";
import User from "../models/user.models.js";
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";

// get all users except logged in user 
export const getUsersForSidebar = async (req, res)=>{
    try {
        const userId = req.user._id;
        const filteredUsers = await User.find({_id: {$ne: userId}}).select("-password");

        // count no of unseen messages
        const unseenMessages = {};

        const promises = filteredUsers.map(async (user)=>{
            const message = await Messgae.find({senderId: user._id, receiverId: userId, seen: false});
            
            if (message.length > 0) {
                unseenMessages[user._id] = message.length;
            }
        });

        await Promise.all(promises)         //execute all promises
        res.json({success: true, users: filteredUsers, unseenMessages})
    } catch (error) {
        console.log("Get Users For Sidebar Error : ", error);
        res.json({success: false, message: "Get Users For Sidebar Error"})
    }
}

// get all message for selected users 

export const getMessages = async (req, res)=>{
    try {
        const { id: selectedUserId } = req.params;
        const myId = req.user._id;
        const message = await Messgae.find({
            $or:[
                {senderId: myId, receiverId: selectedUserId},
                {senderId: selectedUserId, receiverId: myId}
            ]
        });

        await Messgae.updateMany({senderId: selectedUserId, receiverId: myId}, {seen: true});

        res.json({success: true, message});

    } catch (error) {
        console.log("User message fetch Error : ", error);
        res.json({success: false, message: "User message fetch Error"})
    }
}

// function to mark message as seen 
export const markMessageSeen = async (req, res)=>{
    try {
        const { id } = req.params;
        await Messgae.findByIdAndUpdate(id, {seen: true});
        res.json({success: true  })
    } catch (error) {
        console.log("Mark message seen Error : ", error);
        res.json({success: false, message: "Mark message seen Error"})
    }
}

// send message to selected user
export const sendMessage = async (req, res)=>{
    try {
        const {text, image} = req.body;
        const receiverId = req.params.id;
        const senderId = req.user._id;

        let imageUrl;
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }

        const newMessage = await Messgae.create({
            senderId,
            receiverId,
            text,
            image: imageUrl,
        });

        // Emmit the new message to the receiver's socket
        const receiverSocketId = userSocketMap[receiverId];

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }
        res.json({success: true, newMessage});
    } catch (error) {
        console.log("Send Message Error : ", error);
        res.json({success: false, message: "Send Message Error"})
    }
}