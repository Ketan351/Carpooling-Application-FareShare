const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rideID: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true },
  driverName: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('RideHistory', historySchema);