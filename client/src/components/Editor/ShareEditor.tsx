import { useState, useEffect, useRef } from 'react';
import { socket } from '../../core/socket';
import { CollabEvents } from '../../interfaces/ICollab';

export const SharedEditor = () => {
    const [content, setContent] = useState('');
    const [isLocked, setIsLocked] = useState(false);
    const [lockMessage, setLockMessage] = useState('🟢 Editor libre');

    const isLocalEdit = useRef(false);

    useEffect(() => {
        // 1. Sincronización de texto
        socket.on(CollabEvents.EDITOR_CHANGE, (payload) => {
            if (!isLocalEdit.current) {
                setContent(payload.content);
            }
        });

        // 2. Lógica de Bloqueo Robusta
        socket.on(CollabEvents.EDITOR_LOCK, (data: { userId: string, username: string }) => {
            // Verificamos el ID actual del socket directamente
            const myId = socket.id;

            if (data.userId !== myId) {
                setIsLocked(true);
                setLockMessage(`🔒 ${data.username} está escribiendo...`);
            } else {
                // Si el ID soy yo, me aseguro de NO estar bloqueado
                setIsLocked(false);
                setLockMessage(`✍️ Estás editando...`);
            }
        });

        // 3. Liberación
        socket.on(CollabEvents.EDITOR_UNLOCK, () => {
            setIsLocked(false);
            isLocalEdit.current = false;
            setLockMessage('🟢 Editor libre');
        });

        return () => {
            socket.off(CollabEvents.EDITOR_CHANGE);
            socket.off(CollabEvents.EDITOR_LOCK);
            socket.off(CollabEvents.EDITOR_UNLOCK);
        };
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newText = e.target.value;

        // Si por alguna razón estamos bloqueados, no dejamos escribir
        if (isLocked) return;

        isLocalEdit.current = true;
        setContent(newText);

        socket.emit(CollabEvents.EDITOR_CHANGE, {
            content: newText,
            timestamp: Date.now()
        });
    };

    return (
        <div style={{ marginTop: '20px', color: '#000' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <h3 style={{ margin: 0 }}>Editor Compartido</h3>
                <span style={{
                    fontSize: '0.9em',
                    color: isLocked ? '#b71c1c' : '#1b5e20',
                    fontWeight: 'bold'
                }}>
                    {lockMessage}
                </span>
            </div>

            <textarea
                value={content}
                onChange={handleChange}
                disabled={isLocked}
                rows={12}
                style={{
                    width: '100%',
                    padding: '15px',
                    fontSize: '16px',
                    // Forzamos negro puro para que Luis vea lo que escribe
                    color: '#000000',
                    // Fondo gris más oscuro cuando está bloqueado para que se note
                    backgroundColor: isLocked ? '#e0e0e0' : '#ffffff',
                    border: `2px solid ${isLocked ? '#9e9e9e' : '#4CAF50'}`,
                    opacity: 1, // Evita que el navegador lo ponga "faint" por estar disabled
                    cursor: isLocked ? 'not-allowed' : 'text',
                    boxSizing: 'border-box'
                }}
            />
        </div>
    );
};