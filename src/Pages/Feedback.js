import React, { useState, useEffect, useRef } from 'react';


// Embedded CSS styles for the chatbot UI
const style = document.createElement('style');
style.innerHTML = `
.chatbot-container {
  width: 400px;
  max-width: 100%;
  height: 600px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  margin: 40px auto 0 auto; /* Added top margin */
}
.chatbot-header {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  padding: 20px;
  text-align: center;
}
.chatbot-title {
  font-size: 1.4em;
  font-weight: 600;
}
.chatbot-status {
  font-size: 0.9em;
  opacity: 0.9;
}
.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f8f9fa;
}
.message {
  margin-bottom: 15px;
  display: flex;
}
.message.user {
  justify-content: flex-end;
}
.message-bubble {
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 18px;
  word-wrap: break-word;
}
.message.user .message-bubble {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 5px;
}
.message.bot .message-bubble {
  background: white;
  color: #333;
  border: 1px solid #e0e0e0;
  border-bottom-left-radius: 5px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}
.emotion-indicator {
  font-size: 1.2em;
  margin-right: 8px;
}
.chat-input-container {
  padding: 20px;
  background: white;
  border-top: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.chat-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 25px;
  outline: none;
  font-size: 1em;
}
.send-button {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  border: none;
  width: 45px;
  height: 45px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2em;
}
.typing-indicator {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}
.typing-dots {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  background: white;
  border-radius: 18px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}
.typing-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #999;
  animation: typingDot 1.4s infinite ease-in-out;
}
.typing-dot:nth-child(1) { animation-delay: -0.32s; }
.typing-dot:nth-child(2) { animation-delay: -0.16s; }
@keyframes typingDot {
  0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}`;
document.head.appendChild(style);

// Rest of your component code follows...

const emotionKeywords = {
  happy: {
    keywords: ["happy", "joy", "glad", "excited", "great"],
    emoji: "😊",
    responses: [
      "That's wonderful to hear!",
      "I'm glad you're feeling happy!",
      "Awesome! Keep up the good vibes."
    ]
  },
  sad: {
    keywords: ["sad", "unhappy", "down", "depressed", "cry"],
    emoji: "😢",
    responses: [
      "I'm sorry you're feeling that way.",
      "I'm here for you.",
      "It’s okay to feel sad sometimes."
    ]
  },
  angry: {
    keywords: ["angry", "mad", "furious", "annoyed"],
    emoji: "😠",
    responses: [
      "That sounds frustrating.",
      "I get why you'd be upset.",
      "Do you want to talk more about it?"
    ]
  }
};

const defaultResponses = [
  "I'm listening. Tell me more.",
  "How does that make you feel?",
  "Thanks for sharing with me."
];

function HearMeOutChatbot() {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I'm HearMeOut, your emotional AI assistant. I can understand how you're feeling and provide supportive responses. How are you doing today?",
      emoji: "😊"
    }
  ]);

  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const detectEmotion = (text) => {
    const lowerText = text.toLowerCase();
    let detected = null;
    let maxMatches = 0;

    Object.entries(emotionKeywords).forEach(([emotion, data]) => {
      const matches = data.keywords.filter(keyword => lowerText.includes(keyword)).length;
      if (matches > maxMatches) {
        detected = emotion;
        maxMatches = matches;
      }
    });

    return detected;
  };

  const getResponse = (emotion) => {
    if (emotion && emotionKeywords[emotion]) {
      const responses = emotionKeywords[emotion].responses;
      const emoji = emotionKeywords[emotion].emoji;
      const reply = responses[Math.floor(Math.random() * responses.length)];
      return { text: reply, emoji };
    } else {
      return {
        text: defaultResponses[Math.floor(Math.random() * defaultResponses.length)],
        emoji: '🤖'
      };
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setTyping(true);

    const emotion = detectEmotion(input);
    const botReply = getResponse(emotion);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: botReply.text, emoji: botReply.emoji }
      ]);
      setTyping(false);
    }, 1200);
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <div className="chatbot-title">HearMeOut</div>
        <div className="chatbot-status">AI Emotional Assistant</div>
      </div>
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.sender}`}>
            <div className="message-bubble">
              {msg.sender === 'bot' && msg.emoji && (
                <span className="emotion-indicator">{msg.emoji}</span>
              )}
              {msg.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef}></div>
      </div>
      <div className="chat-input-container">
        <input
          className="chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        />
        <button className="send-button" onClick={handleSend}>➤</button>
      </div>
    </div>
  );
}

export default HearMeOutChatbot;
