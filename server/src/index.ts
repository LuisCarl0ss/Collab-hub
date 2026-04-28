// server/src/index.ts
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { CollabEvents, type IUser } from './interfaces/ICollab.js';

// Importamos los handlers (aunque estén vacíos por ahora)
import { registerPresenceHandlers } from './handlers/presenceHandler.js';
import { registerEditorHandlers } from './handlers/editorHandler.js';

const app = express();
const httpServer = createServer(app);

// Configuración de Socket.io
const io = new Server(httpServer, {
    cors: {
        origin: "*", // En producción pondrías la URL de tu cliente
        methods: ["GET", "POST"]
    }
});

// "Estado" del servidor: Usuarios conectados en memoria
const users = new Map<string, IUser>();

// El corazón del Módulo de Integración
io.on('connection', (socket) => {
    console.log(`Nueva conexión detectada: ${socket.id}`);

    // Delegamos las responsabilidades a los componentes específicos
    // Pasamos 'io', el 'socket' actual y la lista de 'users'
    registerPresenceHandlers(io, socket, users);
    registerEditorHandlers(io, socket, users);

    // Manejo global de desconexión
    socket.on('disconnect', () => {
        if (users.has(socket.id)) {
            const user = users.get(socket.id);
            console.log(`Usuario ${user?.username} se ha ido.`);
            users.delete(socket.id);

            // Notificamos a todos que la lista de presencia cambió
            io.emit(CollabEvents.PRESENCE_UPDATE, Array.from(users.values()));
        }
    });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    console.log(`>>> Collab-Hub Core corriendo en http://localhost:${PORT}`);
});