/**
 * ICollab.ts - Definiciones de Datos del Proyecto Collab-Hub
 * Estas interfaces aseguran que los componentes A y B se comuniquen de forma clara.
 */

// 1. Definición del Usuario para el "Presence Manager" (Componente B)
export interface IUser {
    id: string;          // ID del socket (único por conexión)
    username: string;    // Nombre elegido por el usuario
    status: 'Activo' | 'Inactivo';
    color: string;       // Color asignado para identificarlo en el editor
    joinedAt: number;    // Timestamp para control de sesión
}

// 2. Estructura de sincronización para el "Editor Compartido" (Componente A)
export interface IEditorPayload {
    content: string;     // El texto completo o el "delta" del cambio
    origin: string;      // ID del usuario que realizó la edición
    timestamp: number;   // CRÍTICO: Para la estrategia de manejo de concurrencia
}

// 3. Tipos de eventos para evitar errores de dedo al usar strings
export const CollabEvents = {
    JOIN: 'session:join',
    LEAVE: 'session:leave',
    PRESENCE_UPDATE: 'presence:update',
    EDITOR_CHANGE: 'editor:change',
    ERROR: 'collab:error',
    EDITOR_LOCK: 'editor:lock',
    EDITOR_UNLOCK: 'editor:unlock'
} as const;

// Esto crea un tipo basado en los valores del objeto, por si lo necesitas
export type CollabEventType = typeof CollabEvents[keyof typeof CollabEvents];