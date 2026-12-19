import express from 'express';
import { signupController, loginController, getUserProfileController, updateUserProfileController, getAllUsersController, uploadPictureController } from '../controllers/authControllers.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const authRouter = express.Router();

authRouter.post('/signup', signupController);
authRouter.post('/login', loginController);
authRouter.get('/profile', authMiddleware, getUserProfileController);
authRouter.patch('/profile', authMiddleware, updateUserProfileController);
authRouter.get('/all-users', authMiddleware, getAllUsersController);
authRouter.post('/upload-picture', authMiddleware, uploadPictureController);


export default authRouter;