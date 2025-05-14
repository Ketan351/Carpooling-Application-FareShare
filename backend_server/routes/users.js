const router = require('express').Router();
const auth = require('../middlewares/authMiddleware');
const { syncUser, isDriver } = require('../controllers/userController');
const User = require('../models/User');

router.post('/', auth, syncUser);

router.get('/isdriver', auth, isDriver);
router.get('/me', auth, async (req, res) => {
  try {
    console.log("Decoded Firebase UID:", req.user?.uid);
    const user = await User.findOne({ firebaseUID: req.user?.uid });

    if (!user) {
      console.warn("No user found for UID:", req.user?.uid);
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error("Error in /me route:", err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});



module.exports = router;