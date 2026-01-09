import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import Whiteboard from './components/Whiteboard';
import Dashboard from './components/Dashboard';

// Wrapper to pass params
const BoardWrapper = ({ user }) => {
    const { roomId } = useParams();
    return <Whiteboard roomId={roomId || 'demo-room'} user={user} />;
};

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
      // Try to load user from local storage
      const savedUser = localStorage.getItem('gaio-user');
      if (savedUser) {
          setUser(JSON.parse(savedUser));
      } else {
          // Create new user
          const newUser = {
              id: uuidv4(),
              name: 'User ' + Math.floor(Math.random() * 1000),
              color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
              tier: 'free' // Default tier
          };
          localStorage.setItem('gaio-user', JSON.stringify(newUser));
          setUser(newUser);
      }
  }, []);

  if (!user) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <Router basename="/gaio">
        <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/board/:roomId" element={<BoardWrapper user={user} />} />
        </Routes>
    </Router>
  );
}

export default App;
