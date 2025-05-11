// controllers/historyController.js
const RideHistory = require('../models/RideHistory');

exports.getHistory = async (req, res, next) => {
  try {
    const history = await RideHistory.find({ userID: req.user.uid }).populate('rideID');
    res.json(history);
  } catch (err) { next(err); }
};
