const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const simulationController = require('../controllers/simulationController');
const questionController = require('../controllers/questionController');
const { protect, admin } = require('../middleware/auth');

router.use(protect);
router.use(admin);

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Scenario management
router.get('/scenarios', simulationController.getAllScenarios);
router.post('/scenarios', simulationController.createScenario);
router.put('/scenarios/:id', simulationController.updateScenario);
router.delete('/scenarios/:id', simulationController.deleteScenario);

// Question management
router.get('/questions', questionController.getAllQuestions);
router.post('/questions', questionController.createQuestion);
router.put('/questions/:id', questionController.updateQuestion);
router.delete('/questions/:id', questionController.deleteQuestion);

module.exports = router;
