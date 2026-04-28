/**
 * ICollab.ts - Definiciones de Datos del Proyecto Collab-Hub
 * Estas interfaces aseguran que los componentes A y B se comuniquen de forma clara.
 */

export interface IUser {
    id: string;
    username: string;
    status: 'Activo' | 'Inactivo';
    color: string;
    joinedAt: number;
}

export interface IEditorPayload {
    content: string;
    origin: string;
    timestamp: number;
}

export const CollabEvents = {
    JOIN: 'session:join',
    LEAVE: 'session:leave',
    PRESENCE_UPDATE: 'presence:update',
    EDITOR_CHANGE: 'editor:change',
    ERROR: 'collab:error',
    EDITOR_LOCK: 'editor:lock',
    EDITOR_UNLOCK: 'editor:unlock'
} as const;

export type CollabEventType = typeof CollabEvents[keyof typeof CollabEvents];