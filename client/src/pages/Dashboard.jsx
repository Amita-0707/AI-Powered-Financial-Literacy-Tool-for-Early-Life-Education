import { useEffect, useState } from 'react';
import useAuthStore from '../store/authStore';
import api from '../api';
import { 
  Trophy, 
  Target, 
  BookOpen, 
  Gamepad2, 
  ChevronRight, 
  CheckCircle2 
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, updateUser } = useAuthStore();
  const [stats, setStats] = useState({
    modulesCompleted: 0,
    quizScore: 0,
    recentActivity: []
  });
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [progressRes, leaderboardRes] = await Promise.all([
        api.get(`/progress/${user._id}`),
        api.get('/users/leaderboard')
      ]);
      
      const data = progressRes.data;
      
      // Calculate scores
      const avgQuizScore = data.quizAttempts?.length > 0 
        ? Math.round((data.quizAttempts.reduce((acc, curr) => acc + (curr.score/curr.totalQuestions), 0) / data.quizAttempts.length) * 100)
        : 0;

      // Merge activities to show a unified timeline
      const modules = data.completedModules?.map(m => ({ ...m, type: 'module', title: m.moduleId?.title })) || [];
      const simulations = data.completedSimulations?.map(s => ({ ...s, type: 'simulation', title: s.scenarioId?.title })) || [];
      const allActivity = [...modules, ...simulations].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

      setStats({
        modulesCompleted: modules.length,
        quizScore: avgQuizScore,
        recentActivity: allActivity.slice(0, 5) // Show latest 5 items
      });
      
      setLeaderboard(leaderboardRes.data);

      // Sync global user state with backend truth
      if (data.points !== user.points || data.badges?.length !== user.badges?.length) {
        updateUser({ points: data.points, badges: data.badges });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user._id]);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  const cards = [
    { title: 'Total Points', value: user?.points || 0, icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    { title: 'Modules Done', value: stats.modulesCompleted, icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { title: 'Avg Quiz Score', value: `${stats.quizScore}%`, icon: Target, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
    { title: 'Badges', value: user?.badges?.length || 0, icon: Gamepad2, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold dark:text-white">Welcome back, {user?.name}! 👋</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Ready to boost your financial knowledge today?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.title} className="card flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${card.bg}`}>
              <card.icon className={card.color} size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{card.title}</p>
              <p className="text-2xl font-bold dark:text-white">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold dark:text-white">Recent Activity</h3>
            </div>
            <div className="space-y-4">
              {stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((activity, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${activity.type === 'module' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                        {activity.type === 'module' ? <BookOpen size={20} /> : <Gamepad2 size={20} />}
                      </div>
                      <div>
                        <p className="font-semibold dark:text-white">{activity.title || 'Completed Item'}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {activity.type === 'module' ? 'Module' : 'Simulation'} • {new Date(activity.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-green-500 text-sm font-bold flex items-center">
                      <CheckCircle2 size={16} className="mr-1" /> Done
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center py-8 text-gray-500">No activity yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold dark:text-white">Leaderboard</h3>
              <Trophy className="text-yellow-500" size={20} />
            </div>
            <div className="space-y-4">
              {leaderboard.map((player, idx) => (
                <div key={player._id} className={`flex items-center justify-between p-3 rounded-xl ${player._id === user._id ? 'bg-primary/10' : ''}`}>
                  <div className="flex items-center space-x-3">
                    <span className="w-6 font-bold text-gray-400">{idx + 1}</span>
                    <span className="font-medium dark:text-white">{player.name}</span>
                  </div>
                  <span className="font-bold text-primary">{player.points} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;