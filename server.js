const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const routeRides = require("./routes/rides");

dotenv.config();

require("./models/User");
require("./models/Driver");
require("./models/Ride");
require("./models/RideHistory");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/rides", routeRides);


mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected");
  })
  .catch((er) => {
    console.error("Not connected", er);
  });


const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log("Server running");
});


