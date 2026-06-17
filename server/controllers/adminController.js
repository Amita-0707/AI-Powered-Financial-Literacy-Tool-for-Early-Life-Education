const User = require('../models/User');
const Module = require('../models/Module');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const Scenario = require('../models/Scenario');
const Progress = require('../models/Progress');

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalModules = await Module.countDocuments();
    const totalQuestions = await Question.countDocuments();
    const totalQuizAttempts = await QuizAttempt.countDocuments();
    const totalScenarios = await Scenario.countDocuments();

    const recentUsers = await User.find({ role: 'student' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email createdAt');

    // Aggregate recent activity (quizzes and module completions)
    const [recentQuizAttempts, recentCompletions] = await Promise.all([
      QuizAttempt.find()
        .populate('userId', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      Progress.find()
        .populate('userId', 'name')
        .populate('moduleId', 'title')
        .sort({ completedAt: -1 })
        .limit(5)
    ]);

    const activityFromQuizzes = recentQuizAttempts.map(attempt => ({
      userName: attempt.userId?.name || 'Unknown User',
      action: 'completed a quiz',
      details: `Scored ${attempt.score}/${attempt.totalQuestions} in ${attempt.topic}`,
      timestamp: attempt.createdAt
    }));

    const activityFromCompletions = recentCompletions.map(progress => ({
      userName: progress.userId?.name || 'Unknown User',
      action: 'completed a module',
      details: `Finished ${progress.moduleId?.title || 'a module'}`,
      timestamp: progress.completedAt
    }));

    const recentActivity = [...activityFromQuizzes, ...activityFromCompletions]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10);

    res.json({
      totalUsers,
      totalModules,
      totalQuestions,
      totalQuizAttempts,
      totalScenarios,
      recentUsers,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'student' }).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { name, email, points, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, points, role },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
