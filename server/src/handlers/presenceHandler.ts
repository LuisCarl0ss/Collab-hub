// server/src/handlers/presenceHandler.ts
import { Server, Socket } from 'socket.io';
import { CollabEvents, type IUser } from '../interfaces/ICollab.js';

/**
 * Este handler gestiona el Componente B: Presence Manager.
 * Se encarga de que todos los usuarios sepan quién más está conectado.
 */
export const registerPresenceHandlers = (
    io: Server,
    socket: Socket,
    users: Map<string, IUser>
) => {

    // Escuchar cuando un usuario quiere unirse a la sesión
    socket.on(CollabEvents.JOIN, (username: string) => {

        // Creamos el perfil del usuario siguiendo la interfaz IUser
        const newUser: IUser = {
            id: socket.id,
            username: username || `User_${socket.id.substring(0, 4)}`,
            status: 'Activo',
            // Generamos un color aleatorio para que sea fácil identificarlo en el editor después
            color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
            joinedAt: Date.now()
        };

        // Guardamos al usuario en nuestro "Estado" compartido en el index.ts
        users.set(socket.id, newUser);

        // Notificamos a TODOS (incluyendo al que se unió) la lista actualizada
        // Esto es vital para la "Conciencia de Grupo" (Awareness)
        io.emit(CollabEvents.PRESENCE_UPDATE, Array.from(users.values()));

        console.log(`[Presence] ${newUser.username} se unió a la sesión.`);
    });

    // Evento opcional para cambiar estado (ej. de 'Activo' a 'Inactivo')
    socket.on('session:update-status', (status: 'Activo' | 'Inactivo') => {
        const user = users.get(socket.id);
        if (user) {
            user.status = status;
            io.emit(CollabEvents.PRESENCE_UPDATE, Array.from(users.values()));
        }
    });
};