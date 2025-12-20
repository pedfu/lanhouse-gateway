// gaio/server/socket/socketHandler.js

// In-memory store for demo purposes. 
// In production, sync with Redis or keep in memory with Sticky Sessions.
// We also need to debounce writes to Firestore.
const rooms = {}; 

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // JOIN ROOM
    socket.on('join-room', ({ roomId, user }) => {
      socket.join(roomId);
      
      if (!rooms[roomId]) {
        rooms[roomId] = { elements: {}, users: {} };
        // TODO: Fetch from Firestore here if not in memory
      }

      // Add user to room state
      rooms[roomId].users[socket.id] = { ...user, id: socket.id };

      // Send initial state to user
      socket.emit('room-state', rooms[roomId]);

      // Broadcast new user to others
      socket.to(roomId).emit('user-joined', rooms[roomId].users[socket.id]);
    });

    // ELEMENT UPDATE (Draw, Move, Resize)
    socket.on('element-update', ({ roomId, element }) => {
      if (!rooms[roomId]) return;

      // Update server state
      rooms[roomId].elements[element.id] = element;

      // Broadcast to others (excluding sender usually, or include to ack)
      // Optimistic UI on client means we broadcast to others.
      socket.to(roomId).emit('element-update', element);
      
      // TODO: Trigger debounced save to Firestore
    });

    // ELEMENT DELETE
    socket.on('element-delete', ({ roomId, elementId }) => {
      if (!rooms[roomId]) return;
      
      delete rooms[roomId].elements[elementId];
      socket.to(roomId).emit('element-delete', elementId);
      
      // TODO: Trigger debounced save to Firestore
    });

    // CURSOR MOVE (Throttled by client, but we relay instantly)
    socket.on('cursor-move', ({ roomId, cursor }) => {
      // cursor: { x, y, userId }
      socket.to(roomId).emit('cursor-move', { ...cursor, socketId: socket.id });
    });

    // DISCONNECT
    socket.on('disconnecting', () => {
      const socketRooms = [...socket.rooms];
      socketRooms.forEach(roomId => {
        if (rooms[roomId] && rooms[roomId].users[socket.id]) {
          delete rooms[roomId].users[socket.id];
          socket.to(roomId).emit('user-left', socket.id);
          
          // Cleanup empty rooms if needed
          if (Object.keys(rooms[roomId].users).length === 0) {
            // TODO: Ensure final save to Firestore
            // delete rooms[roomId]; // Optional: keep for a while cache
          }
        }
      });
    });
  });
};

