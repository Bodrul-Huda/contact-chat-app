import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
    select: false, // Exclude password from query results by default
    minlength: 8, // Minimum length for password
  },
  profilePicture: {
    type: String,
    default: '',    
    required: false,
},
},{timestamps: true});

export const User = mongoose.model('User', userSchema);