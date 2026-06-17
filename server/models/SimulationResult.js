const mongoose = require('mongoose');

const simulationResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scenarioId: { type: String, required: true },
  finalScore: { type: Number, required: true },
  decisions: [{
    step: { type: Number },
    choice: { type: String },
    impact: { type: Number }
  }],
  completedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SimulationResult', simulationResultSchema);
