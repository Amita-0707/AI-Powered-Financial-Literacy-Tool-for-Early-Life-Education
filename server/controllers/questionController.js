const Question = require('../models/Question');

const getQuestionsByTopic = async (req, res) => {
  const questions = await Question.find({ topic: req.params.topic });
  res.json(questions);
};

const getAllQuestions = async (req, res) => {
  const questions = await Question.find({});
  res.json(questions);
};

const getTopics = async (req, res) => {
  try {
    const topics = await Question.distinct('topic');
    // For each topic, get the count of questions
    const topicStats = await Promise.all(topics.map(async (topic) => {
      const count = await Question.countDocuments({ topic });
      return { name: topic, questionCount: count };
    }));
    res.json(topicStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createQuestion = async (req, res) => {
  const { topic, difficulty, questionText, options, correctIndex, explanation } = req.body;
  const question = new Question({ topic, difficulty, questionText, options, correctIndex, explanation });
  const createdQuestion = await question.save();
  res.status(201).json(createdQuestion);
};

const updateQuestion = async (req, res) => {
  const { topic, difficulty, questionText, options, correctIndex, explanation } = req.body;
  const question = await Question.findById(req.params.id);

  if (question) {
    question.topic = topic || question.topic;
    question.difficulty = difficulty || question.difficulty;
    question.questionText = questionText || question.questionText;
    question.options = options || question.options;
    question.correctIndex = correctIndex !== undefined ? correctIndex : question.correctIndex;
    question.explanation = explanation || question.explanation;

    const updatedQuestion = await question.save();
    res.json(updatedQuestion);
  } else {
    res.status(404).json({ message: 'Question not found' });
  }
};

const deleteQuestion = async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (question) {
    await question.deleteOne();
    res.json({ message: 'Question removed' });
  } else {
    res.status(404).json({ message: 'Question not found' });
  }
};

module.exports = { getQuestionsByTopic, getAllQuestions, getTopics, createQuestion, updateQuestion, deleteQuestion };
