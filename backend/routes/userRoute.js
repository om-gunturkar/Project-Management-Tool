import express from 'express';
import { loginUser, registerUser, updatePassword, updateProfile, getCurrentUser, updateAvatar, updatePreferences, logoutAll, deleteAccount } from '../controller/userController.js';
import authMiddleware from '../middleware/auth.js'

const userRouter = express.Router();

//Public Routes

userRouter.post('/register',registerUser);
userRouter.post('/login',loginUser);

//Private Routes protect also

userRouter.get('/me', authMiddleware, getCurrentUser);
userRouter.put('/profile', authMiddleware, updateProfile);
userRouter.put('/password', authMiddleware, updatePassword);
userRouter.put('/avatar', authMiddleware, updateAvatar);
userRouter.put('/preferences', authMiddleware, updatePreferences);
userRouter.post('/logout-all', authMiddleware, logoutAll);
userRouter.delete('/', authMiddleware, deleteAccount);

export default userRouter;