import React, { useState, useEffect, useRef } from 'react';
import { socket } from '../socket';

function ChatPopup({ isOpen, onClose, pollId, students, onKickStudent, isTeacher }) {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'participants'
  const [message, setMessage] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const chatBodyRef = useRef(null);

  useEffect(() => {
    const handleChatUpdate = (newChat) => setChatLog(newChat);
    socket.on('chat:update', handleChatUpdate);
    return () => socket.off('chat:update', handleChatUpdate);
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom of chat
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [chatLog]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim()) {
      socket.emit('chat:sendMessage', { pollId, message });
      setMessage('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="chat-popup">
      <div className="chat-header">
        <div className="chat-tabs">
          <button className={activeTab === 'chat' ? 'active' : ''} onClick={() => setActiveTab('chat')}>Chat</button>
          <button className={activeTab === 'participants' ? 'active' : ''} onClick={() => setActiveTab('participants')}>Participants</button>
        </div>
        <button onClick={onClose} className="btn-close-chat">X</button>
      </div>
      <div className="chat-body" ref={chatBodyRef}>
        {activeTab === 'chat' ? (
          <div className="chat-messages">
            {chatLog.map((msg, index) => (
              <div key={index} className={`message ${msg.senderId === socket.id ? 'sent' : 'received'}`}>
                <span className="sender-name">{msg.senderName}</span>
                <p>{msg.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <ul className="participants-list">
            {students.map(student => (
              <li key={student.socketId}>
                <span>{student.name} {student.isTeacher ? '(Teacher)' : ''}</span>
                {isTeacher && !student.isTeacher && <button onClick={() => onKickStudent(student.socketId)} className="btn-kick">Kick</button>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {activeTab === 'chat' && (
        <form onSubmit={handleSendMessage} className="chat-input-form">
          <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message..." />
          <button type="submit">Send</button>
        </form>
      )}
    </div>
  );
}
export default ChatPopup;