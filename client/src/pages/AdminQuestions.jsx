import { useState, useEffect } from 'react';
import api from '../api';
import Layout from '../components/Layout';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  HelpCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  const initialQuestion = {
    topic: '',
    questionText: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: ''
  };

  const [formData, setFormData] = useState(initialQuestion);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const { data } = await api.get('/admin/questions');
      setQuestions(data);
    } catch (error) {
      toast.error('Error fetching questions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingQuestion) {
        const { data } = await api.put(`/admin/questions/${editingQuestion._id}`, formData);
        setQuestions(questions.map(q => q._id === data._id ? data : q));
        toast.success('Question updated');
      } else {
        const { data } = await api.post('/admin/questions', formData);
        setQuestions([...questions, data]);
        toast.success('Question created');
      }
      closeModal();
    } catch (error) {
      toast.error('Error saving question');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/admin/questions/${id}`);
      setQuestions(questions.filter(q => q._id !== id));
      toast.success('Question deleted');
    } catch (error) {
      toast.error('Error deleting question');
    }
  };

  const openModal = (question = null) => {
    if (question) {
      setEditingQuestion(question);
      setFormData(question);
    } else {
      setEditingQuestion(null);
      setFormData(initialQuestion);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingQuestion(null);
    setFormData(initialQuestion);
  };

  const filteredQuestions = questions.filter(q => 
    q.questionText.toLowerCase().includes(search.toLowerCase()) || 
    q.topic.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold dark:text-white">Question Bank</h2>
            <p className="text-gray-500">Manage quiz questions and explanations</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text"
                placeholder="Search questions..."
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
              <span>New Question</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {filteredQuestions.map((q) => (
            <div key={q._id} className="card border-gray-100 dark:border-gray-700 group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-primary/10 text-primary rounded-md">
                    {q.topic}
                  </span>
                </div>
                <div className="flex space-x-1">
                  <button 
                    onClick={() => openModal(q)}
                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => handleDelete(q._id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-semibold dark:text-white mb-4">{q.questionText}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {q.options.map((opt, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-xl border text-sm flex items-center justify-between ${
                      idx === q.correctIndex 
                        ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' 
                        : 'border-gray-100 dark:border-gray-700 dark:text-gray-400'
                    }`}
                  >
                    <span>{opt}</span>
                    {idx === q.correctIndex && <CheckCircle2 size={16} />}
                  </div>
                ))}
              </div>
              {q.explanation && (
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-xs text-gray-500 italic">
                  <span className="font-bold">Explanation:</span> {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Question Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-2xl w-full space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold dark:text-white">{editingQuestion ? 'Edit Question' : 'Create Question'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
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
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-gray-300">Question Text</label>
                <textarea 
                  required
                  rows="3"
                  value={formData.questionText}
                  onChange={(e) => setFormData({...formData, questionText: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.options.map((opt, idx) => (
                  <div key={idx} className="space-y-2">
                    <label className="text-xs font-medium dark:text-gray-400 flex items-center justify-between">
                      Option {idx + 1}
                      <input 
                        type="radio" 
                        name="correctIndex" 
                        checked={formData.correctIndex === idx}
                        onChange={() => setFormData({...formData, correctIndex: idx})}
                        className="text-primary focus:ring-primary"
                      />
                    </label>
                    <input 
                      required
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const newOptions = [...formData.options];
                        newOptions[idx] = e.target.value;
                        setFormData({...formData, options: newOptions});
                      }}
                      className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-gray-300">Explanation</label>
                <textarea 
                  rows="2"
                  value={formData.explanation}
                  onChange={(e) => setFormData({...formData, explanation: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white"
                />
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
                  {editingQuestion ? 'Update Question' : 'Create Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminQuestions;
