📊 Live Polling System
This repository contains the source code for a full-stack, real-time polling application. It allows a presenter (or "Teacher") to create interactive polls and ask questions, while an audience (or "Students") can join the session to vote and engage with the content.

✨ Features
(Core Features)
👥 Dual Personas: Separate, tailored interfaces for both presenters and participants.

⚡ Real-Time Communication: Utilizes WebSockets (Socket.io) for instant, seamless updates.

📝 Poll & Question Management: Presenters can create poll sessions, ask multiple questions, define options, set a correct answer, and configure a time limit for each question.

📈 Live Results: Both presenters and participants can view poll results update in real-time, displayed in clear percentages.

🔗 Shareable Link: Presenters are given a unique, shareable link for participants to easily join the poll.

(Enhanced Features)
📜 Poll History: Presenters can review a summary of all previously asked questions and their final results within a session.

🛠️ Participant Management: Presenters can view a list of all connected participants and have the ability to remove them from the session.

💬 Integrated Chat: A fully functional chat popup allows real-time messaging between the presenter and all participants.

🛠️ Technology Stack
Frontend: React.js

Real-time Communication: socket.io-client

Routing: react-router-dom

Backend: Node.js with Express.js

Real-time Communication: socket.io

Middleware: cors

🚀 Getting Started
To run this project locally, you will need two separate terminal windows.

Prerequisites
Node.js (v14 or later)

npm

1. Clone the Repository
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY

2. Setup the Backend (Server)
# Navigate to the server directory
cd server

# Install dependencies
npm install

# Start the server (runs on http://localhost:4000)
npm start

3. Setup the Frontend (Client)
In a new terminal window:

# Navigate to the client directory
cd client

# Install dependencies
npm install

# Start the React application (runs on http://localhost:3000)
npm start

Your application should now be running locally. Open http://localhost:3000 in your browser to view it.
