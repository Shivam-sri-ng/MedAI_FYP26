const mongoose = require('mongoose');

let mongoConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_disease_prediction',
      {
        serverSelectionTimeoutMS: 2000,
        connectTimeoutMS: 2000
      }
    );
    mongoConnected = true;
    console.log(`[Database] MongoDB Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    mongoConnected = false;
    console.warn(`[Database Warning] Local MongoDB port 27017 offline: ${error.message}`);
    console.log(`[Database Mode] Activating Embedded Persistence Engine (data/db.json). Zero configuration required; demo accounts loaded!`);
  }
};

const isMongoActive = () => {
  return mongoConnected && mongoose.connection.readyState === 1;
};

module.exports = { connectDB, isMongoActive };
