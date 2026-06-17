import { useState, useEffect } from 'react';
import api from '../api';
import Layout from '../components/Layout';
import { HelpCircle, ChevronRight, Timer, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const Quizzes = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const { data } = await api.get('/questions/topics');
        setTopics(data);
      } catch (error) {
        console.error('Error fetching topics:', error);
        toast.error('Could not load quizzes');
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold dark:text-white">Topic Quizzes</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Test your knowledge and earn points.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.length > 0 ? (
            topics.map((topic) => (
              <div key={topic.name} className="card group hover:border-primary transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-primary/10 text-primary">
                    <HelpCircle size={24} />
                  </div>
                  <span className="text-xs font-bold px-2 py-1 rounded bg-accent/10 text-accent uppercase tracking-wider">
                    {topic.questionCount} Questions
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-2 dark:text-white group-hover:text-primary transition-colors">{topic.name}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                  Master the concepts of {topic.name.toLowerCase()} through this interactive quiz.
                </p>
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50 dark:border-gray-700">
                  <div className="flex items-center text-xs text-gray-400">
                    <Timer size={14} className="mr-1" />
                    <span>10 Mins</span>
                  </div>
                  <Link 
                    to={`/quiz/${topic.name}`}
                    className="flex items-center space-x-1 text-primary font-bold hover:translate-x-1 transition-transform"
                  >
                    <span>Start Quiz</span>
                    <ChevronRight size={18} />
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12 card">
              <HelpCircle size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No quizzes available yet.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Quizzes;