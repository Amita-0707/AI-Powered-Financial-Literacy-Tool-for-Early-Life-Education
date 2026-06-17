import { useState, useEffect } from 'react';
import api from '../api';
import useAuthStore from '../store/authStore';
import Layout from '../components/Layout';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  Award,
  BookOpen,
  CheckCircle2,
  RefreshCcw,
  Gamepad2
} from 'lucide-react';

const Progress = () => {
  const { user, updateUser } = useAuthStore();
  const [stats, setStats] = useState({
    completedModules: [],
    completedSimulations: [],
    quizAttempts: [],
    points: 0,
    badges: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const { data } = await api.get(`/progress/${user._id}`);
        setStats(data);
        
        // Sync user points and badges in store if they changed
        if (data.points !== user.points || data.badges.length !== user.badges.length) {
          updateUser({ points: data.points, badges: data.badges });
        }
      } catch (error) {
        console.error('Error fetching progress:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, [user._id, user.points, user.badges.length, updateUser]);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  // Aggregate Activities
  const modules = stats.completedModules?.map(m => ({ ...m, type: 'module', title: m.moduleId?.title })) || [];
  const simulations = stats.completedSimulations?.map(s => ({ ...s, type: 'simulation', title: s.scenarioId?.title })) || [];
  const allActivity = [...modules, ...simulations].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  const quizData = stats.quizAttempts?.map(attempt => ({
    name: attempt.topic,
    score: attempt.score,
    total: attempt.totalQuestions
  })) || [];

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold dark:text-white">Your Progress</h2>
          <p className="text-gray-500">Track your financial literacy journey</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card bg-primary text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-primary-foreground/70 text-sm font-medium">Total Points</p>
                <h3 className="text-3xl font-bold">{user.points}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <Trophy size={24} />
              </div>
            </div>
          </div>

          <div className="card border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Content Finished</p>
                <h3 className="text-3xl font-bold dark:text-white">{modules.length + simulations.length}</h3>
              </div>
              <div className="p-3 bg-accent/10 text-accent rounded-xl">
                <BookOpen size={24} />
              </div>
            </div>
          </div>

          <div className="card border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Avg Quiz Score</p>
                <h3 className="text-3xl font-bold dark:text-white">
                  {quizData.length > 0 
                    ? Math.round((quizData.reduce((acc, curr) => acc + (curr.score/curr.total), 0) / quizData.length) * 100)
                    : 0}%
                </h3>
              </div>
              <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                <Target size={24} />
              </div>
            </div>
          </div>

          <div className="card border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Badges</p>
                <h3 className="text-3xl font-bold dark:text-white">{user.badges?.length || 0}</h3>
              </div>
              <div className="p-3 bg-yellow-100 text-yellow-600 rounded-xl">
                <Award size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center">
              <TrendingUp className="mr-2 text-primary" size={20} />
              Quiz Performance
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quizData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {quizData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center">
              <Award className="mr-2 text-yellow-500" size={20} />
              Achievements
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {user.badges?.length > 0 ? (
                user.badges.map((badge, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                      <Award size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-sm dark:text-white">{badge}</p>
                      <p className="text-xs text-gray-500">Earned!</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="col-span-2 text-center py-8 text-gray-500">Complete content to earn badges!</p>
              )}
            </div>
          </div>
        </div>

        <div className="card border-gray-100 dark:border-gray-700">
          <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center">
            <RefreshCcw className="mr-2 text-accent" size={20} />
            Recent Activity
          </h3>
          <div className="space-y-4">
            {allActivity.length > 0 ? (
              allActivity.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-gray-50 dark:border-gray-700">
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.type === 'module' ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'}`}>
                      {item.type === 'module' ? <BookOpen size={20} /> : <Gamepad2 size={20} />}
                    </div>
                    <div>
                      <p className="font-bold dark:text-white">{item.type === 'module' ? 'Completed Module' : 'Completed Simulation'}</p>
                      <p className="text-sm text-gray-500">{item.title || 'Untitled Item'}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(item.completedAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">No recent activity found.</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Progress;