import { Server, Socket } from 'socket.io';
import { CollabEvents, type IUser } from '../interfaces/ICollab.js';

let currentEditorId: string | null = null;
let unlockTimeout: NodeJS.Timeout | null = null;

export const registerEditorHandlers = (io: Server, socket: Socket, users: Map<string, IUser>) => {

    socket.on(CollabEvents.EDITOR_CHANGE, (payload) => {
        const user = users.get(socket.id);

        if (!currentEditorId || currentEditorId === socket.id) {
            currentEditorId = socket.id;

            io.emit(CollabEvents.EDITOR_LOCK, {
                userId: socket.id,
                username: user?.username
            });

            socket.broadcast.emit(CollabEvents.EDITOR_CHANGE, payload);

            if (unlockTimeout) clearTimeout(unlockTimeout);
            unlockTimeout = setTimeout(() => {
                currentEditorId = null;
                io.emit(CollabEvents.EDITOR_UNLOCK);
            }, 2000);
        }
    });

    socket.on('disconnect', () => {
        if (currentEditorId === socket.id) {
            currentEditorId = null;
            io.emit(CollabEvents.EDITOR_UNLOCK);
        }
    });
};