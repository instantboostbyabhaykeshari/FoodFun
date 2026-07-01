const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const mongoOptions = {
  serverSelectionTimeoutMS: 15000,
  socketTimeoutMS: 45000,
  tls: true,
  retryWrites: true,
  w: "majority",
};

exports.connect = async () => {
  if (!process.env.MONGO_URL) {
    console.log("Database connection failed: MONGO_URL is missing.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGO_URL, mongoOptions);
    console.log("Database connected successfully.");
    return true;
  } catch (err) {
    console.log("Database connection failed.");
    console.log(err.message || err);
    return false;
  }
};

