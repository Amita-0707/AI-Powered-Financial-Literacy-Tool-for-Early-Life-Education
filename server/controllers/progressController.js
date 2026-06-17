const Progress = require('../models/Progress');
const User = require('../models/User');
const Module = require('../models/Module');
const QuizAttempt = require('../models/QuizAttempt');

const completeModule = async (req, res) => {
  const { userId, moduleId } = req.body;

  const alreadyCompleted = await Progress.findOne({ userId, moduleId });
  if (alreadyCompleted) {
    return res.status(400).json({ message: 'Module already completed' });
  }

  const module = await Module.findById(moduleId);
  if (!module) {
    return res.status(404).json({ message: 'Module not found' });
  }

  const progress = new Progress({ userId, moduleId });
  await progress.save();

  // Gamification logic
  const user = await User.findById(userId);
  if (user) {
    const pointsEarned = module.points || 20;
    user.points += pointsEarned;

    // Check if all modules are completed
    const completedCount = await Progress.countDocuments({ userId });
    const totalModules = await Module.countDocuments();

    if (completedCount >= totalModules && !user.badges.includes('FinLit Champion')) {
      user.badges.push('FinLit Champion');
    }

    await user.save();
    res.status(201).json({ progress, pointsEarned, badges: user.badges });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

const getUserProgress = async (req, res) => {
  try {
    const completedModules = await Progress.find({ userId: req.params.userId }).populate('moduleId');
    const quizAttempts = await QuizAttempt.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    const user = await User.findById(req.params.userId).select('points badges');

    res.json({
      completedModules,
      quizAttempts,
      points: user?.points || 0,
      badges: user?.badges || []
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { completeModule, getUserProgress };
