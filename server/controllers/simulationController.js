const SimulationResult = require('../models/SimulationResult');
const Scenario = require('../models/Scenario');
const User = require('../models/User');

const getScenario = async (req, res) => {
  try {
    const scenarios = await Scenario.find();
    if (scenarios.length === 0) {
      return res.status(404).json({ message: 'No scenarios found' });
    }
    // Return all scenarios or pick one randomly/sequentially
    res.json(scenarios);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const submitSimulation = async (req, res) => {
  try {
    const { userId, scenarioId, finalScore, decisions } = req.body;

    const result = new SimulationResult({
      userId,
      scenarioId,
      finalScore,
      decisions
    });

    await result.save();
    
    // Award points for completing simulation
    const user = await User.findById(userId);
    if (user) {
      user.points += 50; // Flat points for simulation
      await user.save();
    }

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin CRUD for Scenarios
const getAllScenarios = async (req, res) => {
  try {
    const scenarios = await Scenario.find();
    res.json(scenarios);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createScenario = async (req, res) => {
  try {
    const scenario = new Scenario(req.body);
    await scenario.save();
    res.status(201).json(scenario);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateScenario = async (req, res) => {
  try {
    const scenario = await Scenario.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(scenario);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteScenario = async (req, res) => {
  try {
    await Scenario.findByIdAndDelete(req.params.id);
    res.json({ message: 'Scenario deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  getScenario, 
  submitSimulation,
  getAllScenarios,
  createScenario,
  updateScenario,
  deleteScenario
};
