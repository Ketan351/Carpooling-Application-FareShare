const express = require('express');
const router = express.Router();
const auth = require('../middlewares/authMiddleware'); 
const Driver = require('../models/Driver');
const User = require('../models/User');
const dc = require('../controllers/driverController');

// Create a new driver entry
router.post('/', auth, async (req, res) => {
  const { licenseNo, carName, seats } = req.body;

  try {
    const user = await User.findOne({ firebaseUID: req.user?.uid });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const existing = await Driver.findOne({ userID: user._id });
    if (existing) return res.status(400).json({ message: 'Driver profile already exists' });

    // Create driver profile
    const newDriver = new Driver({
      userID: user._id,
      licenseNo,
      carName,
      seats,
    });
    await newDriver.save();

    user.licenseValidated = true;
    await user.save();

    res.status(201).json(newDriver);
  } catch (err) {
    console.error("Error creating driver:", err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/:driverID', auth, dc.getDriver);

module.exports = router;
