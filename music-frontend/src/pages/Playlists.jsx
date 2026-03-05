import { useEffect, useState } from "react";

function Playlists() {
  const [playlists, setPlaylists] = useState([]);
  const [name, setName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [tempName, setTempName] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch("http://localhost:9090/api/playlists", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(setPlaylists);
  }, [token]);

  const totalPlaylists = playlists.length;
  const totalSongs = playlists.reduce((acc, curr) => acc + (curr.songs?.length || 0), 0);

  const filteredPlaylists = playlists.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const createPlaylist = async () => {
    if (!name.trim()) return;
    const res = await fetch("http://localhost:9090/api/playlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    setPlaylists([...playlists, data]);
    setName("");
  };

  const updatePlaylistName = async (id) => {
    if (!tempName.trim()) return setEditingId(null);
    setPlaylists(prev =>
      prev.map(p => (p.id === id ? { ...p, name: tempName } : p))
    );
    setEditingId(null);
  };

  const removeSong = async (playlistId, songId) => {
    await fetch(`http://localhost:9090/api/playlists/${playlistId}/songs/${songId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setPlaylists(prev =>
      prev.map(p =>
        p.id === playlistId
          ? { ...p, songs: p.songs.filter(s => s.id !== songId) }
          : p
      )
    );
  };

  // --- NAYA FEATURE: EMPTY PLAYLIST (BULK DELETE) ---
  const clearPlaylist = async (playlistId) => {
    if (!window.confirm("Kya aap is playlist ke saare gaane hatana chahte hain?")) return;
    
    // Yahan hum local state update kar rahe hain
    setPlaylists(prev =>
      prev.map(p => (p.id === playlistId ? { ...p, songs: [] } : p))
    );
  };
  // --------------------------------------------------

  return (
    <div className="container mt-4 text-white">
      {/* Stats Summary Section */}
      <div className="row mb-4">
        <div className="col-md-6 mb-2">
          <div className="p-3 bg-primary rounded shadow-sm d-flex justify-content-between align-items-center border-left border-white">
            <span>Total Playlists:</span>
            <h4 className="mb-0 font-weight-bold">{totalPlaylists}</h4>
          </div>
        </div>
        <div className="col-md-6 mb-2">
          <div className="p-3 bg-info rounded shadow-sm d-flex justify-content-between align-items-center border-left border-white">
            <span>Total Songs:</span>
            <h4 className="mb-0 font-weight-bold">{totalSongs}</h4>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>🎵 My Playlists</h3>
        <input
          type="text"
          className="form-control w-25 bg-dark text-white border-secondary shadow-sm"
          placeholder="🔍 Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="input-group mb-4 shadow-sm">
        <input
          className="form-control"
          placeholder="New playlist name..."
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <button className="btn btn-success px-4 font-weight-bold" onClick={createPlaylist}>Create</button>
      </div>

      <div className="row">
        {filteredPlaylists.map(p => (
          <div key={p.id} className="col-12 mb-4">
            <div className={`card bg-dark border-secondary shadow ${p.songs?.length === 0 ? 'opacity-75' : ''}`}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  
                  {editingId === p.id ? (
                    <div className="d-flex gap-2 w-50">
                      <input 
                        className="form-control form-control-sm bg-secondary text-white border-0"
                        value={tempName}
                        onChange={(e) => setTempName(e.target.value)}
                        autoFocus
                      />
                      <button className="btn btn-sm btn-primary" onClick={() => updatePlaylistName(p.id)}>Save</button>
                      <button className="btn btn-sm btn-outline-light" onClick={() => setEditingId(null)}>X</button>
                    </div>
                  ) : (
                    <h5 
                      className="card-title mb-0 text-warning d-flex align-items-center" 
                      style={{ cursor: "pointer" }}
                      onClick={() => { setEditingId(p.id); setTempName(p.name); }}
                    >
                      {p.name} <small className="ml-2" style={{ fontSize: '12px', opacity: 0.5 }}>✏️</small>
                    </h5>
                  )}

                  <div className="d-flex align-items-center gap-2">
                    {/* NAYA FEATURE: CLEAR ALL BUTTON */}
                    {p.songs?.length > 0 && (
                      <button 
                        className="btn btn-outline-danger btn-sm mr-2" 
                        onClick={() => clearPlaylist(p.id)}
                        style={{ fontSize: '10px' }}
                      >
                        CLEAR ALL
                      </button>
                    )}
                    <span className="badge badge-pill badge-light text-dark px-3">
                      {p.songs?.length || 0} Songs
                    </span>
                  </div>
                </div>

                {(!p.songs || p.songs.length === 0) ? (
                  <div className="text-center py-3 border rounded border-secondary border-dashed" style={{ borderStyle: 'dashed' }}>
                    <p className="text-muted mb-0 small">No tracks in this playlist</p>
                  </div>
                ) : (
                  <ul className="list-group list-group-flush border-top border-secondary pt-2">
                    {p.songs?.map(s => (
                      <li key={s.id} className="list-group-item d-flex justify-content-between align-items-center bg-transparent text-light border-0 px-0 py-1">
                        <span><span className="text-info mr-2">▶</span> {s.title}</span>
                        <button
                          className="btn btn-link text-danger p-0 border-0"
                          onClick={() => removeSong(p.id, s.id)}
                          style={{ textDecoration: 'none' }}
                        >
                          &times;
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Playlists;