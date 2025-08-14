import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/HomePage';
import TeacherDashboard from './components/TeacherDashboard';
import StudentJoin from './components/StudentJoin';
import StudentPoll from './components/StudentPoll';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/student" element={<StudentJoin />} />
          <Route path="/poll/:pollId" element={<StudentPoll />} />
        </Routes>
      </div>
    </Router>
  );
}
export default App;