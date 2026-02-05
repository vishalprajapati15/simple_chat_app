import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import http from 'http';
import { connect_DB } from './lib/db.js';
import userRouter from './routes/userRoutes.js';
import messageRouter from './routes/messageRoutes.js';
import { Server } from 'socket.io';

// cretate express app using HTTP server 
const app = express();
const server = http.createServer(app); 

// Initialize socket.io server
export const io = new Server(server, { 
    cors: {origin:"*"}
});

//Store online users
export const userSocketMap = {};            //{userId : socketId}

//socket.io connection handler
io.on("connection", (socket)=>{
    const userId = socket.handshake.query.userId;
    console.log("User Connected : ", userId);
    if (userId) {
        userSocketMap[userId] = socket.id
    }
    //emmit online users to all connected clients.
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    io.on("disconnect", ()=>{
        console.log("User Disconnected", userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap))
    })
})

// Middleware setup
app.use(express.json({limit: '4mb'}));
app.use(cors());

// Route setup 
app.use("/api/status", (req, res)=> res.send("Server is Live."));
app.use("/api/auth", userRouter)
app.use("/api/messages", messageRouter)

// Connect to mongodb

await connect_DB();

const PORT = process.env.PORT || 5000;

server.listen(PORT, ()=> console.log("Server is running on PORT : ", PORT));

