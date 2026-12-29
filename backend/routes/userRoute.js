import express from 'express';
import { loginUser, registerUser, updatePassword, updateProfile, getCurrentUser, updateAvatar, updatePreferences, logoutAll, deleteAccount, startDemo } from '../controller/userController.js';
import authMiddleware from '../middleware/auth.js'
import { demoLimit, loginLimit, passwordLimit, registerLimit } from '../middleware/limits.js'

const userRouter = express.Router();

//Public Routes

userRouter.post('/register', registerLimit, registerUser);
userRouter.post('/login', loginLimit, loginUser);
userRouter.post('/demo', demoLimit, startDemo);

//Private Routes protect also

userRouter.get('/me', authMiddleware, getCurrentUser);
userRouter.put('/profile', authMiddleware, updateProfile);
userRouter.put('/password', passwordLimit, authMiddleware, updatePassword);
userRouter.put('/avatar', authMiddleware, updateAvatar);
userRouter.put('/preferences', authMiddleware, updatePreferences);
userRouter.post('/logout-all', authMiddleware, logoutAll);
userRouter.delete('/', passwordLimit, authMiddleware, deleteAccount);

export default userRouter;