const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server);

const players = {};

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

io.on('connection', (socket) => {
  players[socket.id] = { x: 0, z: 0, a: 0, walk: 0, amp: 0 };
  socket.broadcast.emit('newPlayer', { id: socket.id, ...players[socket.id] });
  socket.emit('currentPlayers', players);

  socket.on('playerMovement', (movementData) => {
    if (players[socket.id]) {
      players[socket.id].x = movementData.x;
      players[socket.id].z = movementData.z;
      players[socket.id].a = movementData.a;
      players[socket.id].walk = movementData.walk;
      players[socket.id].amp = movementData.amp;
      socket.broadcast.emit('playerMoved', { id: socket.id, ...players[socket.id] });
    }
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    socket.broadcast.emit('playerDisconnected', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Сервер працює на порту ' + PORT);
});
