const express = require('express');
const router = express.Router();
const { completeModule, getUserProgress } = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

router.post('/complete', protect, completeModule);
router.get('/:userId', protect, getUserProgress);

module.exports = router;
