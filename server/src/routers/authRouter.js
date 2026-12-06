import express from 'express';
import { signupController, loginController, getUserProfileController, getAllUsersController } from '../controllers/authControllers.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const authRouter = express.Router();

authRouter.post('/signup', signupController);
authRouter.post('/login', loginController);
authRouter.get('/profile', authMiddleware, getUserProfileController);
authRouter.get('/all-users', authMiddleware, getAllUsersController);


export default authRouter;