const User = require('../models/User');

exports.syncUser = async (req, res, next) => {
  try {
    const {
      firebaseUID,
      email,
      firstName,
      lastName,
      phone,
      profilePhoto,
      reviewScoreUser,
      totalReviews,
      wallet,
      licenseValidated
    } = req.body;

    const user = await User.findOneAndUpdate(
      { firebaseUID },
      {
        email,
        firstName,
        lastName,
        phone,
        profilePhoto,
        reviewScoreUser,
        totalReviews,
        wallet,
        licenseValidated
      },
      { upsert: true, new: true }
    );

    res.json(user);
  } catch (err) {
    next(err);
  }
};
