import { useEffect, useState } from 'react';
import { socket } from './core/socket';
import { CollabEvents, type IUser } from './interfaces/ICollab';
import { SharedEditor } from './components/Editor/ShareEditor';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState<IUser[]>([]);
  const [myUsername, setMyUsername] = useState(''); // Guardar tu nombre
  const [activeEditorId, setActiveEditorId] = useState<string | null>(null); // Quién está editando

  useEffect(() => {
    socket.on('connect', () => setIsConnected(true));

    socket.on(CollabEvents.PRESENCE_UPDATE, (usersList: IUser[]) => {
      setUsers(usersList);
    });

    // Escuchar bloqueos para poner el lápiz en la lista
    socket.on(CollabEvents.EDITOR_LOCK, (data: { userId: string }) => {
      setActiveEditorId(data.userId);
    });

    socket.on(CollabEvents.EDITOR_UNLOCK, () => {
      setActiveEditorId(null);
    });

    return () => {
      socket.off('connect');
      socket.off(CollabEvents.PRESENCE_UPDATE);
      socket.off(CollabEvents.EDITOR_LOCK);
      socket.off(CollabEvents.EDITOR_UNLOCK);
    };
  }, []);

  const handleJoin = () => {
    const name = prompt("Introduce tu nombre de usuario:");
    if (name) {
      setMyUsername(name);
      socket.connect();
      socket.emit(CollabEvents.JOIN, name);
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif' }}>
      <header style={{ borderBottom: '2px solid #eee', marginBottom: '20px', paddingBottom: '10px' }}>
        <h1 style={{ margin: 0, color: '#2c3e50' }}>Collab-Hub ETS</h1>
        {isConnected && (
          <p style={{ color: '#666' }}>
            Bienvenido, <strong style={{ color: '#3498db' }}>{myUsername}</strong>
            <span style={{ fontSize: '0.8em', marginLeft: '10px' }}>(ID: {socket.id?.substring(0, 5)})</span>
          </p>
        )}
      </header>

      {!isConnected ? (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <button
            onClick={handleJoin}
            style={{ padding: '12px 24px', fontSize: '18px', cursor: 'pointer', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '5px' }}
          >
            Iniciar Sesión Colaborativa
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '30px' }}>
          {/* Panel Lateral de Presencia */}
          <aside style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '10px' }}>
            <h3 style={{ marginTop: 0, fontSize: '1.1em' }}>Usuarios ({users.length})</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {users.map(user => (
                <li key={user.id} style={{
                  padding: '8px 0',
                  borderBottom: '1px solid #ddd',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: user.id === socket.id ? '#000' : '#555'
                }}>
                  <span style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: user.status === 'Activo' ? '#2ecc71' : '#95a5a6'
                  }}></span>
                  <span style={{ fontWeight: user.id === socket.id ? 'bold' : 'normal' }}>
                    {user.username} {user.id === socket.id && "(Tú)"}
                  </span>
                  {/* EL LÁPIZ: Interoperabilidad en acción */}
                  {activeEditorId === user.id && <span title="Editando ahora">✍️</span>}
                </li>
              ))}
            </ul>
          </aside>

          {/* Área del Editor */}
          <main>
            <SharedEditor />
          </main>
        </div>
      )}
    </div>
  );
}

export default App;