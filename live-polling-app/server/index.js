const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const polls = {};

io.on('connection', (socket) => {
  console.log(`User Connected: ${socket.id}`);

  socket.on('teacher:createPoll', () => {
    const pollId = `poll-${Math.random().toString(36).substr(2, 6)}`;
    polls[pollId] = {
      id: pollId,
      teacherSocketId: socket.id,
      questions: [],
      students: {},
      chat: [], // Array to store chat messages
      currentQuestionIndex: -1,
    };
    socket.join(pollId);
    socket.emit('pollCreated', { pollId });
  });

  socket.on('teacher:askQuestion', (data) => {
    const { pollId, question, options, timeLimit, correctOptionIndex } = data;
    const poll = polls[pollId];
    if (poll && poll.teacherSocketId === socket.id) {
      const newQuestion = {
        text: question,
        options: options,
        timeLimit: timeLimit || 60,
        correctOptionIndex: correctOptionIndex,
        answers: {},
      };
      poll.questions.push(newQuestion);
      poll.currentQuestionIndex = poll.questions.length - 1;
      io.to(pollId).emit('student:newQuestion', {
        question: newQuestion.text,
        options: newQuestion.options,
        timeLimit: newQuestion.timeLimit,
        questionIndex: poll.currentQuestionIndex
      });
      io.to(poll.teacherSocketId).emit('results:update', calculateResults(pollId));
    }
  });
  
  socket.on('teacher:removeStudent', (data) => {
    const { pollId, studentId } = data;
    const poll = polls[pollId];
    if (poll && poll.teacherSocketId === socket.id && poll.students[studentId]) {
      io.to(studentId).emit('student:kicked');
      const studentSocket = io.sockets.sockets.get(studentId);
      if (studentSocket) {
        studentSocket.leave(pollId);
        studentSocket.disconnect(true);
      }
      delete poll.students[studentId];
      if (poll.currentQuestionIndex > -1) {
        delete poll.questions[poll.currentQuestionIndex].answers[studentId];
      }
      io.to(poll.teacherSocketId).emit('results:update', calculateResults(pollId));
    }
  });

  socket.on('student:joinPoll', (data) => {
    const { pollId, name } = data;
    const poll = polls[pollId];
    if (poll) {
      socket.join(pollId);
      poll.students[socket.id] = { name, socketId: socket.id, isTeacher: false };
      
      // Add teacher to the student list for chat purposes
      if (!poll.students[poll.teacherSocketId]) {
          const teacherSocket = io.sockets.sockets.get(poll.teacherSocketId);
          if (teacherSocket) {
             polls[pollId].students[poll.teacherSocketId] = { name: 'Teacher', socketId: poll.teacherSocketId, isTeacher: true };
          }
      }

      socket.emit('pollJoined', { pollId, studentName: name });
      if (poll.currentQuestionIndex > -1) {
        const q = poll.questions[poll.currentQuestionIndex];
        socket.emit('student:newQuestion', { question: q.text, options: q.options, timeLimit: q.timeLimit, questionIndex: poll.currentQuestionIndex });
      }
      io.to(pollId).emit('results:update', calculateResults(pollId));
      io.to(pollId).emit('chat:update', poll.chat);
    } else {
      socket.emit('error', { message: 'Poll not found.' });
    }
  });

  socket.on('student:submitAnswer', (data) => {
    const { pollId, questionIndex, answerIndex } = data;
    const poll = polls[pollId];
    if (poll && poll.questions[questionIndex]) {
      poll.questions[questionIndex].answers[socket.id] = answerIndex;
      const q = poll.questions[questionIndex];
      socket.emit('student:answerResult', {
        yourAnswerIndex: answerIndex,
        correctAnswerIndex: q.correctOptionIndex,
        question: q.text,
        options: q.options,
        results: calculateResults(pollId).questions[questionIndex].results, // Send percentages
      });
      io.to(poll.teacherSocketId).emit('results:update', calculateResults(pollId));
    }
  });
  
  // CHAT: Handle incoming messages
  socket.on('chat:sendMessage', (data) => {
    const { pollId, message } = data;
    const poll = polls[pollId];
    const sender = poll?.students[socket.id];
    if (poll && sender) {
      const chatMessage = {
        senderName: sender.name,
        senderId: socket.id,
        message,
        timestamp: new Date(),
      };
      poll.chat.push(chatMessage);
      io.to(pollId).emit('chat:update', poll.chat);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User Disconnected: ${socket.id}`);
    for (const pollId in polls) {
      if (polls[pollId].students[socket.id]) {
        delete polls[pollId].students[socket.id];
        polls[pollId].questions.forEach(q => delete q.answers[socket.id]);
        io.to(pollId).emit('results:update', calculateResults(pollId));
        break;
      }
      if (polls[pollId].teacherSocketId === socket.id) {
        io.to(pollId).emit('pollClosed');
        delete polls[pollId];
        break;
      }
    }
  });
});

function calculateResults(pollId) {
  const poll = polls[pollId];
  if (!poll) return { students: [], questions: [] };

  const questionResults = poll.questions.map((q) => {
    const voteCounts = q.options.map(() => 0);
    let totalVotes = 0;
    for (const studentId in q.answers) {
      const answerIndex = q.answers[studentId];
      if (voteCounts[answerIndex] !== undefined) {
        voteCounts[answerIndex]++;
        totalVotes++;
      }
    }
    const results = voteCounts.map(count => totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0);
    return {
      question: q.text,
      options: q.options,
      correctAnswerIndex: q.correctOptionIndex,
      results, // Percentages
      totalVotes,
    };
  });

  return {
    students: Object.values(poll.students),
    questions: questionResults,
    currentQuestionIndex: poll.currentQuestionIndex,
  };
}

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
