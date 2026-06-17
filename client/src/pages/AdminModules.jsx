import { useState, useEffect } from 'react';
import api from '../api';
import Layout from '../components/Layout';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  BookOpen,
  Eye,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminModules = () => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingModule, setEditingModule] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const initialModule = {
    title: '',
    description: '',
    content: '',
    topic: '',
    points: 20,
    order: 0
  };

  const [formData, setFormData] = useState(initialModule);

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    try {
      const { data } = await api.get('/modules');
      setModules(data);
    } catch (error) {
      toast.error('Error fetching modules');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingModule) {
        const { data } = await api.put(`/modules/${editingModule._id}`, formData);
        setModules(modules.map(m => m._id === data._id ? data : m));
        toast.success('Module updated');
      } else {
        const { data } = await api.post('/modules', formData);
        setModules([...modules, data]);
        toast.success('Module created');
      }
      closeModal();
    } catch (error) {
      toast.error('Error saving module');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/modules/${id}`);
      setModules(modules.filter(m => m._id !== id));
      toast.success('Module deleted');
    } catch (error) {
      toast.error('Error deleting module');
    }
  };

  const openModal = (module = null) => {
    if (module) {
      setEditingModule(module);
      setFormData(module);
    } else {
      setEditingModule(null);
      setFormData(initialModule);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingModule(null);
    setFormData(initialModule);
  };

  const filteredModules = modules.filter(m => 
    m.title.toLowerCase().includes(search.toLowerCase()) || 
    m.topic.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold dark:text-white">Module Management</h2>
            <p className="text-gray-500">Create and edit learning content</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text"
                placeholder="Search modules..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary w-full md:w-64"
              />
            </div>
            <button 
              onClick={() => openModal()}
              className="btn-primary py-2 px-6 flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>New Module</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((module) => (
            <div key={module._id} className="card border-gray-100 dark:border-gray-700 group hover:border-primary transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-primary/10 text-primary rounded-xl">
                  <BookOpen size={24} />
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => openModal(module)}
                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => handleDelete(module._id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <h3 className="text-xl font-bold dark:text-white mb-2">{module.title}</h3>
              <p className="text-gray-500 text-sm line-clamp-2 mb-4">{module.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-700">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 rounded-md">
                  {module.topic}
                </span>
                <span className="text-xs font-bold text-primary">+{module.points} pts</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Module Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-2xl w-full space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold dark:text-white">{editingModule ? 'Edit Module' : 'Create Module'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium dark:text-gray-300">Title</label>
                  <input 
                    required
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium dark:text-gray-300">Topic</label>
                  <input 
                    required
                    type="text"
                    value={formData.topic}
                    onChange={(e) => setFormData({...formData, topic: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-gray-300">Description</label>
                <textarea 
                  required
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-gray-300">Content (Markdown)</label>
                <textarea 
                  required
                  rows="8"
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white font-mono text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium dark:text-gray-300">Points Awarded</label>
                  <input 
                    type="number"
                    value={formData.points}
                    onChange={(e) => setFormData({...formData, points: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium dark:text-gray-300">Order</label>
                  <input 
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({...formData, order: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex space-x-4 pt-4">
                <button 
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-3 border border-gray-100 dark:border-gray-700 rounded-xl dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-all"
                >
                  {editingModule ? 'Update Module' : 'Create Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminModules;
