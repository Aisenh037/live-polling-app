import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function StudentJoin() {
  const [name, setName] = useState('');
  const [pollId, setPollId] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim() && pollId.trim()) {
      navigate(`/poll/${pollId.trim()}`, { state: { name: name.trim() } });
    }
  };

  return (
    <div className="container">
      <h2>Join a Live Poll</h2>
      <p className="subtitle">Enter your name and the Poll ID provided by your teacher.</p>
      <form onSubmit={handleSubmit} className="poll-form centered-form">
        <input type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="text" placeholder="Poll ID" value={pollId} onChange={(e) => setPollId(e.target.value)} required />
        <button type="submit" className="btn btn-primary">Join Poll</button>
      </form>
    </div>
  );
}

export default StudentJoin;