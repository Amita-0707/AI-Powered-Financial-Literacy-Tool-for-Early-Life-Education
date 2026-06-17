const express = require('express');
const router = express.Router();
const { getQuestionsByTopic, getTopics, createQuestion, updateQuestion, deleteQuestion } = require('../controllers/questionController');
const { protect, admin } = require('../middleware/auth');

router.get('/topics', getTopics);
router.get('/:topic', getQuestionsByTopic);
router.post('/', protect, admin, createQuestion);
router.put('/:id', protect, admin, updateQuestion);
router.delete('/:id', protect, admin, deleteQuestion);

module.exports = router;
