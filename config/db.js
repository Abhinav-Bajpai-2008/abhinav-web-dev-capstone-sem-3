const mongoose = require('mongoose');

/**
 * Connect to the MongoDB database configured by MONGO_URI.
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required to start the API');
  }
  return mongoose.connect(process.env.MONGO_URI);
}

module.exports = connectDB;
