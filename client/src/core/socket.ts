// client/src/core/socket.ts
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = 'https://trace-splotchy-specked.ngrok-free.dev';

export const socket: Socket = io(SOCKET_URL, {
    autoConnect: false,
    transports: ['websocket', 'polling']
});