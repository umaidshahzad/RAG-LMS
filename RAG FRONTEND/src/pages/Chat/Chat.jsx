import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDocuments } from '../../context/DocumentContext';
import api from '../../services/api';
import { Skeleton } from '../../components/Loader/Loader';
import './Chat.css';

const Chat = () => {
  const { documentId } = useParams();
  const { documents } = useDocuments();
  
  const currentDoc = documents.find(d => d._id === documentId);
  const docName = currentDoc ? currentDoc.doc_name : 'Document';

  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const chatBottomRef = useRef(null);
  const textareaRef = useRef(null);

  const [activeTab, setActiveTab] = useState('summary');
  
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const [mcqs, setMcqs] = useState(null);
  const [mcqsLoading, setMcqsLoading] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [showMcqResults, setShowMcqResults] = useState(false);

  const [flashcards, setFlashcards] = useState(null);
  const [flashcardsLoading, setFlashcardsLoading] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Slides and Lecture Voice state
  const [slides, setSlides] = useState(null);
  const [slidesLoading, setSlidesLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showNarration, setShowNarration] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false); // Controls Voice slideshow playback

  const [errorMsg, setErrorMsg] = useState('');

  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, chatLoading]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = '44px';
      const scrollHeight = textarea.scrollHeight;
      if (scrollHeight > 44) {
        textarea.style.height = `${Math.min(scrollHeight, 120)}px`;
      }
    }
  }, [inputMsg]);

  // Cleanup speech when switching workspace tabs
  useEffect(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }, [activeTab]);

  // Initialize and Reset Document Workspace
  useEffect(() => {
    // Terminate voice output if user switches active document workspace
    window.speechSynthesis.cancel();
    setIsPlaying(false);

    setMessages([]);
    setSummary(null);
    setMcqs(null);
    setSelectedOptions({});
    setShowMcqResults(false);
    setFlashcards(null);
    setCurrentCard(0);
    setCardFlipped(false);
    setSlides(null);
    setCurrentSlide(0);
    setShowNarration(false);
    setErrorMsg('');
    setActiveTab('summary');
    
    const fetchChatHistory = async () => {
      setHistoryLoading(true);
      try {
        const response = await api.get(`/chat/history/${documentId}`);
        if (response.data?.success) {
          const loadedMessages = response.data.history.map(chat => ({
            id: chat._id,
            question: chat.question,
            answer: chat.answer,
            createdAt: chat.createdAt
          }));
          setMessages(loadedMessages);
        }
      } catch (error) {
        console.error('Failed to load history:', error);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchChatHistory();
  }, [documentId]);

  // Synchronized Slide Narration Speech Controller
  useEffect(() => {
    const synth = window.speechSynthesis;

    if (isPlaying && slides && slides.length > 0) {
      synth.cancel(); // Terminate existing speech before starting new sentence

      const currentScript = slides[currentSlide]?.narratorScript;
      if (currentScript) {
        const utterance = new SpeechSynthesisUtterance(currentScript);
        utterance.rate = 1.0; // Playback speed adjustment

        // Handler: Auto-progress slides when speech finishes
        utterance.onend = () => {
          if (currentSlide < slides.length - 1) {
            setCurrentSlide((prev) => prev + 1);
          } else {
            setIsPlaying(false); // End of slide presentation
          }
        };

        utterance.onerror = (err) => {
          console.error("Speech synthesis error occurred:", err);
          setIsPlaying(false);
        };

        synth.speak(utterance);
      }
    } else {
      synth.cancel(); // Stop talking if paused
    }

    // Cleanup: Stop narration when unmounting the component
    return () => {
      synth.cancel();
    };
  }, [isPlaying, currentSlide, slides]);

  const fetchSummary = async () => {
    setSummaryLoading(true);
    setErrorMsg('');
    try {
      const response = await api.post('/study/summary', { documentId });
      if (response.data?.success) {
        setSummary(response.data.summary);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to generate summary bullet points.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const fetchMCQs = async () => {
    setMcqsLoading(true);
    setErrorMsg('');
    setShowMcqResults(false);
    setSelectedOptions({});
    try {
      const response = await api.post('/study/mcqs', { documentId });
      if (response.data?.success) {
        setMcqs(response.data.mcqs);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to generate Multiple Choice Questions.');
    } finally {
      setMcqsLoading(false);
    }
  };

  const fetchFlashcards = async () => {
    setFlashcardsLoading(true);
    setErrorMsg('');
    setCurrentCard(0);
    setCardFlipped(false);
    try {
      const response = await api.post('/study/flashcards', { documentId });
      if (response.data?.success) {
        setFlashcards(response.data.flashcards);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to generate study flashcards.');
    } finally {
      setFlashcardsLoading(false);
    }
  };

  const fetchSlides = async () => {
    setSlidesLoading(true);
    setErrorMsg('');
    setCurrentSlide(0);
    setShowNarration(false);
    setIsPlaying(false);
    window.speechSynthesis.cancel();
    try {
      const response = await api.post('/study/slides', { documentId });
      if (response.data?.success) {
        setSlides(response.data.slides);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to generate university slides.');
    } finally {
      setSlidesLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const questionText = inputMsg;
    setInputMsg('');
    setErrorMsg('');
    setChatLoading(true);

    const tempMessage = {
      id: Date.now().toString(),
      question: questionText,
      answer: null
    };
    setMessages((prev) => [...prev, tempMessage]);

    try {
      const response = await api.post('/chat/ask', {
        documentId,
        question: questionText
      });

      if (response.data?.success) {
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === tempMessage.id
              ? { ...msg, id: response.data.chatId, answer: response.data.answer }
              : msg
          )
        );
      }
    } catch (error) {
      console.error('Chat error:', error);
      setErrorMsg(error.cleanMessage || 'Failed to communicate with AI tutor.');
      setMessages((prev) => prev.filter((msg) => msg.id !== tempMessage.id));
    } finally {
      setChatLoading(false);
    }
  };

  const handleCopyCode = (text) => {
    navigator.clipboard.writeText(text);
    alert('Code snippet copied to clipboard!');
  };

  const parseMessage = (text) => {
    if (!text) return null;

    const codeRegex = /```(\w*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.slice(lastIndex, match.index)
        });
      }

      parts.push({
        type: 'code',
        language: match[1] || 'code',
        content: match[2]
      });

      lastIndex = codeRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.slice(lastIndex)
      });
    }

    return parts.map((part, index) => {
      if (part.type === 'code') {
        return (
          <div key={index} className="code-block-container">
            <div className="code-block-header">
              <span>{part.language.toUpperCase()}</span>
              <button 
                type="button" 
                className="btn-copy-code"
                onClick={() => handleCopyCode(part.content)}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m-6 4h10m-5-5h5M11 7H8v1h3v-1z" />
                </svg>
                Copy
              </button>
            </div>
            <pre><code>{part.content}</code></pre>
          </div>
        );
      }

      return (
        <span key={index} style={{ whiteSpace: 'pre-wrap' }}>
          {part.content}
        </span>
      );
    });
  };

  const handleMCQOptionSelect = (qIdx, option) => {
    if (showMcqResults) return;
    setSelectedOptions((prev) => ({
      ...prev,
      [qIdx]: option
    }));
  };

  const getMCQScore = () => {
    if (!mcqs) return 0;
    let score = 0;
    mcqs.forEach((q, idx) => {
      if (selectedOptions[idx] === q.correctAnswer) {
        score++;
      }
    });
    return score;
  };

  return (
    <div className="chat-page-container">
      <section className="study-panel glass">
        <div className="study-tabs-header">
          <button 
            className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
            onClick={() => setActiveTab('summary')}
          >
            Summary
          </button>
          <button 
            className={`tab-btn ${activeTab === 'mcqs' ? 'active' : ''}`}
            onClick={() => setActiveTab('mcqs')}
          >
            MCQ Test
          </button>
          <button 
            className={`tab-btn ${activeTab === 'flashcards' ? 'active' : ''}`}
            onClick={() => setActiveTab('flashcards')}
          >
            Flashcards
          </button>
          <button 
            className={`tab-btn ${activeTab === 'slides' ? 'active' : ''}`}
            onClick={() => setActiveTab('slides')}
          >
            Lecture Outline
          </button>
        </div>

        <div className="study-tabs-content">
          {errorMsg && activeTab !== 'chat' && (
            <div className="toast-message error" style={{ marginBottom: '20px' }}>{errorMsg}</div>
          )}

          {activeTab === 'summary' && (
            <div className="summary-wrapper">
              {summaryLoading ? (
                <Skeleton height="50px" count={5} borderRadius="10px" />
              ) : summary ? (
                <div className="summary-list">
                  {summary.map((point, index) => (
                    <div key={index} className="summary-bullet">
                      <div className="summary-bullet-number">{index + 1}</div>
                      <div>{point}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="study-action-trigger-card">
                  <svg className="study-action-trigger-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3>Document Summary</h3>
                  <p>Synthesize the document into key educational points.</p>
                  <button className="btn-primary" onClick={fetchSummary}>Generate Summary</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'mcqs' && (
            <div className="mcq-wrapper">
              {mcqsLoading ? (
                <Skeleton height="120px" count={3} borderRadius="14px" />
              ) : mcqs ? (
                <div className="mcq-container">
                  {mcqs.map((q, idx) => (
                    <div key={idx} className="mcq-question-card">
                      <h4>Q{idx + 1}: {q.question}</h4>
                      
                      <div className="mcq-options-list">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = selectedOptions[idx] === opt;
                          const isCorrect = opt === q.correctAnswer;
                          
                          let btnClass = "";
                          if (showMcqResults) {
                            if (isCorrect) btnClass = "correct";
                            else if (isSelected) btnClass = "incorrect";
                          } else if (isSelected) {
                            btnClass = "selected";
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              className={`mcq-option-btn ${btnClass}`}
                              onClick={() => handleMCQOptionSelect(idx, opt)}
                              disabled={showMcqResults}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
                    {!showMcqResults ? (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => setShowMcqResults(true)}
                        disabled={Object.keys(selectedOptions).length < mcqs.length}
                        style={{ flex: 1 }}
                      >
                        Submit Answers
                      </button>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '16px' }}>
                        <div style={{ textAlign: 'center', fontSize: '18px', fontWeight: 700, padding: '10px', background: 'var(--accent-glow)', borderRadius: '8px' }}>
                          Score: <span className="gradient-text">{getMCQScore()} / {mcqs.length}</span>
                        </div>
                        <button type="button" className="btn-primary glass" onClick={fetchMCQs}>
                          Generate New Questions
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="study-action-trigger-card">
                  <svg className="study-action-trigger-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <h3>MCQ Practice Test</h3>
                  <p>Generate exactly 5 custom multiple choice questions to practice and evaluate your learning.</p>
                  <button className="btn-primary" onClick={fetchMCQs}>Generate MCQs</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'flashcards' && (
            <div className="flashcards-wrapper">
              {flashcardsLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                  <Skeleton height="260px" width="400px" borderRadius="20px" />
                </div>
              ) : flashcards ? (
                <div className="flashcards-panel-wrapper">
                  <div 
                    className={`flashcard-deck ${cardFlipped ? 'flipped' : ''}`}
                    onClick={() => setCardFlipped(!cardFlipped)}
                  >
                    <div className="flashcard-inner">
                      <div className="flashcard-front">
                        <div className="flashcard-badge">Front Side</div>
                        <h3>{flashcards[currentCard]?.front}</h3>
                        <div className="flashcard-hint">Click card to reveal answer</div>
                      </div>
                      <div className="flashcard-back">
                        <div className="flashcard-badge">Back Side</div>
                        <p>{flashcards[currentCard]?.back}</p>
                        <div className="flashcard-hint">Click card to show question</div>
                      </div>
                    </div>
                  </div>

                  <div className="flashcard-nav-controls">
                    <button
                      className="btn-icon-action glass"
                      disabled={currentCard === 0}
                      onClick={() => {
                        setCardFlipped(false);
                        setTimeout(() => setCurrentCard(c => c - 1), 150);
                      }}
                      style={{ padding: '12px 18px', border: '1px solid var(--card-border)' }}
                    >
                      &larr; Prev
                    </button>
                    <span>{currentCard + 1} of {flashcards.length}</span>
                    <button
                      className="btn-icon-action glass"
                      disabled={currentCard === flashcards.length - 1}
                      onClick={() => {
                        setCardFlipped(false);
                        setTimeout(() => setCurrentCard(c => c + 1), 150);
                      }}
                      style={{ padding: '12px 18px', border: '1px solid var(--card-border)' }}
                    >
                      Next &rarr;
                    </button>
                  </div>

                  <button 
                    type="button" 
                    className="btn-primary glass" 
                    onClick={fetchFlashcards}
                    style={{ marginTop: '10px' }}
                  >
                    Generate New Flashcards
                  </button>
                </div>
              ) : (
                <div className="study-action-trigger-card">
                  <svg className="study-action-trigger-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                  <h3>Active Recall Flashcards</h3>
                  <p>Convert vocabularies, definitions, and equations into 5 flashcards to train your recall memory.</p>
                  <button className="btn-primary" onClick={fetchFlashcards}>Generate Flashcards</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'slides' && (
            <div className="slides-wrapper">
              {slidesLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <Skeleton height="200px" borderRadius="20px" />
                </div>
              ) : slides ? (
                <div className="slides-panel-wrapper">
                  <div className="slide-presenter">
                    <div className="slide-header">
                      <span className="slide-logo">LMS RAG LECTURE</span>
                      <span className="slide-number-badge">Slide {slides[currentSlide]?.slideNumber} of {slides.length}</span>
                    </div>

                    <div className="slide-body">
                      <h3>{slides[currentSlide]?.title}</h3>
                      <ul className="slide-bullets">
                        {slides[currentSlide]?.bullets.map((b, idx) => (
                          <li key={idx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                    <div className="flashcard-nav-controls" style={{ flex: 1, justifyContent: 'flex-start', margin: 0 }}>
                      <button
                        className="btn-icon-action glass"
                        disabled={currentSlide === 0}
                        onClick={() => {
                          setCurrentSlide(s => s - 1);
                          setShowNarration(false);
                        }}
                        style={{ padding: '10px 16px', border: '1px solid var(--card-border)' }}
                      >
                        &larr; Prev
                      </button>

                      {/* Dynamic Play / Pause narration button */}
                      <button
                        type="button"
                        className={`btn-primary ${isPlaying ? 'active' : ''}`}
                        onClick={() => setIsPlaying(!isPlaying)}
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px', 
                          padding: '10px 16px',
                          fontSize: '14px',
                          fontWeight: 600,
                          background: isPlaying ? 'var(--danger-color)' : 'var(--accent-color)'
                        }}
                      >
                        {isPlaying ? (
                          <>
                            <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                            </svg>
                            Pause Voice
                          </>
                        ) : (
                          <>
                            <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z"/>
                            </svg>
                            Play Voice Lecture
                          </>
                        )}
                      </button>

                      <button
                        className="btn-icon-action glass"
                        disabled={currentSlide === slides.length - 1}
                        onClick={() => {
                          setCurrentSlide(s => s + 1);
                          setShowNarration(false);
                        }}
                        style={{ padding: '10px 16px', border: '1px solid var(--card-border)' }}
                      >
                        Next &rarr;
                      </button>
                    </div>

                    <button 
                      type="button" 
                      className="btn-primary glass" 
                      onClick={fetchSlides}
                      style={{ padding: '10px 16px', fontSize: '14px' }}
                    >
                      Re-generate Outline
                    </button>
                  </div>

                  <div className="slide-narration-drawer glass">
                    <div 
                      className="slide-narration-header" 
                      onClick={() => setShowNarration(!showNarration)}
                    >
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                      <span>Show Narrator Spoken Script</span>
                      <span style={{ marginLeft: 'auto' }}>{showNarration ? '▲' : '▼'}</span>
                    </div>

                    {showNarration && (
                      <div className="slide-narration-body">
                        {slides[currentSlide]?.narratorScript}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="study-action-trigger-card">
                  <svg className="study-action-trigger-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <h3>Lecture Outlines & Slides</h3>
                  <p>Convert your textbook document into exactly 5 lecture slides structured with bullet points and speaking scripts.</p>
                  <button className="btn-primary" onClick={fetchSlides}>Generate Lecture Slides</button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="chat-panel">
        <div className="chat-header-bar glass">
          <div className="chat-header-info">
            <span className="chat-header-doc-name">{docName}</span>
            <span className="chat-header-sub">
              <span className="chat-header-dot"></span>
              AI Academic Tutor Online
            </span>
          </div>
          
          <Link to="/dashboard" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Exit Study Room
          </Link>
        </div>

        <div className="chat-messages-thread">
          {historyLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <Skeleton height="60px" borderRadius="10px" count={4} />
            </div>
          ) : messages.length === 0 ? (
            <div className="chat-empty-room">
              <div className="chat-empty-logo">🧙‍♂️</div>
              <h2>Start Your RAG Chat Session</h2>
              <p>Ask a question about the document context below. Gemini will answer using the vector database information.</p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <React.Fragment key={msg.id || index}>
                <div className="chat-message-row user">
                  <div className="chat-message-avatar">U</div>
                  <div className="chat-message-bubble">
                    {msg.question}
                  </div>
                </div>

                {msg.answer && (
                  <div className="chat-message-row ai">
                    <div className="chat-message-avatar">AI</div>
                    <div className="chat-message-bubble">
                      {parseMessage(msg.answer)}
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))
          )}

          {chatLoading && (
            <div className="chat-message-row ai">
              <div className="chat-message-avatar">AI</div>
              <div className="chat-message-bubble">
                <div className="ai-typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={chatBottomRef} />
        </div>

        <div className="chat-input-bar-footer glass">
          <form onSubmit={handleSendMessage} className="chat-input-form">
            <textarea
              ref={textareaRef}
              className="chat-textarea"
              placeholder="Ask a question about this document... (Enter to send, Shift+Enter for new line)"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
              rows={1}
              disabled={chatLoading}
            />
            <button 
              type="submit" 
              className="btn-send-message" 
              disabled={!inputMsg.trim() || chatLoading}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
          <div className="chat-input-hint">
            Gemini Flash reads local vector slices and responds directly.
          </div>
        </div>
      </section>
    </div>
  );
};

export default Chat;