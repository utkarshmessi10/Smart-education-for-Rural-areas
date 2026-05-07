import { useState, useRef, useEffect } from 'react';
import api from '../api/client';
import { useUIStore } from '../store/store';
import { Send, Bot, User, Sparkles, Trash2, MessageSquare, Mic, MicOff } from 'lucide-react';

export default function AIAssistant() {
  const { lowBandwidth } = useUIStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [simpleMode, setSimpleMode] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [listening, setListening] = useState(false);
  const messagesEnd = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Voice input setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-IN';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => prev + transcript);
        setListening(false);
      };
      recognitionRef.current.onend = () => setListening(false);
      recognitionRef.current.onerror = () => setListening(false);
    }
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  };

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/ai/conversations');
      setConversations(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadConversation = async (id) => {
    try {
      const { data } = await api.get(`/ai/conversations/${id}`);
      setMessages(data.messages);
      setConversationId(id);
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: userMsg.content,
        conversationId,
        simpleMode,
      });
      setConversationId(data.conversationId);
      setMessages((prev) => [...prev, data.message]);
      loadConversations();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            '⚠️ Sorry, I could not connect to the AI service. Please check if Ollama is running, or try again later.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => {
    setMessages([]);
    setConversationId(null);
  };

  const quickPrompts = [
    'Explain photosynthesis simply',
    'Help me with fractions',
    'What is the water cycle?',
    'Teach me basic English greetings',
  ];

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-7rem)] flex gap-4 animate-fade-in">
      {/* Sidebar - Conversations */}
      <div className="hidden md:flex flex-col w-64 bg-white rounded-2xl border border-slate-200 overflow-hidden flex-shrink-0">
        <div className="p-4 border-b border-slate-100">
          <button
            onClick={newChat}
            className="w-full py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => loadConversation(c.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition truncate ${
                conversationId === c.id
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {c.title}
            </button>
          ))}
          {conversations.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">No conversations yet</p>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {/* Chat header */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">AI Study Assistant</h2>
              <p className="text-xs text-slate-400">Powered by Qwen via Ollama</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSimpleMode(!simpleMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                simpleMode
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {simpleMode ? '📝 Simple Mode ON' : 'Simple Mode'}
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-primary-500" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">How can I help you learn?</h3>
              <p className="text-sm text-slate-400 mt-1 max-w-md">
                Ask me anything about your studies. I explain things simply with examples from everyday life.
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => {
                      setInput(prompt);
                    }}
                    className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-600 transition"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 animate-fade-in ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'user' ? 'bg-primary-100' : 'bg-emerald-100'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="w-4 h-4 text-primary-600" />
                ) : (
                  <Bot className="w-4 h-4 text-emerald-600" />
                )}
              </div>
              <div
                className={`max-w-[75%] px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>
                {msg.source === 'fallback' && (
                  <p className="text-xs opacity-60 mt-2 italic">
                    ⚡ Offline response (Ollama not connected)
                  </p>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Bot className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="chat-bubble-ai px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEnd} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            {recognitionRef.current && (
              <button
                onClick={toggleVoice}
                className={`p-2.5 rounded-xl transition ${
                  listening
                    ? 'bg-red-100 text-red-600 animate-pulse-soft'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
                title="Voice input"
              >
                {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder={listening ? 'Listening...' : 'Type your question...'}
              className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="p-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
