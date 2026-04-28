// server/src/handlers/presenceHandler.ts
import { Server, Socket } from 'socket.io';
import { CollabEvents, type IUser } from '../interfaces/ICollab.js';

export const registerPresenceHandlers = (
    io: Server,
    socket: Socket,
    users: Map<string, IUser>
) => {
    socket.on(CollabEvents.JOIN, (username: string) => {

        const newUser: IUser = {
            id: socket.id,
            username: username || `User_${socket.id.substring(0, 4)}`,
            status: 'Activo',
            color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
            joinedAt: Date.now()
        };

        users.set(socket.id, newUser);
        io.emit(CollabEvents.PRESENCE_UPDATE, Array.from(users.values()));

        console.log(`[Presence] ${newUser.username} se unió a la sesión.`);
    });

    socket.on('session:update-status', (status: 'Activo' | 'Inactivo') => {
        const user = users.get(socket.id);
        if (user) {
            user.status = status;
            io.emit(CollabEvents.PRESENCE_UPDATE, Array.from(users.values()));
        }
    });
};