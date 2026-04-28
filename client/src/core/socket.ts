import { io, Socket } from 'socket.io-client';

// La URL de tu servidor Node.js
const SOCKET_URL = 'http://localhost:3000';

/**
 * Singleton del Socket.
 * Centraliza la conexión para que todos los componentes usen la misma instancia.
 */
export const socket: Socket = io(SOCKET_URL, {
    autoConnect: false, // Lo conectaremos manualmente cuando el usuario entre
});