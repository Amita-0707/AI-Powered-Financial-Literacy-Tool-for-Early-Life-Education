import { useState, useEffect } from 'react';
import api from '../api';
import Layout from '../components/Layout';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Gamepad2,
  X,
  ChevronRight,
  ChevronDown,
  Trash
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminScenarios = () => {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingScenario, setEditingScenario] = useState(null);

  const initialScenario = {
    title: '',
    description: '',
    income: 15000,
    steps: [
      {
        step: 1,
        situation: '',
        choices: [
          { text: '', impact: 0, balanceImpact: 0, consequence: '' },
          { text: '', impact: 0, balanceImpact: 0, consequence: '' },
          { text: '', impact: 0, balanceImpact: 0, consequence: '' }
        ]
      }
    ]
  };

  const [formData, setFormData] = useState(initialScenario);

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    try {
      const { data } = await api.get('/admin/scenarios');
      setScenarios(data);
    } catch (error) {
      toast.error('Error fetching scenarios');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingScenario) {
        const { data } = await api.put(`/admin/scenarios/${editingScenario._id}`, formData);
        setScenarios(scenarios.map(s => s._id === data._id ? data : s));
        toast.success('Scenario updated');
      } else {
        const { data } = await api.post('/admin/scenarios', formData);
        setScenarios([...scenarios, data]);
        toast.success('Scenario created');
      }
      closeModal();
    } catch (error) {
      toast.error('Error saving scenario');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/admin/scenarios/${id}`);
      setScenarios(scenarios.filter(s => s._id !== id));
      toast.success('Scenario deleted');
    } catch (error) {
      toast.error('Error deleting scenario');
    }
  };

  const addStep = () => {
    setFormData({
      ...formData,
      steps: [
        ...formData.steps,
        {
          step: formData.steps.length + 1,
          situation: '',
          choices: [
            { text: '', impact: 0, balanceImpact: 0, consequence: '' },
            { text: '', impact: 0, balanceImpact: 0, consequence: '' },
            { text: '', impact: 0, balanceImpact: 0, consequence: '' }
          ]
        }
      ]
    });
  };

  const removeStep = (index) => {
    const newSteps = formData.steps.filter((_, i) => i !== index).map((s, i) => ({...s, step: i + 1}));
    setFormData({...formData, steps: newSteps});
  };

  const updateStep = (index, field, value) => {
    const newSteps = [...formData.steps];
    newSteps[index][field] = value;
    setFormData({...formData, steps: newSteps});
  };

  const updateChoice = (stepIndex, choiceIndex, field, value) => {
    const newSteps = [...formData.steps];
    newSteps[stepIndex].choices[choiceIndex][field] = value;
    setFormData({...formData, steps: newSteps});
  };

  const openModal = (scenario = null) => {
    if (scenario) {
      setEditingScenario(scenario);
      setFormData(scenario);
    } else {
      setEditingScenario(null);
      setFormData(initialScenario);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingScenario(null);
    setFormData(initialScenario);
  };

  const filteredScenarios = scenarios.filter(s => 
    s.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold dark:text-white">Scenario Management</h2>
            <p className="text-gray-500">Create and edit interactive simulations</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text"
                placeholder="Search scenarios..."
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
              <span>New Scenario</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredScenarios.map((scenario) => (
            <div key={scenario._id} className="card border-gray-100 dark:border-gray-700 group hover:border-primary transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-accent/10 text-accent rounded-xl">
                  <Gamepad2 size={24} />
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => openModal(scenario)}
                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => handleDelete(scenario._id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <h3 className="text-xl font-bold dark:text-white mb-2">{scenario.title}</h3>
              <p className="text-gray-500 text-sm line-clamp-2 mb-4">{scenario.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-700">
                <span className="text-xs font-bold text-gray-400">
                  {scenario.steps.length} Steps
                </span>
                <span className="text-xs font-bold text-primary">₹{scenario.income} Income</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-4xl w-full space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold dark:text-white">{editingScenario ? 'Edit Scenario' : 'Create Scenario'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                  <label className="text-sm font-medium dark:text-gray-300">Monthly Income (₹)</label>
                  <input 
                    required
                    type="number"
                    value={formData.income}
                    onChange={(e) => setFormData({...formData, income: parseInt(e.target.value)})}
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

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold dark:text-white">Simulation Steps</h4>
                  <button 
                    type="button"
                    onClick={addStep}
                    className="text-primary hover:text-primary-dark text-sm font-bold flex items-center"
                  >
                    <Plus size={16} className="mr-1" /> Add Step
                  </button>
                </div>

                {formData.steps.map((step, sIdx) => (
                  <div key={sIdx} className="p-6 rounded-2xl border-2 border-gray-100 dark:border-gray-700 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-primary">Step {sIdx + 1}</span>
                      <button 
                        type="button"
                        onClick={() => removeStep(sIdx)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium dark:text-gray-400">Situation Description</label>
                      <textarea 
                        required
                        value={step.situation}
                        onChange={(e) => updateStep(sIdx, 'situation', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl dark:bg-gray-700 dark:text-white text-sm"
                        placeholder="e.g., You need to buy groceries..."
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-xs font-medium dark:text-gray-400">Choices</label>
                      <div className="grid grid-cols-1 gap-4">
                        {step.choices.map((choice, cIdx) => (
                          <div key={cIdx} className="grid grid-cols-12 gap-2 items-start">
                            <div className="col-span-4 space-y-1">
                              <input 
                                required type="text" placeholder="Choice text" value={choice.text}
                                onChange={(e) => updateChoice(sIdx, cIdx, 'text', e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:text-white text-xs"
                              />
                            </div>
                            <div className="col-span-2 space-y-1">
                              <input 
                                required type="number" placeholder="Score" value={choice.impact}
                                onChange={(e) => updateChoice(sIdx, cIdx, 'impact', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:text-white text-xs"
                              />
                            </div>
                            <div className="col-span-2 space-y-1">
                              <input 
                                required type="number" placeholder="Bal. +/-" value={choice.balanceImpact}
                                onChange={(e) => updateChoice(sIdx, cIdx, 'balanceImpact', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:text-white text-xs"
                              />
                            </div>
                            <div className="col-span-4 space-y-1">
                              <input 
                                required type="text" placeholder="Consequence text" value={choice.consequence}
                                onChange={(e) => updateChoice(sIdx, cIdx, 'consequence', e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:text-white text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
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
                  {editingScenario ? 'Update Scenario' : 'Create Scenario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminScenarios;