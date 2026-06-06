import React, { useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Menu, Bot, User, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';
import TypingIndicator from './TypingIndicator';
import ThemeToggle from './ThemeToggle';

const ChatWindow = ({
  chat,
  messages,
  inputText,
  setInputText,
  onSendMessage,
  isLoading,
  error,
  isSidebarOpen,
  toggleSidebar,
  toggleFaq,
  showFaq
}) => {
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim() && !isLoading) {
      onSendMessage(inputText);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Quick start suggestions
  const suggestions = [
    { text: 'How do I deploy a Node.js app to AWS?', label: 'Cloud Deployment' },
    { text: 'Explain the difference between SQL and NoSQL databases', label: 'Database Design' },
    { text: 'Write a JavaScript function to filter an array of objects', label: 'JavaScript Helper' },
    { text: 'What are the benefits of Docker containerization?', label: 'DevOps Basics' }
  ];

  return (
    <main className="chat-window">
      {/* Top Header */}
      <header className="chat-header">
        <div className="header-left">
          <button 
            onClick={toggleSidebar} 
            className="mobile-menu-btn"
            aria-label="Toggle Sidebar"
          >
            <Menu size={20} />
          </button>
          <div className="header-title">
            <h2>{chat ? chat.title : 'SphereAI Chat'}</h2>
            <div className="status-indicator">
              <span className="status-dot"></span>
              <span className="status-text">Gemini 2.0 Flash</span>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <button 
            onClick={toggleFaq} 
            className={`faq-header-btn ${showFaq ? 'active' : ''}`}
            title="Toggle FAQs"
          >
            <HelpCircle size={20} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Chat Area */}
      <div className="chat-messages-container">
        {!chat || messages.length === 0 ? (
          /* Welcome Splash Screen */
          <div className="welcome-container animate-fade-in">
            <div className="welcome-icon-wrapper">
              <Bot size={48} className="welcome-logo" />
              <Sparkles size={24} className="welcome-logo-sparkles" />
            </div>
            <h1>Meet SphereAI</h1>
            <p className="welcome-tagline">
              Your intelligent, cloud-integrated assistant powered by Google Gemini API.
            </p>
            <p className="welcome-desc">
              Ask questions, write code, analyze architectures, or explore concepts. Start by selecting a previous chat, typing below, or choosing a quick prompt:
            </p>
            
            <div className="suggestions-grid">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setInputText(s.text)}
                  className="suggestion-card"
                >
                  <span className="suggestion-label">{s.label}</span>
                  <p className="suggestion-text">"{s.text}"</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation Message List */
          <div className="messages-list">
            {messages.map((msg, index) => {
              const isModel = msg.sender === 'model';
              return (
                <div 
                  key={msg._id || index} 
                  className={`message-row ${isModel ? 'bot-row' : 'user-row'} animate-slide-in`}
                >
                  <div className="avatar-wrapper">
                    {isModel ? (
                      <div className="avatar bot-avatar">
                        <Bot size={18} />
                      </div>
                    ) : (
                      <div className="avatar user-avatar">
                        <User size={18} />
                      </div>
                    )}
                  </div>
                  <div className="message-bubble-wrapper">
                    <div className="message-bubble">
                      {isModel ? (
                        <div className="markdown-content">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-content">{msg.text}</p>
                      )}
                    </div>
                    <span className="message-time">
                      {msg.timestamp && !isNaN(new Date(msg.timestamp).getTime()) 
                        ? new Date(msg.timestamp).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })
                        : 'Now'}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Loading / Typing State */}
            {isLoading && (
              <div className="message-row bot-row animate-slide-in">
                <div className="avatar-wrapper">
                  <div className="avatar bot-avatar">
                    <Bot size={18} />
                  </div>
                </div>
                <div className="message-bubble-wrapper">
                  <div className="message-bubble loading-bubble">
                    <TypingIndicator />
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="error-banner animate-fade-in">
                <AlertCircle size={18} />
                <span>Error: {error}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Panel */}
      <footer className="input-panel">
        <form onSubmit={handleSubmit} className="input-form">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={chat ? "Type a message..." : "Type a message to start a new chat..."}
            rows="1"
            className="chat-textarea"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="send-btn" 
            disabled={!inputText.trim() || isLoading}
            aria-label="Send Message"
          >
            <Send size={18} />
          </button>
        </form>
        <p className="input-footer-text">
          SphereAI can make mistakes. Verify important details.
        </p>
      </footer>
    </main>
  );
};

export default ChatWindow;
