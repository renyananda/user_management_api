import express from 'express';
import {
  getUsers,
  getUser,
  editUser,
  removeUser,
  updateAvatar,
} from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', verifyToken, getUsers);
router.get('/:id', verifyToken, getUser);
router.put('/:id', verifyToken, editUser);
router.delete('/:id', verifyToken, removeUser);
router.post('/avatar', verifyToken, upload.single('avatar_url'), updateAvatar);

export default router;