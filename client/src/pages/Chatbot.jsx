import { useState, useEffect, useRef } from 'react';
import api from '../api';
import useAuthStore from '../store/authStore';
import Layout from '../components/Layout';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

const Chatbot = () => {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const suggestedQuestions = [
    "How to start a budget?",
    "What is an emergency fund?",
    "Investing vs Saving",
    "How do taxes work?"
  ];

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user?._id) return;
      try {
        const { data } = await api.get(`/chat/${user._id}`);
        setMessages(data);
      } catch (error) {
        console.error('Error fetching chat history:', error);
      }
    };
    fetchHistory();
  }, [user?._id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text) => {
    const msg = text || input;
    if (!msg.trim()) return;

    const newMessages = [...messages, { role: 'user', content: msg }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/chat', { 
        message: msg, 
        history: messages.slice(-10) 
      });
      setMessages([...newMessages, data]);
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto">
        <div className="flex items-center space-x-2 mb-6">
          <div className="p-2 rounded-lg bg-primary text-white">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold dark:text-white">FinLit AI Tutor</h2>
            <p className="text-xs text-gray-500 flex items-center">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
              Powered by Gemini 1.5 Flash
            </p>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto space-y-6 p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Sparkles size={32} />
              </div>
              <h3 className="text-xl font-bold dark:text-white">Ask me anything about Finance!</h3>
              <p className="text-gray-500 max-w-xs">I can help you with budgeting, saving, investing, debt, and taxes.</p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {suggestedQuestions.map(q => (
                  <button 
                    key={q}
                    onClick={() => handleSend(q)}
                    className="px-4 py-2 rounded-full bg-gray-50 dark:bg-gray-700 text-sm font-medium hover:bg-primary hover:text-white transition-all border border-gray-100 dark:border-gray-600"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[80%] space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'user' ? 'bg-primary text-white' : 'bg-accent text-white'
                }`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                  ? 'bg-primary text-white rounded-tr-none' 
                  : 'bg-gray-50 dark:bg-gray-700 dark:text-white rounded-tl-none border border-gray-100 dark:border-gray-600'
                }`}>
                  <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none text-inherit">
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="flex space-x-3">
                <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-2xl rounded-tl-none border border-gray-100 dark:border-gray-600">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="mt-6 flex items-center space-x-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            className="flex-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm dark:text-white"
          />
          <button 
            type="submit"
            disabled={loading || !input.trim()}
            className="p-4 bg-primary text-white rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/30 disabled:opacity-50"
          >
            <Send size={24} />
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default Chatbot;
