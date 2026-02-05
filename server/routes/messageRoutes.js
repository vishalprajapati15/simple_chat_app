import express from 'express'
import { protectRoutes } from '../middleware/auth.js';
import { getMessages, getUsersForSidebar, markMessageSeen, sendMessage } from '../controllers/message.controllers.js';

const messageRouter = express.Router();

messageRouter.get("/users", protectRoutes, getUsersForSidebar);
messageRouter.get("/:id", protectRoutes, getMessages);
messageRouter.put("/mark/:id", protectRoutes, markMessageSeen);
messageRouter.post("/send/:id", protectRoutes, sendMessage);

export default messageRouter;