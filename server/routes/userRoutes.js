import express from 'express';
import { checkAuth, login, signup, updateUserProfile } from '../controllers/user.controllers.js';
import { protectRoutes } from '../middleware/auth.js'

const userRouter = express.Router();

userRouter.post("/signup", signup);
userRouter.post("/login", login);
userRouter.put("/update-profile", protectRoutes ,updateUserProfile);
userRouter.get("/check", protectRoutes, checkAuth);

export default userRouter;
