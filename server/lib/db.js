import mongoose from "mongoose";
// Function to connect to the mongoose database
export const connect_DB = async ()=>{
    try {
        //event listner
        mongoose.connection.on('connected', ()=> console.log("Database Connected !!"))
        mongoose.connection.on('disconnected', ()=> console.log("Database Disconnected !!"));
        // database connection
        await mongoose.connect(`${process.env.MONGODB_URI}/ChatApp`);
    } catch (error) {
        console.log("Database Connection error ", error);
    }
}