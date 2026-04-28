import { Server, Socket } from 'socket.io';
import { CollabEvents, type IUser } from '../interfaces/ICollab.js';

// Variable en memoria para saber quién tiene el bloqueo
let currentEditorId: string | null = null;
let unlockTimeout: NodeJS.Timeout | null = null;

export const registerEditorHandlers = (io: Server, socket: Socket, users: Map<string, IUser>) => {

    socket.on(CollabEvents.EDITOR_CHANGE, (payload) => {
        const user = users.get(socket.id);

        // Solo permitimos el cambio si el usuario tiene el bloqueo o si nadie lo tiene
        if (!currentEditorId || currentEditorId === socket.id) {
            currentEditorId = socket.id;

            // Avisamos a todos quién está editando (Conciencia de Grupo)
            io.emit(CollabEvents.EDITOR_LOCK, {
                userId: socket.id,
                username: user?.username
            });

            // Retransmitimos el texto
            socket.broadcast.emit(CollabEvents.EDITOR_CHANGE, payload);

            // Lógica de Auto-Unlock por inactividad (2 segundos)
            if (unlockTimeout) clearTimeout(unlockTimeout);
            unlockTimeout = setTimeout(() => {
                currentEditorId = null;
                io.emit(CollabEvents.EDITOR_UNLOCK);
            }, 2000);
        }
    });

    // Si el usuario que estaba editando se desconecta, liberamos el editor
    socket.on('disconnect', () => {
        if (currentEditorId === socket.id) {
            currentEditorId = null;
            io.emit(CollabEvents.EDITOR_UNLOCK);
        }
    });
};