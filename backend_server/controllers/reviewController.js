const Driver = require('../models/Driver');

exports.submitReview = async (req, res, next) => {
  try {
    const { driverId, stars } = req.body;

    if (!driverId || typeof stars !== 'number' || stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    const driver = await Driver.findById(driverId);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });

    // Calculate new average score
    const newTotalReviews = driver.totalReviews + 1;
    const newAverage =
      ((driver.reviewScoreDriver * driver.totalReviews) + stars) / newTotalReviews;

    driver.reviewScoreDriver = newAverage;
    driver.totalReviews = newTotalReviews;

    await driver.save();

    res.json({
      message: 'Review submitted successfully',
      reviewScoreDriver: driver.reviewScoreDriver.toFixed(2),
      totalReviews: driver.totalReviews
    });
  } catch (err) {
    next(err);
  }
};