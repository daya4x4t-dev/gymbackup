const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/profile', userController.getProfile);
router.put('/profile', userController.upsertProfile);
router.get('/dashboard', userController.getDashboard);

module.exports = router;
