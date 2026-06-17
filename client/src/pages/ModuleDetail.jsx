import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import Layout from '../components/Layout';
import ReactMarkdown from 'react-markdown';
import { toast } from 'react-hot-toast';
import { CheckCircle2, ChevronLeft, Award } from 'lucide-react';
import useAuthStore from '../store/authStore';

const ModuleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const fetchModule = async () => {
      try {
        const { data } = await api.get(`/modules/${id}`);
        setModule(data);
        
        // Check if already completed
        const { data: progressData } = await api.get(`/progress/${user._id}`);
        if (progressData.completedModules?.some(p => p.moduleId && p.moduleId._id === id)) {
          setIsCompleted(true);
        }
      } catch (error) {
        toast.error('Module not found');
        navigate('/modules');
      } finally {
        setLoading(false);
      }
    };
    fetchModule();
  }, [id, user._id]);

  const handleComplete = async () => {
    try {
      const { data } = await api.post('/progress/complete', { userId: user._id, moduleId: id });
      setIsCompleted(true);
      updateUser({ points: user.points + data.pointsEarned, badges: data.badges });
      toast.success(`Module completed! +${data.pointsEarned} points`, {
        icon: <Award className="text-yellow-500" />,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error completing module');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <button 
          onClick={() => navigate('/modules')}
          className="flex items-center text-gray-500 hover:text-primary transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back to Modules</span>
        </button>

        <div className="card prose prose-indigo max-w-none dark:prose-invert">
          <div className="flex items-center justify-between mb-8 not-prose">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary uppercase">
              {module.topic}
            </span>
            {isCompleted && (
              <span className="flex items-center text-accent font-semibold text-sm">
                <CheckCircle2 size={18} className="mr-1" />
                Completed
              </span>
            )}
          </div>
          
          <ReactMarkdown>{module.content}</ReactMarkdown>

          <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-700 not-prose flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="text-center sm:text-left">
              <h4 className="font-bold dark:text-white">Knowledge Check</h4>
              <p className="text-sm text-gray-500">Ready to test what you've learned?</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={handleComplete}
                disabled={isCompleted}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-bold transition-all ${
                  isCompleted 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-accent text-white hover:bg-accent-dark shadow-lg shadow-accent/30'
                }`}
              >
                <CheckCircle2 size={20} />
                <span>{isCompleted ? 'Completed' : 'Mark as Complete'}</span>
              </button>
              <button 
                onClick={() => navigate(`/quiz/${module.topic}`)}
                className="bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/30"
              >
                Take Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ModuleDetail;
