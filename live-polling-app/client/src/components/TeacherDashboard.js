import React, { useState, useEffect } from 'react';
import { socket } from '../socket';
import ChatPopup from './ChatPopup'; // New component

function AskQuestionForm({ pollId, onQuestionAsked }) {
    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState(['', '']);
    const [timeLimit, setTimeLimit] = useState(60);
    const [correctOptionIndex, setCorrectOptionIndex] = useState(null);

    const handleOptionChange = (index, value) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const addOption = () => setOptions([...options, '']);
    
    const handleSubmit = (e) => {
        e.preventDefault();
        if (question.trim() && options.every(opt => opt.trim()) && correctOptionIndex !== null) {
            socket.emit('teacher:askQuestion', { pollId, question, options, timeLimit, correctOptionIndex });
            onQuestionAsked();
            setQuestion(''); setOptions(['', '']); setCorrectOptionIndex(null);
        } else {
            alert('Please fill out all fields and select a correct answer.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="poll-form">
            <h2>Ask a New Question</h2>
            <input type="text" placeholder="Enter your question" value={question} onChange={(e) => setQuestion(e.target.value)} required />
            <div className="options-editor">
                <p>Options:</p>
                {options.map((option, index) => (
                    <div key={index} className="option-input-group">
                        <input type="text" placeholder={`Option ${index + 1}`} value={option} onChange={(e) => handleOptionChange(index, e.target.value)} required />
                        <div className="correct-answer-selector"><label><input type="radio" name="correct-answer" checked={correctOptionIndex === index} onChange={() => setCorrectOptionIndex(index)} /> Correct</label></div>
                    </div>
                ))}
            </div>
            <button type="button" onClick={addOption} className="btn btn-secondary">Add Option</button>
            <label>Time Limit (seconds): <input type="number" value={timeLimit} onChange={(e) => setTimeLimit(parseInt(e.target.value, 10))} min="10" /></label>
            <button type="submit" className="btn btn-primary">Ask Question</button>
        </form>
    );
}

function PollHistoryModal({ questions, onClose }) {
    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Poll History</h2>
                <button onClick={onClose} className="btn-close-modal">X</button>
                <div className="history-list">
                    {questions.map((q, index) => (
                        <div key={index} className="history-item">
                            <h4>Q{index + 1}: {q.question}</h4>
                            <ul>{q.options.map((opt, i) => <li key={i} className={i === q.correctAnswerIndex ? 'correct' : ''}>{opt} ({q.results[i]}%)</li>)}</ul>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function TeacherDashboard() {
  const [pollId, setPollId] = useState(null);
  const [pollData, setPollData] = useState(null);
  const [showQuestionForm, setShowQuestionForm] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    socket.connect();
    socket.emit('teacher:createPoll');
    socket.on('pollCreated', ({ pollId }) => setPollId(pollId));
    socket.on('results:update', (data) => setPollData(data));
    return () => { socket.disconnect(); };
  }, []);

  const handleKickStudent = (studentId) => socket.emit('teacher:removeStudent', { pollId, studentId });

  if (!pollId) return <div className="container"><h1>Creating your poll...</h1></div>;

  const currentQuestion = pollData?.questions[pollData.currentQuestionIndex];

  return (
    <>
      <div className="container teacher-dashboard">
          <h2>Teacher Dashboard</h2>
          <p>Poll ID: <strong className="poll-id">{pollId}</strong></p>
          {pollData?.questions.length > 0 && <button onClick={() => setShowHistory(true)} className="btn btn-secondary">View Poll History</button>}
          <div className="dashboard-content">
              <div className="results-panel">
                  {currentQuestion ? (
                      <div className="live-results">
                          <h3>Live Results: {currentQuestion.question}</h3>
                          <p>Total Votes: {currentQuestion.totalVotes}</p>
                          <div className="results-bars">
                              {currentQuestion.options.map((option, index) => (
                                  <div key={index} className={`result-bar-container ${index === currentQuestion.correctAnswerIndex ? 'correct' : ''}`}>
                                      <div className="result-label">
                                          {option} ({currentQuestion.results[index]}%)
                                          {index === currentQuestion.correctAnswerIndex && <span className="correct-tag">Correct</span>}
                                      </div>
                                      <div className="result-bar"><div className="result-bar-fill" style={{ width: `${currentQuestion.results[index]}%` }}></div></div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  ) : <p>No question asked yet.</p>}
                  
                  {showQuestionForm && <AskQuestionForm pollId={pollId} onQuestionAsked={() => setShowQuestionForm(false)} />}
                  {!showQuestionForm && <button onClick={() => setShowQuestionForm(true)} className="btn btn-primary">Ask Another Question</button>}
              </div>
          </div>
      </div>
      <ChatPopup isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} pollId={pollId} students={pollData?.students || []} onKickStudent={handleKickStudent} isTeacher={true} />
      <button className="chat-fab" onClick={() => setIsChatOpen(true)}>💬</button>
      {showHistory && <PollHistoryModal questions={pollData.questions} onClose={() => setShowHistory(false)} />}
    </>
  );
}
export default TeacherDashboard;