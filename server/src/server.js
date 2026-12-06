import app from './app.js';
import config from './config/config.js';
import connectDB from './config/db.config.js';

// Connect to MongoDB
connectDB();



const PORT = config.port;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});