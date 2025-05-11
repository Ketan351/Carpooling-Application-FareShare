// controllers/groupController.js
const Group = require('../models/Group');

exports.createGroup = async (req, res, next) => {
  try {
    const group = await Group.create(req.body);
    res.status(201).json(group);
  } catch (err) { next(err); }
};

exports.getGroups = async (req, res, next) => {
  try {
    const groups = await Group.find().populate('users');
    res.json(groups);
  } catch (err) { next(err); }
};