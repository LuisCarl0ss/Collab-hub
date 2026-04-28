// server/src/index.ts
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { CollabEvents, type IUser } from './interfaces/ICollab.js';

import { registerPresenceHandlers } from './handlers/presenceHandler.js';
import { registerEditorHandlers } from './handlers/editorHandler.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const users = new Map<string, IUser>();

io.on('connection', (socket) => {
    console.log(`Nueva conexión detectada: ${socket.id}`);

    registerPresenceHandlers(io, socket, users);
    registerEditorHandlers(io, socket, users);

    socket.on('disconnect', () => {
        if (users.has(socket.id)) {
            const user = users.get(socket.id);
            console.log(`Usuario ${user?.username} se ha ido.`);
            users.delete(socket.id);
            io.emit(CollabEvents.PRESENCE_UPDATE, Array.from(users.values()));
        }
    });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    console.log(`>>> Collab-Hub Core corriendo en http://localhost:${PORT}`);
});