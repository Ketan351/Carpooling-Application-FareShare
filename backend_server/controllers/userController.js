const User = require('../models/User');

// Sync or create user record from Firebase token data
exports.syncUser = async (req, res, next) => {
  try {
    const { uid, email, name, phone_number } = req.user;
    const [firstName, lastName] = (name || '').split(' ');
    const user = await User.findOneAndUpdate(
      { firebaseUID: uid },
      { email, firstName, lastName, phone: phone_number },
      { upsert: true, new: true }
    );
    res.json(user);
  } catch (err) { next(err); }
};
