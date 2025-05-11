// controllers/rideController.js
const Ride = require('../models/Ride');
const RideHistory = require('../models/RideHistory');
const Driver = require('../models/Driver');
const User = require('../models/User');




// Create a new ride (driver only)
exports.createRide = async (req, res, next) => {
  try {

    req.user = {"uid" : "682002d78f30b5d62211e237"}; // DONT ADD IN PROD - JUST FOR TESTING

    const driver = await Driver.findOne({ userID: req.user.uid });
    if (!driver) return res.status(403).json({ message: 'Not a driver' });
   
    const user = await User.findById(driver.userID);
    if (!user || user.licenseValidated == false || !driver.licenseNo || !driver.carName) {
      return res.status(403).json({message: 'Cannot create the ride as missing license validation or car details'});
    }

    const ride = await Ride.create({ ...req.body, seats: Number(driver.seats), driverID: driver._id });
    
    const driverUser = await User.findById(driver.userID);
    const existingHistory = await RideHistory.findOne({ rideID: ride._id, userID: driver.userID });
    if (!existingHistory) {await RideHistory.create({ userID: driver.userID, rideID: ride._id, driverName: `${driverUser.firstName} ${driverUser.lastName}`, message: 'Ride created by driver' });
    }

    res.status(201).json(ride);
  } catch (err) { next(err); }
};

// Search available rides
/*
exports.searchRides = async (req, res, next) => {
  try {
    const rides = await Ride.find({}).populate('driverID', 'carName', );
    res.json(rides);
  } catch (err) {
    next(err);
  }
};
*/

exports.searchRides = async (req, res, next) => {
  try {
   // Query to search rides and populate driver details and other related data
    const rides = await Ride.find({})
    .populate({
      path: 'driverID', 
      select: 'carName userID', 
      populate: {
        path: 'userID',
        select: 'firstName lastName '
      }
    })
    .populate('passengers.userID', 'firstName lastName email') // Populating the passengers' user details
    ;
    res.json(rides);
  } catch (err) {
    next(err);
  }
};


/*exports.searchRides = async (req, res, next) => {
  try {
    const { from, to, date } = req.query;
    const dt = new Date(date);
    const rides = await Ride.find({
      from, to,
      dateTime: { $gte: dt, $lt: new Date(dt.getTime()+86400000) },
      status: 'pending'
    }).populate('driverID');
    res.json(rides);
  } catch (err) { next(err); }
}; */

// Book a ride
exports.bookRide = async (req, res, next) => {
  try {

    req.user = {"uid" : "682002d78f30b5d62211e238"}; // DONT ADD IN PROD - JUST FOR TESTING

    const ride = await Ride.findById(req.params.rideId);
    if (!ride || ride.status !== 'pending') return res.status(400).json({ message: 'Ride not available' });

    if (ride.seats <= 0) {return res.status(400).json({ message: 'No seats available for this ride' });}

    const driver = await Driver.findById(ride.driverID);
    if (driver && driver.userID.toString() === req.user.uid) {
      return res.status(400).json({ message: 'Driver cannot book their own ride' });
    }

    const alreadyBooked = ride.passengers.find(p => p.userID.toString() === req.user.uid);
    if (alreadyBooked) {
      return res.status(400).json({ message: 'User has already booked this ride' });
    }

    const otp = Math.floor(100000 + Math.random()*900000).toString(); 

    const driverUser = await User.findById(driver.userID);
    await RideHistory.create({
      userID: req.user.uid,
      rideID: ride._id,
      driverName: `${driverUser.firstName} ${driverUser.lastName}`,
      message: 'Ride booked'
    });
    
    ride.passengers.push({ userID: req.user.uid, otp });
    ride.driverValidationOTPs.push({ userID: req.user.uid, otp }); 
    ride.seats -= 1;

    await ride.save();

    res.json({ message: 'Ride booked, OTP generated' });
  } catch (err) { next(err); }
};

// Validate boarding
exports.validateBoarding = async (req, res, next) => {

  req.user = {"uid" : "682002d78f30b5d62211e237"}; // DONT ADD IN PROD - JUST FOR TESTING

  try {
    const ride = await Ride.findById(req.params.rideId).select('+driverValidationOTPs.otp +passengers.otp');
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    const { otp } = req.body;

    const match = ride.driverValidationOTPs.find(entry => entry.otp === otp);
    if (!match) return res.status(400).json({ message: 'Invalid OTP' });

    const userId = match.userID.toString();

    ride.driverValidationOTPs = ride.driverValidationOTPs.map(entry => {
      if (entry.userID.toString() === userId) return { userID: entry.userID };
      return entry;
    });

    ride.passengers = ride.passengers.map(p => {
      if (p.userID.toString() === userId) return { userID: p.userID };
      return p;
    });

    const pendingOTPs = ride.driverValidationOTPs.filter(entry => entry.otp);
    if (pendingOTPs.length === 0) {
      ride.status = 'ongoing';
    }

    await ride.save();

    res.json({ message: 'Boarding validated' });
  } catch (err) {
    next(err);
  }
};



// Complete ride
exports.completeRide = async (req, res, next) => {
  try {

    req.user = {"uid" : "682002d78f30b5d62211e236"}; // DONT ADD IN PROD - JUST FOR TESTING

    const ride = await Ride.findById(req.params.rideId).populate('driverID');
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.driverID.userID.toString() !== req.user.uid) {
      return res.status(403).json({ message: 'Only the driver can complete the ride' });
    }

    const driverUser = await User.findById(ride.driverID.userID);
    const driverName = `${driverUser.firstName} ${driverUser.lastName}`;

    ride.status = 'completed';
    await ride.save();

    for (const p of ride.passengers) {
      await RideHistory.create({ userID: p.userID, rideID: ride._id, driverName, message: "Ride completed"});
    }

    res.json({ message: 'Ride completed' });
  } catch (err) {
    next(err);
  }
};


// Cancel ride
exports.cancelRide = async (req, res, next) => {
  try {

    req.user = {"uid" : "682002d78f30b5d62211e237"}; // DONT ADD IN PROD - JUST FOR TESTING

    const ride = await Ride.findById(req.params.rideId).populate('driverID');
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.driverID.userID.toString() !== req.user.uid) {
      return res.status(403).json({ message: 'Only the driver can cancel the ride' });
    }


    ride.status = 'cancelled';
    await ride.save();

    await RideHistory.updateMany(
      { rideID: ride._id },
      { $set: { message: 'Ride cancelled by driver' } }
    );

    res.json({ message: 'Ride cancelled' });
  } catch (err) { next(err); }
};


// Unbook ride
exports.unbookRide = async (req, res, next) => {
  try {

    req.user = {"uid" : "682002d78f30b5d62211e238"}; // DONT ADD IN PROD - JUST FOR TESTING

    const ride = await Ride.findById(req.params.rideId);
    if (!ride || ride.status !== 'pending') return res.status(400).json({ message: 'Ride not available' });

    const passengerIndex = ride.passengers.findIndex(p => p.userID.toString() === req.user.uid);
    if (passengerIndex === -1) {
      return res.status(403).json({ message: 'User is not a passenger in this ride' });
    }
    ride.passengers.splice(passengerIndex, 1);
    ride.driverValidationOTPs = ride.driverValidationOTPs.filter(otp => otp.userID.toString() !== req.user.uid);

    ride.seats += 1;

    await ride.save();
    res.json({ message: 'Ride unbooked successfully' });

    await RideHistory.updateOne(
      { rideID: ride._id, userID: req.user.uid },
      { $set: { message: 'Ride cancelled by user' } }
    );

  } catch (err) {
    next(err);
  }
};
