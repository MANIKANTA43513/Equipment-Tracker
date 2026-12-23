import { Server } from 'socket.io';
import { verifyToken } from '../middleware/auth.js';

export function createSocketServer(httpServer, clientOrigin) {
  const io = new Server(httpServer, { cors: { origin: clientOrigin } });
  io.use((socket, next) => {
    try {
      socket.data.expiresAt = verifyToken(socket.handshake.auth.token).exp * 1000;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });
  // A token is only checked on connect, so close the socket when it expires.
  io.on('connection', (socket) => {
    const timer = setTimeout(() => socket.disconnect(true), socket.data.expiresAt - Date.now());
    socket.on('disconnect', () => clearTimeout(timer));
  });
  return io;
}
