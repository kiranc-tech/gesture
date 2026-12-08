const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing. Add your MongoDB connection string to Backend/.env.');
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB is Connected Succesfully');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
