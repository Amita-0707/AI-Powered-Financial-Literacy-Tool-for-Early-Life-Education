const express = require('express');
const router = express.Router();
const { submitQuiz, getQuizHistory } = require('../controllers/quizController');
const { protect } = require('../middleware/auth');

router.post('/submit', protect, submitQuiz);
router.get('/history/:userId', protect, getQuizHistory);

module.exports = router;
