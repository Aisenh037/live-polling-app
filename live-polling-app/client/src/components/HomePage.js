import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function HomePage() {
  const [selectedRole, setSelectedRole] = useState('student');
  const navigate = useNavigate();

  const handleContinue = () => {
    if (selectedRole === 'teacher') {
      navigate('/teacher');
    } else {
      navigate('/student');
    }
  };

  return (
    <div className="container home-container">
      <div className="logo-tag">Intervue Poll</div>
      <h1>Welcome to the Live Polling System</h1>
      <p className="subtitle">Please select the role that best describes you to begin using the live polling system</p>
      <div className="role-selection">
        <div 
          className={`role-box ${selectedRole === 'student' ? 'selected' : ''}`}
          onClick={() => setSelectedRole('student')}
        >
          <h3>I'm a Student</h3>
          <p>Participate in live polls and see how your responses compare with your classmates.</p>
        </div>
        <div 
          className={`role-box ${selectedRole === 'teacher' ? 'selected' : ''}`}
          onClick={() => setSelectedRole('teacher')}
        >
          <h3>I'm a Teacher</h3>
          <p>Create and manage polls, ask questions, and monitor student responses in real-time.</p>
        </div>
      </div>
      <button onClick={handleContinue} className="btn btn-primary">Continue</button>
    </div>
  );
}

export default HomePage;
