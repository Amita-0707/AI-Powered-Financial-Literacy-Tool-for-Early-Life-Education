const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');

const getUsers = async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
};

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await User.find({ role: 'student' })
      .sort({ points: -1 })
      .limit(10)
      .select('name points');
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserStats = async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  const quizAttempts = await QuizAttempt.find({ userId: req.params.id });

  if (user) {
    res.json({
      user,
      quizAttempts,
      totalQuizzes: quizAttempts.length,
      avgScore: quizAttempts.length > 0
        ? quizAttempts.reduce((acc, curr) => acc + curr.score, 0) / quizAttempts.length
        : 0
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user) {
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin user' });
    }
    await user.deleteOne();
    res.json({ message: 'User removed' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

const updateUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.role = req.body.role || user.role;
    user.points = req.body.points !== undefined ? req.body.points : user.points;

    const updatedUser = await user.save();
    res.json(updatedUser);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

module.exports = { getUsers, getLeaderboard, getUserStats, deleteUser, updateUser };
