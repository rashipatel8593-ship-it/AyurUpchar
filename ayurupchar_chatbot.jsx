import React, { useState, useRef, useEffect } from 'react';

const AyurupcharChatbot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: "Namaste! 🙏 Welcome to Ayurupchar - Your Ayurvedic Health Guide. Please describe your symptoms or health concerns, and I'll help predict potential conditions and recommend personalized Ayurvedic treatments including diet, yoga, and severity assessment.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: input,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [
            {
              role: 'user',
              content: `You are an expert Ayurvedic health advisor. Based on the following symptoms, provide:

1. **Disease Prediction**: List 2-3 possible conditions in Ayurveda (mention both Sanskrit and English names)
2. **Severity**: Rate the severity (Mild/Moderate/Severe)
3. **Root Cause (Dosha Imbalance)**: Which dosha is imbalanced (Vata, Pitta, or Kapha)
4. **Diet Recommendations**: 5-6 specific foods to eat and avoid
5. **Yoga Asanas**: 3-4 recommended yoga poses with brief descriptions
6. **Lifestyle Tips**: 2-3 Ayurvedic lifestyle recommendations
7. **When to See a Doctor**: Important warning signs to seek professional help

User's Symptoms: "${input}"

Please provide a comprehensive, well-organized response using clear formatting and bullet points.`
            }
          ]
        })
      });

      const data = await response.json();
      const botResponse = data.content[0].text;

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: botResponse,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: '⚠️ Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Lora:wght@400;500&display=swap');
        
        * {
          box-sizing: border-box;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .message {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>

      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>
            <span style={styles.logoText}>🌿</span>
            <h1 style={styles.title}>Ayurupchar</h1>
          </div>
          <p style={styles.subtitle}>Ayurvedic Health Intelligence</p>
        </div>
        <div style={styles.headerDecoration}></div>
      </div>

      <div style={styles.chatContainer}>
        <div style={styles.messagesWrapper}>
          {messages.map((msg) => (
            <div key={msg.id} className="message" style={{
              ...styles.messageRow,
              justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start'
            }}>
              <div style={{
                ...styles.message,
                ...(msg.type === 'user' ? styles.userMessage : styles.botMessage),
                maxWidth: '85%'
              }}>
                <p style={styles.messageText}>{msg.text}</p>
                <span style={styles.timestamp}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          {loading && (
            <div style={{...styles.messageRow, justifyContent: 'flex-start'}}>
              <div style={{...styles.message, ...styles.botMessage, maxWidth: '85%'}}>
                <div style={styles.loadingDots}>
                  <span style={styles.dot}></span>
                  <span style={styles.dot}></span>
                  <span style={styles.dot}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <form onSubmit={sendMessage} style={styles.formContainer}>
        <div style={styles.inputWrapper}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your symptoms or health concerns..."
            style={styles.input}
            disabled={loading}
          />
          <button
            type="submit"
            style={{...styles.button, opacity: loading ? 0.6 : 1}}
            disabled={loading}
          >
            {loading ? '⏳' : '✉️'}
          </button>
        </div>
        <p style={styles.disclaimer}>
          ⚠️ This tool provides Ayurvedic insights for educational purposes. Always consult qualified healthcare professionals for medical diagnosis and treatment.
        </p>
      </form>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#faf5f0',
    fontFamily: "'Lora', serif",
    overflow: 'hidden'
  },
  header: {
    background: 'linear-gradient(135deg, #d4a574 0%, #c17a4a 100%)',
    padding: '24px 32px',
    boxShadow: '0 4px 12px rgba(139, 90, 43, 0.15)',
    position: 'relative',
    overflow: 'hidden'
  },
  headerDecoration: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '200px',
    height: '200px',
    background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
    borderRadius: '50%',
    transform: 'translate(50px, -50px)'
  },
  headerContent: {
    position: 'relative',
    zIndex: 1
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px'
  },
  logoText: {
    fontSize: '32px',
    display: 'inline-block'
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '32px',
    fontWeight: '700',
    color: 'white',
    margin: 0,
    letterSpacing: '1px'
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: '13px',
    margin: '0',
    letterSpacing: '0.5px',
    fontWeight: '500'
  },
  chatContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px 32px',
    display: 'flex',
    flexDirection: 'column'
  },
  messagesWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  messageRow: {
    display: 'flex',
    marginBottom: '4px'
  },
  message: {
    padding: '14px 18px',
    borderRadius: '14px',
    wordWrap: 'break-word',
    whiteSpace: 'pre-wrap'
  },
  userMessage: {
    backgroundColor: '#d4a574',
    color: 'white',
    borderBottomRightRadius: '4px',
    boxShadow: '0 2px 8px rgba(139, 90, 43, 0.2)'
  },
  botMessage: {
    backgroundColor: 'white',
    color: '#2d2d2d',
    borderBottomLeftRadius: '4px',
    border: '1px solid #e8dcc8',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    lineHeight: '1.6'
  },
  messageText: {
    margin: 0,
    fontSize: '14px',
    letterSpacing: '0.3px'
  },
  timestamp: {
    fontSize: '11px',
    opacity: 0.6,
    marginTop: '6px',
    display: 'inline-block'
  },
  loadingDots: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
    height: '20px'
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#d4a574',
    animation: 'bounce 1.4s infinite',
    display: 'inline-block'
  },
  formContainer: {
    padding: '20px 32px 24px',
    backgroundColor: 'white',
    borderTop: '1px solid #e8dcc8',
    boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.05)'
  },
  inputWrapper: {
    display: 'flex',
    gap: '12px',
    marginBottom: '12px'
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    border: '2px solid #e8dcc8',
    borderRadius: '24px',
    fontSize: '14px',
    fontFamily: "'Lora', serif",
    backgroundColor: '#faf5f0',
    color: '#2d2d2d',
    transition: 'all 0.3s ease',
    outline: 'none'
  },
  button: {
    padding: '12px 20px',
    backgroundColor: '#d4a574',
    border: 'none',
    borderRadius: '24px',
    fontSize: '16px',
    cursor: 'pointer',
    color: 'white',
    fontWeight: '500',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(139, 90, 43, 0.2)',
    ':hover': {
      backgroundColor: '#c17a4a'
    }
  },
  disclaimer: {
    fontSize: '12px',
    color: '#666',
    margin: '0',
    fontStyle: 'italic',
    lineHeight: '1.4'
  }
};

export default AyurupcharChatbot;
