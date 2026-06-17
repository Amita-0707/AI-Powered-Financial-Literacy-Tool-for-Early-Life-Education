const QuizAttempt = require('../models/QuizAttempt');
const User = require('../models/User');

const submitQuiz = async (req, res) => {
  const { userId, topic, score, totalQuestions, answers } = req.body;

  const quizAttempt = new QuizAttempt({
    userId,
    topic,
    score,
    totalQuestions,
    answers
  });

  await quizAttempt.save();

  // Gamification logic
  const user = await User.findById(userId);
  if (user) {
    let pointsEarned = 0;
    const percentage = (score / totalQuestions) * 100;

    if (percentage >= 80) {
      pointsEarned += 50;
      if (!user.badges.includes('Quiz Master')) {
        user.badges.push('Quiz Master');
      }
    }

    user.points += pointsEarned;
    await user.save();

    res.status(201).json({ quizAttempt, pointsEarned, badges: user.badges });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

const getQuizHistory = async (req, res) => {
  const history = await QuizAttempt.find({ userId: req.params.userId }).sort('-attemptedAt');
  res.json(history);
};

module.exports = { submitQuiz, getQuizHistory };
