import { useState, useEffect } from 'react';
import api from '../api';
import Layout from '../components/Layout';
import { BookOpen, CheckCircle, ChevronRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { toast } from 'react-hot-toast';

const Modules = () => {
  const { user } = useAuthStore();
  const [modules, setModules] = useState([]);
  const [completedModules, setCompletedModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [modulesRes, progressRes] = await Promise.all([
          api.get('/modules'),
          api.get(`/progress/${user._id}`)
        ]);
        
        if (modulesRes.data) {
          setModules(modulesRes.data);
        }
        
        if (progressRes.data && progressRes.data.completedModules) {
          setCompletedModules(progressRes.data.completedModules
            .filter(m => m && m.moduleId)
            .map(m => m.moduleId._id));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Could not load modules. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user._id]);

  if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold dark:text-white">Learning Modules</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Master your finances step by step.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.sort((a, b) => a.order - b.order).map((mod) => {
            const isCompleted = completedModules.includes(mod._id);
            return (
              <div key={mod._id} className={`card group hover:border-primary transition-all ${isCompleted ? 'border-accent/30' : ''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl ${isCompleted ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'}`}>
                    <BookOpen size={24} />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs font-bold px-2 py-1 rounded bg-accent/10 text-accent uppercase tracking-wider">
                      {mod.topic}
                    </span>
                    {isCompleted && (
                      <span className="flex items-center text-[10px] font-bold text-accent uppercase">
                        <CheckCircle size={12} className="mr-1" />
                        Completed
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-2 dark:text-white group-hover:text-primary transition-colors">{mod.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 line-clamp-2">
                  {mod.description || mod.content.replace(/[#*]/g, '').substring(0, 100)}
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <Link 
                    to={`/modules/${mod._id}`}
                    className={`btn-primary flex items-center space-x-2 text-sm ${isCompleted ? 'bg-accent hover:bg-accent-dark' : ''}`}
                  >
                    <Play size={16} fill="currentColor" />
                    <span>{isCompleted ? 'Review Module' : 'Start Learning'}</span>
                  </Link>
                  <div className="flex flex-col items-end text-gray-400 text-xs font-medium">
                    <div className="flex items-center">
                      <CheckCircle size={14} className="mr-1" />
                      <span>Module {mod.order}</span>
                    </div>
                    <span className="text-primary mt-1">+{mod.points} pts</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default Modules;
