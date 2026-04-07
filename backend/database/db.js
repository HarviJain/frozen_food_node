// // ============================================================
// //  database/db.js
// //  MongoDB connection using Mongoose (unstructured / flexible)
// //  Images stored as Base64 Binary (Buffer) inside MongoDB
// //  No external file storage needed — everything in DB
// // ============================================================

// const mongoose = require('mongoose');

// const connectDB = async () => {
//   try {
//     const conn = await mongoose.connect(process.env.MONGODB_URI, {
//       // Mongoose 7+ no longer needs these options but kept for clarity
//     });

//     console.log(`✅  MongoDB connected: ${conn.connection.host}`);

//     // Listen for connection events
//     mongoose.connection.on('error', (err) => {
//       console.error('❌  MongoDB error:', err.message);
//     });

//     mongoose.connection.on('disconnected', () => {
//       console.warn('⚠️   MongoDB disconnected — retrying...');
//     });

//   } catch (err) {
//     console.error('❌  MongoDB connection failed:', err.message);
//     console.error('    Make sure MongoDB is running: mongod --dbpath /data/db');
//     process.exit(1);
//   }
// };

// module.exports = connectDB;




// ============================================================
//  database/db.js
//  MongoDB connection using Mongoose
// ============================================================

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // 🔹 Check if ENV variable exists
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI not found in .env file");
    }

    // 🔹 Connect to MongoDB
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // 🔹 Connection Events (Helpful for debugging)
    mongoose.connection.on('connected', () => {
      console.log('📡 MongoDB connection established');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);

    console.log('\n💡 Fix Tips:');
    console.log('1. Make sure MongoDB is running');
    console.log('2. Check your .env file');
    console.log('3. Example: MONGODB_URI=mongodb://127.0.0.1:27017/food_db\n');

    process.exit(1); // stop server if DB fails
  }
};

module.exports = connectDB;