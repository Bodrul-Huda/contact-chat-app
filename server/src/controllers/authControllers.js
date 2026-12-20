import {User} from '../models/user.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import { v2 as cloudinary } from 'cloudinary'


export const signupController = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (
      typeof username !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (user) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username: username.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    await newUser.save();

    return res.status(201).json({
      success: true,
      message: 'User signed up successfully',
    });
  } catch (error) {
    console.error('Signup error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};



export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, config.jwtSecretKey, {
      expiresIn: '1d',
    });

    return res.status(200).json({
      success: true,
      message: 'User logged in successfully',
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};



export const getUserProfileController = async (req, res) => {
  try {
    const userId = req.body.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      user,
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateUserProfileController = async (req, res) => {
  try {
    const updates = {};
    if (typeof req.body.username === 'string') {
      const username = req.body.username.trim();
      if (!username) {
        return res.status(400).json({ success: false, message: 'Username is required' });
      }
      updates.username = username;
    }

    if (typeof req.body.profilePicture === 'string') {
      if (
        req.body.profilePicture.length > 1_400_000 ||
        (req.body.profilePicture && !req.body.profilePicture.startsWith('data:image/'))
      ) {
        return res.status(400).json({ success: false, message: 'Choose an image smaller than 1 MB' });
      }
      updates.profilePicture = req.body.profilePicture;
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({ success: false, message: 'No profile changes provided' });
    }

    const user = await User.findByIdAndUpdate(req.body.userId, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Unable to update profile' });
  }
};


export const getAllUsersController = async (req, res) => {
  try {
    const userId = req.body.userId;
    const users = await User.find( { _id: { $ne: userId } });
    return res.status(200).json({
      message: 'All users retrieved successfully',
      users,
    });
  } catch (error) {
    console.error('Get all users error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const uploadPictureController = async (req, res) => {
  try {
    const { userId, image } = req.body;

    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      return res.status(400).json({ success: false, message: 'Invalid image format' });
    }

    if (image.length > 1_400_000) {
      return res.status(400).json({ success: false, message: 'Choose an image smaller than 1 MB' });
    }

    const uploadedPicture = await cloudinary.uploader.upload(image, { folder: 'chat-app' });

    const user = await User.findByIdAndUpdate(
      userId,
      { profilePicture: uploadedPicture.secure_url },
      { new: true, runValidators: true },
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      user,
    });
  } catch (error) {
    console.error('Upload picture error:', error);
    return res.status(500).json({ success: false, message: 'Unable to upload profile picture' });
  }
};
