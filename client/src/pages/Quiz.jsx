import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import useAuthStore from '../store/authStore';
import Layout from '../components/Layout';
import { toast } from 'react-hot-toast';
import { Timer, CheckCircle, Award, ArrowRight } from 'lucide-react';

const Quiz = () => {
  const { topic } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(600); 
  const [finalResults, setFinalResults] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const { data } = await api.get(`/questions/${topic}`);
        setQuestions(data);
      } catch (error) {
        toast.error('Error fetching quiz');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [topic]);

  useEffect(() => {
    if (timeLeft > 0 && !showResult) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && !showResult) {
      handleSubmit(score, answers);
    }
  }, [timeLeft, showResult]);

  const handleNext = () => {
    const isCorrect = selectedOption === questions[currentIndex].correctIndex;
    const newAnswers = [...answers, { 
      questionId: questions[currentIndex]._id, 
      selectedOption, 
      isCorrect 
    }];
    setAnswers(newAnswers);

    const newScore = isCorrect ? score + 1 : score;
    setScore(newScore);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
    } else {
      handleSubmit(newScore, newAnswers);
    }
  };

  const handleSubmit = async (finalScore, finalAnswers) => {
    setShowResult(true);
    setFinalResults({ score: finalScore, total: questions.length });
    try {
      // API call to record progress
      const { data } = await api.post('/quiz/submit', {
        userId: user._id,
        topic,
        score: finalScore,
        totalQuestions: questions.length,
        answers: finalAnswers
      });
      // Update global user state (points/badges)
      updateUser({ points: user.points + data.pointsEarned, badges: data.badges });
    } catch (error) {
      console.error('Error submitting quiz:', error);
      toast.error('Could not save results');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  if (showResult && finalResults) {
    const percentage = (finalResults.score / finalResults.total) * 100;
    return (
      <Layout>
        <div className="max-w-2xl mx-auto text-center space-y-8 py-12">
          <div className="card space-y-6">
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto text-yellow-500">
              <Award size={48} />
            </div>
            <h2 className="text-3xl font-bold dark:text-white">Quiz Completed!</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-gray-500 text-sm">Score</p>
                <p className="text-2xl font-bold text-primary">{finalResults.score} / {finalResults.total}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-gray-500 text-sm">Percentage</p>
                <p className="text-2xl font-bold text-accent">{percentage.toFixed(0)}%</p>
              </div>
            </div>
            <button onClick={() => navigate('/modules')} className="btn-primary w-full py-4">Back to Modules</button>
          </div>
        </div>
      </Layout>
    );
  }

  const currentQuestion = questions[currentIndex];
  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold dark:text-white">{topic} Quiz</h2>
            <p className="text-gray-500">Question {currentIndex + 1} of {questions.length}</p>
          </div>
          <div className="flex items-center space-x-2 text-primary font-bold bg-primary/10 px-4 py-2 rounded-lg">
            <Timer size={20} />
            <span>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</span>
          </div>
        </div>

        <div className="card space-y-8">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold dark:text-white">{currentQuestion.questionText}</h3>
            <div className="grid grid-cols-1 gap-4">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedOption(idx)}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left ${selectedOption === idx ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 dark:border-gray-700 hover:border-gray-200'}`}
                >
                  <span>{option}</span>
                  {selectedOption === idx && <CheckCircle size={20} />}
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleNext} disabled={selectedOption === null} className="btn-primary w-full py-4">
            <span>{currentIndex + 1 === questions.length ? 'Finish Quiz' : 'Next Question'}</span>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </Layout>
  );
};
export default Quiz;