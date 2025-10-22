import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  uploadAvatar,
} from '../models/userModel.js';
import pool from '../config/db.js';
import streamifier from 'streamifier';
import cloudinary from '../config/cloudinary.js';

export const getUsers = async (req, res) => {
  try {
    const users = await getAllUsers(); 
    res.json(users);
  } catch (err) {
    console.error('getUsers error:', err);
    res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
};

export const getUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await getUserById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('getUser error:', err);
    res.status(500).json({ message: 'Failed to fetch user', error: err.message });
  }
};

export const editUser = async (req, res) => {
  try {
    const tokenUserId = req.user?.id; 
    const paramId = parseInt(req.params.id);

    // Hanya bisa ubah profil sendiri
    if (tokenUserId !== paramId) {
      return res.status(403).json({ message: 'You can only edit your own profile' });
    }

    const { username, email, password } = req.body;

    // Validasi sederhana
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    if (password && password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const updatedUser = await updateUser(tokenUserId, { username, email, password });
    res.json({ message: 'Profile updated', user: updatedUser });
  } catch (err) {
    console.error('editUser error:', err);
    res.status(500).json({ message: 'Error updating profile', error: err.message });
  }
};

export const removeUser = async (req, res) => {
  try {
    const tokenUserId = req.user?.id;
    const paramId = parseInt(req.params.id);

    if (tokenUserId !== paramId) {
      return res.status(403).json({ message: 'You can only delete your own account' });
    }

    await deleteUser(tokenUserId);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('removeUser error:', err);
    res.status(500).json({ message: 'Error deleting user', error: err.message });
  }
};

export const updateAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const uploadStream = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'avatars' },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

    const result = await uploadStream();
    const { id } = req.user;

    await pool.query('UPDATE users SET avatar_url = $1 WHERE id = $2', [result.secure_url, id]);

    res.json({ message: 'Avatar uploaded', url: result.secure_url });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
};
