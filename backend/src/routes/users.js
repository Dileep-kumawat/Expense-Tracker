const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { userUpdateValidator, changePasswordValidator } = require('../middleware/validate');
const { getProfile, updateProfile, changePassword, deleteAccount } = require('../controllers/userController');

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', userUpdateValidator, updateProfile);
router.put('/change-password', changePasswordValidator, changePassword);
router.delete('/account', deleteAccount);

module.exports = router;
