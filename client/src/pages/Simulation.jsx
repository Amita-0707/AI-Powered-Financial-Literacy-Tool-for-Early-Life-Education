import { useState, useEffect } from 'react';
import api from '../api';
import useAuthStore from '../store/authStore';
import Layout from '../components/Layout';
import { 
  TrendingUp, 
  Wallet, 
  AlertCircle, 
  ChevronRight, 
  RefreshCcw,
  CheckCircle2,
  Gamepad2
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const Simulation = () => {
  const { user } = useAuthStore();
  const [scenarios, setScenarios] = useState([]);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [balance, setBalance] = useState(0);
  const [score, setScore] = useState(0);
  const [decisions, setDecisions] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScenarios = async () => {
      try {
        const { data } = await api.get('/simulation/scenario');
        setScenarios(data);
      } catch (error) {
        toast.error('Error fetching scenarios');
      } finally {
        setLoading(false);
      }
    };
    fetchScenarios();
  }, []);

  const startScenario = (scenario) => {
    setSelectedScenario(scenario);
    setBalance(scenario.income);
    setCurrentStep(0);
    setScore(0);
    setDecisions([]);
    setShowResult(false);
  };

  const handleChoice = (choice) => {
    const newDecisions = [...decisions, {
      step: selectedScenario.steps[currentStep].step,
      choice: choice.text,
      impact: choice.impact
    }];
    
    setDecisions(newDecisions);
    const newScore = score + choice.impact;
    setScore(newScore);
    
    // Use balanceImpact from the choice if it exists, otherwise use 0
    const newBalance = balance + (choice.balanceImpact || 0);
    setBalance(newBalance);

    if (currentStep + 1 < selectedScenario.steps.length) {
      setCurrentStep(prev => prev + 1);
    } else {
      finishSimulation(newDecisions, newScore);
    }
  };

  const finishSimulation = async (finalDecisions, finalScore) => {
    setShowResult(true);
    try {
      await api.post('/simulation/submit', {
        userId: user._id,
        scenarioId: selectedScenario._id,
        finalScore: finalScore,
        decisions: finalDecisions
      });
      toast.success('Simulation results saved!');
    } catch (error) {
      console.error('Error saving simulation:', error);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  if (!selectedScenario) {
    return (
      <Layout>
        <div className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold dark:text-white">Financial Simulations</h2>
            <p className="text-gray-500">Test your financial wisdom in real-world scenarios</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenarios.map((s) => (
              <div key={s._id} className="card border-gray-100 dark:border-gray-700 hover:border-primary transition-all">
                <div className="p-3 bg-accent/10 text-accent rounded-xl w-fit mb-4">
                  <Gamepad2 size={24} />
                </div>
                <h3 className="text-xl font-bold dark:text-white mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm mb-6">{s.description}</p>
                <button 
                  onClick={() => startScenario(s)}
                  className="btn-primary w-full py-3"
                >
                  Start Simulation
                </button>
              </div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (showResult) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto text-center space-y-8 py-12">
          <div className="card space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-500">
              <TrendingUp size={48} />
            </div>
            <h2 className="text-3xl font-bold dark:text-white">Simulation Complete!</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-gray-500 text-sm">Final Balance</p>
                <p className="text-2xl font-bold text-primary">₹{balance}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-gray-500 text-sm">Financial Health Score</p>
                <p className="text-2xl font-bold text-accent">{score}</p>
              </div>
            </div>
            <div className="text-left space-y-4">
              <h4 className="font-bold dark:text-white">Summary of Decisions:</h4>
              {decisions.map((d, i) => (
                <div key={i} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  <CheckCircle2 size={18} className="text-accent mt-1" />
                  <div>
                    <p className="text-sm font-medium dark:text-white">{d.choice}</p>
                    <p className="text-xs text-gray-500">Impact: {d.impact > 0 ? '+' : ''}{d.impact} points</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex space-x-4">
              <button 
                onClick={() => setSelectedScenario(null)}
                className="flex-1 py-4 border border-gray-100 dark:border-gray-700 rounded-xl dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Back to Simulations
              </button>
              <button 
                onClick={() => startScenario(selectedScenario)}
                className="flex-1 btn-primary py-4 flex items-center justify-center space-x-2"
              >
                <RefreshCcw size={20} />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const step = selectedScenario.steps[currentStep];

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold dark:text-white">{selectedScenario.title}</h2>
            <p className="text-gray-500">Step {currentStep + 1} of {selectedScenario.steps.length}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-xs text-gray-500 font-bold uppercase">Balance</p>
              <p className="text-xl font-bold text-primary">₹{balance}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Wallet size={24} />
            </div>
          </div>
        </div>

        <div className="card space-y-8">
          <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800 flex items-start space-x-4">
            <AlertCircle className="text-blue-500 mt-1 flex-shrink-0" />
            <p className="text-blue-700 dark:text-blue-300 font-medium leading-relaxed">
              {step.situation}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {step.choices.map((choice, idx) => (
              <button
                key={idx}
                onClick={() => handleChoice(choice)}
                className="group p-6 rounded-2xl border-2 border-gray-100 dark:border-gray-700 hover:border-primary hover:bg-primary/5 transition-all text-left flex items-center justify-between"
              >
                <div className="space-y-1">
                  <p className="font-bold dark:text-white group-hover:text-primary transition-colors">{choice.text}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{choice.consequence}</p>
                </div>
                <ChevronRight className="text-gray-300 group-hover:text-primary" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Simulation;
