import React, { useState, useEffect } from 'react';
import { ChevronDown, Search, HelpCircle } from 'lucide-react';

const FaqAccordion = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await fetch(`${backendUrl}/api/faq`);
        if (!response.ok) {
          throw new Error('Failed to load FAQs');
        }
        const data = await response.json();
        setFaqs(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFaqs();
  }, []);

  const toggleAccordion = (id) => {
    setOpenId(openId === id ? null : id);
  };

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="faq-container">
      <div className="faq-header">
        <HelpCircle className="faq-icon" size={24} />
        <h2>Frequently Asked Questions</h2>
      </div>

      <div className="search-bar-container">
        <Search className="search-icon" size={18} />
        <input
          type="text"
          placeholder="Search FAQs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="faq-search-input"
        />
      </div>

      {loading && <p className="faq-loading">Loading FAQs...</p>}
      {error && <p className="faq-error">Error: {error}</p>}
      
      {!loading && !error && filteredFaqs.length === 0 && (
        <p className="faq-no-results">No matches found for "{searchQuery}"</p>
      )}

      <div className="faq-list">
        {filteredFaqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div 
              key={faq.id} 
              className={`faq-item ${isOpen ? 'active' : ''}`}
            >
              <button 
                className="faq-question-btn" 
                onClick={() => toggleAccordion(faq.id)}
                aria-expanded={isOpen}
              >
                <span>{faq.question}</span>
                <ChevronDown 
                  className={`chevron-icon ${isOpen ? 'rotate' : ''}`} 
                  size={18} 
                />
              </button>
              <div className="faq-answer-wrapper" style={{ maxHeight: isOpen ? '250px' : '0' }}>
                <div className="faq-answer-content">
                  <p>{faq.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FaqAccordion;
