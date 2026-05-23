const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

let waitingUser = null;

io.on('connection', (socket) => {
  console.log('Utilisateur connecté:', socket.id);

  socket.on('findMatch', (mode) => {
    if (waitingUser && waitingUser.id !== socket.id) {
      const room = `room_${waitingUser.id}_${socket.id}`;
      socket.join(room);
      waitingUser.join(room);
      io.to(room).emit('matchFound', { room, mode });
      waitingUser = null;
    } else {
      waitingUser = socket;
      socket.emit('waiting');
    }
  });

  socket.on('sendMessage', ({ room, message }) => {
    socket.to(room).emit('receiveMessage', message);
  });

  socket.on('disconnect', () => {
    if (waitingUser && waitingUser.id === socket.id) {
      waitingUser = null;
    }
    console.log('Utilisateur déconnecté:', socket.id);
  });
});

server.listen(3000, () => {
  console.log('Serveur Smily lancé sur le port 3000');
});