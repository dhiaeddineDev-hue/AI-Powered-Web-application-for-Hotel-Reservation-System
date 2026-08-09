const mongoose = require("mongoose");
const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Database Connection was Sucessfully");
  } catch (error) {
    console.log(`Database Connection Error =>${error}`);
  }
};
module.exports = connectToDB;
