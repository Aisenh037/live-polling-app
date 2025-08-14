import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { socket } from '../socket';
import ChatPopup from './ChatPopup';

function StudentPoll() {
  const { pollId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [name] = useState(location.state?.name || '');
  const [viewState, setViewState] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [answerResult, setAnswerResult] = useState(null);
  const [error, setError] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pollData, setPollData] = useState(null);

  useEffect(() => {
    if (!name) { navigate('/student'); return; }
    socket.connect();
    socket.emit('student:joinPoll', { pollId, name });

    const onNewQuestion = (data) => {
      setCurrentQuestion(data); setTimeLeft(data.timeLimit); setAnswerResult(null); setViewState('question');
    };
    const onAnswerResult = (data) => { setAnswerResult(data); setViewState('results'); };
    const onResultsUpdate = (data) => setPollData(data);

    socket.on('student:newQuestion', onNewQuestion);
    socket.on('student:answerResult', onAnswerResult);
    socket.on('results:update', onResultsUpdate);
    socket.on('student:kicked', () => setViewState('kicked'));
    socket.on('pollClosed', () => setError('The teacher has ended the poll.'));
    socket.on('error', (err) => setError(err.message));

    return () => {
      socket.off('student:newQuestion', onNewQuestion);
      socket.off('student:answerResult', onAnswerResult);
      socket.off('results:update', onResultsUpdate);
      socket.off('student:kicked');
      socket.off('pollClosed');
      socket.disconnect();
    };
  }, [pollId, name, navigate]);

  useEffect(() => {
    if (timeLeft > 0 && viewState === 'question') {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && viewState === 'question') {
      setAnswerResult({ question: currentQuestion.question, options: currentQuestion.options, correctAnswerIndex: -1, yourAnswerIndex: -1, results: [] });
      setViewState('results');
    }
  }, [timeLeft, viewState, currentQuestion]);

  const submitAnswer = (answerIndex) => {
    socket.emit('student:submitAnswer', { pollId, questionIndex: currentQuestion.questionIndex, answerIndex });
  };

  const renderContent = () => {
    if (error) return <div className="container"><h2>Error</h2><p>{error}</p></div>;
    if (viewState === 'kicked') return <div className="container"><h2>You've been kicked out!</h2><p>The teacher has removed you from the poll.</p></div>;
    if (viewState === 'waiting') return <div className="container"><h2>Welcome, {name}!</h2><p>Wait for the teacher to ask a question...</p></div>;
    if (viewState === 'question') {
      return (
        <div className="container">
          <h2>{currentQuestion.question}</h2>
          <p className="timer">Time Left: {timeLeft}s</p>
          <div className="options-grid">{currentQuestion.options.map((option, index) => <button key={index} onClick={() => submitAnswer(index)} className="btn option-btn">{option}</button>)}</div>
        </div>
      );
    }
    if (viewState === 'results' && answerResult) {
      return (
        <div className="container">
          <h3>{answerResult.yourAnswerIndex === -1 ? "Time's Up!" : "Thank you for voting!"}</h3>
          <p>Results for: {answerResult.question}</p>
          <div className="student-results">
            {answerResult.options.map((option, index) => {
              let className = 'result-option';
              if (index === answerResult.correctAnswerIndex) className += ' correct';
              else if (index === answerResult.yourAnswerIndex) className += ' incorrect';
              return <div key={index} className={className}>{option}<span>{answerResult.results[index]}%</span></div>;
            })}
          </div>
          <p>Waiting for the teacher to ask the next question...</p>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      {renderContent()}
      <ChatPopup isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} pollId={pollId} students={pollData?.students || []} isTeacher={false} />
      <button className="chat-fab" onClick={() => setIsChatOpen(true)}>💬</button>
    </>
  );
}
export default StudentPoll;