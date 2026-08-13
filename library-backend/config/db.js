
// This file's only job: connect to MongoDB once when the server starts.
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      // Without these, if the connection drops (common with MongoDB Atlas
      // free tier after idle periods), pending queries hang FOREVER instead
      // of failing - which is what causes the frontend to get stuck on
      // "Loading..." with no error anywhere.
      serverSelectionTimeoutMS: 8000, // give up trying to find a server after 8s
      socketTimeoutMS: 20000,          // give up on a stalled query after 20s
    });
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1); // stop the whole app if DB is not available
  }
};

// Log connection issues as they happen, so they show up in the backend
// terminal instead of failing silently.
mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected - attempting to reconnect...');
});
mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err.message);
});

module.exports = connectDB;


