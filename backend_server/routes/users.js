const router = require('express').Router();
const auth = require('../middlewares/authMiddleware');
const { syncUser } = require('../controllers/userController');

router.post('/', auth, syncUser);

module.exports = router;