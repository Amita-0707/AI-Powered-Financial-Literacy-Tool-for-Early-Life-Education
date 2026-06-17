const express = require('express');
const router = express.Router();
const { getScenario, submitSimulation } = require('../controllers/simulationController');
const { protect } = require('../middleware/auth');

router.get('/scenario', protect, getScenario);
router.post('/submit', protect, submitSimulation);

module.exports = router;
