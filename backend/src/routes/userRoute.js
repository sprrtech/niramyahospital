// routes/userRoutes.js
import express from 'express';
import { getUsers, createUser, authenticateUser, getPassword } from '../controllers/userController.js';
import { authenticateJWT } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/users', getUsers);

router.post('/users', createUser);

router.get('/users/getPassword/:username', getPassword);

router.post('/Auth/Authenticate', authenticateUser);
router.get('/profile', authenticateJWT, (req, res) => {
    // Access user info from req.user (set by authenticateJWT middleware)
    res.status(200).json({ message: 'Profile data', user: req.user });
});

export default router;
