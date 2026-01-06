const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const semTempoSocket = require('./socket');

const PORT = process.env.PORT || 3002;

const app = express();
app.use(cors());
app.get('/', (_req, res) => res.json({ ok: true, message: 'SemTempoIrmao socket server running' }));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

semTempoSocket(io);

server.listen(PORT, () => {
  console.log(`[SemTempoIrmao] Socket server running on port ${PORT}`);
});

