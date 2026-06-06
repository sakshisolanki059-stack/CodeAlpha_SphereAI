import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import FaqAccordion from './components/FaqAccordion';
import { ThemeProvider } from './context/ThemeContext';
import { X } from 'lucide-react';

const App = () => {
  const [conversations, setConversations] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // UI States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showFaq, setShowFaq] = useState(false);

  const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // 1. Fetch all conversations on mount
  useEffect(() => {
    fetchConversations();
  }, []);

  // 2. Fetch specific chat messages when currentChatId changes
  useEffect(() => {
    if (currentChatId) {
      fetchChatDetails(currentChatId);
    } else {
      setCurrentChat(null);
      setMessages([]);
    }
  }, [currentChatId]);

  const fetchConversations = async () => {
    try {
      setError(null);
      const res = await fetch(`${BACKEND_URL}/api/conversations`);
      if (!res.ok) throw new Error('Could not fetch chat history');
      const data = await res.json();
      setConversations(data);
    } catch (err) {
      console.error(err);
      setError('Connection to backend failed. Make sure server is running.');
    }
  };

  const fetchChatDetails = async (id) => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch(`${BACKEND_URL}/api/conversations/${id}`);
      if (!res.ok) throw new Error('Could not load conversation messages');
      const data = await res.json();
      setCurrentChat(data);
      setMessages(data.messages || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load conversation details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateChat = async () => {
    try {
      setError(null);
      const res = await fetch(`${BACKEND_URL}/api/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error('Could not create new chat session');
      const data = await res.json();
      
      // Update local lists
      setConversations(prev => [data, ...prev]);
      setCurrentChatId(data._id);
      setIsSidebarOpen(false); // Close sidebar drawer on mobile
    } catch (err) {
      console.error(err);
      setError('Failed to create a new chat.');
    }
  };

  const handleSendMessage = async (text) => {
    let chatId = currentChatId;
    
    // Auto-create chat if user sends a message on the splash landing page
    if (!chatId) {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`${BACKEND_URL}/api/conversations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        if (!res.ok) throw new Error('Could not create new chat session');
        const data = await res.json();
        chatId = data._id;
        setCurrentChatId(chatId);
        // Add to conversations list immediately
        setConversations(prev => [data, ...prev]);
      } catch (err) {
        console.error(err);
        setError('Failed to initialize chat before sending.');
        setIsLoading(false);
        return;
      }
    }

    // Optimistically update the UI with the user's message
    const tempUserMessage = {
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMessage]);
    setInputText('');
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`${BACKEND_URL}/api/conversations/${chatId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!res.ok) throw new Error('API communication error');
      const data = await res.json();

      // Replace messages with updated list from DB to ensure timestamps and ids are synced
      // If we got the new user and model messages back, let's append them
      setMessages(prev => {
        // Remove the temporary message to avoid duplicates, and append verified ones
        const listWithoutTemp = prev.slice(0, -1);
        return [...listWithoutTemp, data.userMessage, data.modelMessage];
      });

      // Refresh conversations list in sidebar to show updated titles/timestamps
      fetchConversations();
    } catch (err) {
      console.error(err);
      setError('Could not get response from AI. Check API key configurations.');
      // Remove the optimistic user message if we couldn't send it, or keep it but note error
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteChat = async (id) => {
    if (!window.confirm('Are you sure you want to delete this chat history?')) return;
    try {
      setError(null);
      const res = await fetch(`${BACKEND_URL}/api/conversations/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Could not delete chat');
      
      // Update states
      setConversations(prev => prev.filter(c => c._id !== id));
      if (currentChatId === id) {
        setCurrentChatId(null);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to delete conversation.');
    }
  };

  return (
    <ThemeProvider>
      <div className="app-container">
        <Sidebar
          conversations={conversations}
          currentChatId={currentChatId}
          onSelectChat={setCurrentChatId}
          onNewChat={handleCreateChat}
          onDeleteChat={handleDeleteChat}
          isOpen={isSidebarOpen}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          toggleFaq={() => setShowFaq(!showFaq)}
        />
        
        <div className="main-content-layout">
          <ChatWindow
            chat={currentChat}
            messages={messages}
            inputText={inputText}
            setInputText={setInputText}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            error={error}
            isSidebarOpen={isSidebarOpen}
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            toggleFaq={() => setShowFaq(!showFaq)}
            showFaq={showFaq}
          />
          
          {/* Sliding FAQ Right Drawer */}
          <div className={`faq-drawer ${showFaq ? 'open' : ''}`}>
            <button 
              className="faq-close-btn" 
              onClick={() => setShowFaq(false)}
              aria-label="Close FAQs"
            >
              <X size={20} />
            </button>
            <FaqAccordion />
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default App;
