import dotenv from 'dotenv';

dotenv.config();

const config = {
  port: process.env.PORT || 3000,
    mongodbUri: process.env.MONGODB_URI,
    jwtSecretKey: process.env.JWT_SECRET_KEY,
    CLOUDINARY_URL: process.env.CLOUDINARY_URL
};



export default config;