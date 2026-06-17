const mongoose = require('mongoose');

const choiceSchema = new mongoose.Schema({
  text: { type: String, required: true },
  impact: { type: Number, required: true },
  balanceImpact: { type: Number, default: 0 },
  consequence: { type: String, required: true }
});

const stepSchema = new mongoose.Schema({
  step: { type: Number, required: true },
  situation: { type: String, required: true },
  choices: [choiceSchema]
});

const scenarioSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  income: { type: Number, required: true },
  steps: [stepSchema]
}, { timestamps: true });

module.exports = mongoose.model('Scenario', scenarioSchema);
