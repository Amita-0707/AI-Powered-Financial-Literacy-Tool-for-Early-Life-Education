const { GoogleGenerativeAI } = require('@google/generative-ai');
const ChatLog = require('../models/ChatLog');

const getChatHistory = async (req, res) => {
  const chatLog = await ChatLog.findOne({ userId: req.params.userId });
  res.json(chatLog ? chatLog.messages : []);
};

const sendMessage = async (req, res) => {
  const { message, history } = req.body;
  const userId = req.user._id;

  if (!process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is not defined in environment variables');
    return res.status(500).json({ message: 'Chatbot configuration error' });
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  // Use gemini-flash-latest which is stable and available for this API key
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-flash-latest',
    systemInstruction: "You are FinLit, an AI financial literacy tutor for students. Answer only finance-related questions about budgeting, saving, investing, debt, and taxes. Be concise, friendly, and educational. Use markdown for formatting."
  });

  try {
    // Ensure history is an array and filter out any invalid messages
    const validHistory = Array.isArray(history) ? history.filter(msg => msg.role && msg.content) : [];
    
    const chat = model.startChat({
      history: validHistory.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      })),
      generationConfig: {
        maxOutputTokens: 1000,
      },
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const responseText = response.text();

    // Update ChatLog in DB
    let chatLog = await ChatLog.findOne({ userId });
    if (!chatLog) {
      chatLog = new ChatLog({ userId, messages: [] });
    }

    chatLog.messages.push({ role: 'user', content: message });
    chatLog.messages.push({ role: 'assistant', content: responseText });
    chatLog.updatedAt = Date.now();
    await chatLog.save();

    res.json({ role: 'assistant', content: responseText });
  } catch (error) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ 
      message: 'Error calling Gemini API', 
      details: error.message 
    });
  }
};

module.exports = { getChatHistory, sendMessage };
