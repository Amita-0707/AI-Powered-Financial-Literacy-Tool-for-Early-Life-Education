import { useState, useEffect } from 'react';
import api from '../api';
import Layout from '../components/Layout';
import { 
  Users, 
  BookOpen, 
  HelpCircle, 
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle2
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const { data } = await api.get('/admin/stats');
        setStats(data);
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  const statCards = [
    { name: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { name: 'Total Modules', value: stats?.totalModules || 0, icon: BookOpen, color: 'text-purple-500', bg: 'bg-purple-50' },
    { name: 'Total Questions', value: stats?.totalQuestions || 0, icon: HelpCircle, color: 'text-orange-500', bg: 'bg-orange-50' },
    { name: 'Scenarios', value: stats?.totalScenarios || 0, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold dark:text-white">Admin Dashboard</h2>
          <p className="text-gray-500">Platform overview and management</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, idx) => (
            <div key={idx} className="card border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} dark:bg-gray-700`}>
                  <stat.icon size={24} />
                </div>
                <span className="flex items-center text-green-500 text-xs font-bold">
                  <ArrowUpRight size={14} className="mr-1" />
                  +12%
                </span>
              </div>
              <p className="text-gray-500 text-sm font-medium">{stat.name}</p>
              <h3 className="text-2xl font-bold dark:text-white mt-1">{stat.value}</h3>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Users */}
          <div className="card border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center">
              <Users className="mr-2 text-primary" size={20} />
              Recent Users
            </h3>
            <div className="space-y-4">
              {stats?.recentUsers?.map((user, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                      {user.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm dark:text-white">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center">
              <Clock className="mr-2 text-accent" size={20} />
              Recent Activity
            </h3>
            <div className="space-y-4">
              {stats?.recentActivity?.map((activity, idx) => (
                <div key={idx} className="flex items-start space-x-3 p-3 border-l-2 border-primary">
                  <div className="flex-1">
                    <p className="text-sm font-medium dark:text-white">
                      <span className="font-bold text-primary">{activity.userName}</span> {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{activity.details}</p>
                    <p className="text-[10px] text-gray-400 mt-2">{new Date(activity.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
              {(!stats?.recentActivity || stats.recentActivity.length === 0) && (
                <p className="text-center text-gray-500 py-4">No recent activity</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
