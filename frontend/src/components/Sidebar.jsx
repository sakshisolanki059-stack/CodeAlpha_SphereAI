import React from 'react';
import { MessageSquare, Plus, Trash2, Bot, Sparkles, HelpCircle } from 'lucide-react';

const Sidebar = ({
  conversations,
  currentChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isOpen,
  toggleSidebar,
  toggleFaq
}) => {
  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebar}></div>
      )}

      <aside className={`chat-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo-container">
              <Bot size={24} className="brand-logo" />
              <Sparkles size={12} className="brand-logo-sparkle" />
            </div>
            <h1>SphereAI</h1>
          </div>
        </div>

        <button onClick={onNewChat} className="new-chat-btn">
          <Plus size={18} />
          <span>New Chat</span>
        </button>

        <div className="history-section">
          <h2>Chat History</h2>
          {conversations.length === 0 ? (
            <div className="empty-history">
              <p>No conversations yet</p>
            </div>
          ) : (
            <div className="history-list">
              {conversations.map((chat) => {
                const isActive = chat._id === currentChatId;
                return (
                  <div
                    key={chat._id}
                    className={`history-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onSelectChat(chat._id);
                      // On mobile, close sidebar after selecting a chat
                      if (window.innerWidth <= 768) {
                        toggleSidebar();
                      }
                    }}
                  >
                    <MessageSquare size={16} className="chat-icon" />
                    <span className="chat-title" title={chat.title}>
                      {chat.title}
                    </span>
                    <button
                      className="delete-chat-btn"
                      onClick={(e) => {
                        e.stopPropagation(); // Stop clicking row from selecting
                        onDeleteChat(chat._id);
                      }}
                      title="Delete conversation"
                      aria-label="Delete conversation"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <button onClick={toggleFaq} className="faq-toggle-btn">
            <HelpCircle size={18} />
            <span>FAQs & Help</span>
          </button>
          
          <div className="developer-profile">
            <p className="developed-by">INTERNSHIP PRESENTATION</p>
            <p className="developer-name">Sakshi • Cloud Chatbot</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
