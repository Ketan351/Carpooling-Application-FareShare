const router = require('express').Router();
const auth = require('../middlewares/authMiddleware');
const gc = require('../controllers/groupController');

router.post('/', auth, gc.createGroup);
router.get('/', auth, gc.getGroups);

module.exports = router;