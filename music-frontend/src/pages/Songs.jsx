import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function Songs() {
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [likedSongIds, setLikedSongIds] = useState([]);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState("");
  const [search, setSearch] = useState("");
  const [currentIndex, setCurrentIndex] = useState(null);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState("OFF");
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const bassFilterRef = useRef(null);
  const songRowRefs = useRef({});

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = (localStorage.getItem("role") || "").replace("ROLE_", "").trim();

  // ------------------- Audio Engine (Logic Unchanged) -------------------
  const setupAudioEngine = () => {
    if (role === "ADMIN") return;
    if (!audioContextRef.current && audioRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      const bass = ctx.createBiquadFilter();
      bass.type = "lowshelf";
      bass.frequency.value = 200;
      bass.gain.value = 0;
      bassFilterRef.current = bass;
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(bass).connect(analyser).connect(ctx.destination);
      drawVisualizer();
    }
  };

  const drawVisualizer = () => {
    if (role === "ADMIN") return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const render = () => {
      requestAnimationFrame(render);
      const data = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(data);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      data.forEach((val, i) => {
        ctx.fillStyle = `hsl(${i * 2}, 100%, 50%)`;
        ctx.fillRect(i * 3, canvas.height - val / 4, 2, val / 4);
      });
    };
    render();
  };

  // ------------------- Playback Controls (Logic Unchanged) -------------------
  const playSong = async (song, index) => {
    setupAudioEngine();
    if (audioContextRef.current?.state === "suspended") await audioContextRef.current.resume();
    setCurrentIndex(index);
    try {
      const res = await fetch(`http://localhost:9090/api/songs/${song.id}/stream`);
      if (!res.ok) throw new Error(`Stream failed: ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (audioRef.current.src.startsWith("blob:")) URL.revokeObjectURL(audioRef.current.src);
      audioRef.current.src = url;
      audioRef.current.play();
      setTimeout(() => {
        songRowRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    } catch (err) { console.error("Playback error:", err); }
  };

  const nextSong = () => {
    if (!filteredSongs.length) return;
    if (shuffle) {
      const rand = Math.floor(Math.random() * filteredSongs.length);
      playSong(filteredSongs[rand], rand);
    } else {
      const next = currentIndex + 1;
      if (next < filteredSongs.length) playSong(filteredSongs[next], next);
      else if (repeatMode === "ALL") playSong(filteredSongs[0], 0);
    }
  };

  const prevSong = () => {
    if (!filteredSongs.length) return;
    const prev = currentIndex === 0 ? filteredSongs.length - 1 : currentIndex - 1;
    playSong(filteredSongs[prev], prev);
  };

  const stopSong = () => {
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setCurrentIndex(null);
    setProgress(0);
  };

  const handleEnded = () => {
    if (repeatMode === "ONE") audioRef.current.play();
    else nextSong();
  };

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    const fetchData = async () => {
      try {
        const [songsRes, playlistsRes, likesRes] = await Promise.all([
          fetch("http://localhost:9090/api/songs", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("http://localhost:9090/api/playlists", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("http://localhost:9090/api/likes", { headers: { Authorization: `Bearer ${token}` } })
        ]);
        const songsData = await songsRes.json();
        const playlistsData = await playlistsRes.json();
        const likesData = await likesRes.json();
        setSongs(Array.isArray(songsData) ? songsData : []);
        setPlaylists(Array.isArray(playlistsData) ? playlistsData : []);
        setLikedSongIds(Array.isArray(likesData) ? likesData.map(s => s.id) : []);
      } catch (err) { console.error("Fetch error:", err); }
    };
    fetchData();
  }, [navigate, token]);

  const toggleLike = async (id) => {
    const liked = likedSongIds.includes(id);
    await fetch(`http://localhost:9090/api/likes/${id}`, {
      method: liked ? "DELETE" : "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    setLikedSongIds(prev => liked ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const deleteSong = async (id) => {
    if (!window.confirm("Delete song?")) return;
    await fetch(`http://localhost:9090/api/admin/songs/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setSongs(prev => prev.filter(s => s.id !== id));
  };

  const addToPlaylist = async (id) => {
    if (!selectedPlaylistId) return alert("Select playlist!");
    await fetch(`http://localhost:9090/api/playlists/${selectedPlaylistId}/songs/${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    alert("✅ Added to playlist");
  };

  const filteredSongs = songs.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="container-fluid min-vh-100 bg-black text-white p-4" style={{ fontFamily: "'Inter', sans-serif" }}>
      
      {/* --- Header Section --- */}
      <div className="row align-items-center mb-5 mt-2">
        <div className="col-md-6">
          <h2 className="fw-bold mb-0 text-info">Music Library</h2>
          <p className="text-secondary small">Explore your beats and vibes</p>
        </div>
        {role !== "ADMIN" && (
          <div className="col-md-6 d-flex gap-3 justify-content-md-end">
            <div className="position-relative w-50">
               <input 
                className="form-control bg-dark border-0 text-white ps-5 rounded-pill shadow-sm" 
                placeholder="Search songs..." 
                onChange={e => setSearch(e.target.value)} 
                style={{ padding: '12px 20px' }}
              />
              <span className="position-absolute start-0 top-50 translate-middle-y ms-3 opacity-50">🔍</span>
            </div>
            <select className="form-select bg-dark border-0 text-white rounded-pill w-auto shadow-sm" onChange={e => setSelectedPlaylistId(e.target.value)}>
              <option value="">📁 Add to Playlist</option>
              {playlists.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* --- Songs Grid --- */}
      <div className="row g-4 overflow-auto pe-2" style={{ maxHeight: 'calc(100vh - 350px)', scrollbarWidth: 'thin' }}>
        {filteredSongs.map((song, index) => (
          <div key={song.id} ref={el => songRowRefs.current[index] = el} className="col-xl-3 col-lg-4 col-md-6">
            <div className={`card border-0 transition-all h-100 position-relative ${currentIndex === index ? 'bg-info bg-opacity-10 ring-info' : 'bg-dark bg-opacity-50'}`} 
                 style={{ borderRadius: '15px', backdropFilter: 'blur(10px)', transition: '0.3s' }}>
              
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="bg-info rounded-3 p-2 shadow-lg" style={{ width: '45px', height: '45px' }}>🎵</div>
                  {role !== "ADMIN" && (
                    <button className={`btn p-0 border-0 ${likedSongIds.includes(song.id) ? "text-danger" : "text-secondary"}`} onClick={() => toggleLike(song.id)}>
                      <span className="fs-5">♥</span>
                    </button>
                  )}
                </div>

                <h6 className="fw-bold mb-1 text-truncate pe-4">{song.title}</h6>
                <p className="text-secondary small mb-3">{song.artist}</p>
                
                <div className="d-flex gap-2 flex-wrap mb-4 opacity-75">
                  <span className="badge bg-secondary rounded-pill fw-normal">{song.genre || "N/A"}</span>
                  <span className="badge bg-secondary rounded-pill fw-normal">{song.mood || "N/A"}</span>
                </div>

                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex gap-2">
                    <button className="btn btn-info rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm" style={{ width: '35px', height: '35px' }} onClick={() => playSong(song, index)}>
                      <small>▶</small>
                    </button>
                    <button className="btn btn-outline-light rounded-circle p-2 d-flex align-items-center justify-content-center border-opacity-25" style={{ width: '35px', height: '35px' }} onClick={stopSong}>
                      <small>⏹</small>
                    </button>
                  </div>

                  <div className="d-flex gap-2">
                    {role === "ADMIN" && (
                      <button className="btn btn-outline-warning border-0 p-0 text-warning" onClick={() => deleteSong(song.id)}>🗑</button>
                    )}
                    {role !== "ADMIN" && (
                      <button className="btn btn-outline-info border-0 p-0 text-info" onClick={() => addToPlaylist(song.id)}>➕</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- Floating Bottom Player (Only User) --- */}
      {role !== "ADMIN" && (
        <div className="fixed-bottom p-4" style={{ pointerEvents: 'none' }}>
          <div className="container-fluid bg-dark bg-opacity-75 shadow-2xl border border-secondary border-opacity-25 rounded-4 p-3" 
               style={{ backdropFilter: 'blur(20px)', pointerEvents: 'auto', maxWidth: '1000px', margin: '0 auto' }}>
            
            <canvas ref={canvasRef} height="30" className="w-100 rounded-3 mb-2 opacity-50"></canvas>
            
            <div className="d-flex align-items-center gap-4">
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between small text-secondary mb-1 px-1">
                  <span>{new Date(progress * 1000).toISOString().substr(14, 5)}</span>
                  <span>{new Date(duration * 1000).toISOString().substr(14, 5)}</span>
                </div>
                <input type="range" min="0" max={duration} value={progress} onChange={e => audioRef.current.currentTime = e.target.value} 
                       className="form-range custom-range" />
              </div>

              <div className="d-flex align-items-center gap-3 ps-3 border-start border-secondary border-opacity-25">
                <button className={`btn p-0 border-0 ${shuffle ? 'text-info' : 'text-secondary'}`} onClick={() => setShuffle(!shuffle)}>🔀</button>
                <button className="btn text-white p-0 fs-5" onClick={prevSong}>⏮</button>
                <button className="btn btn-info rounded-circle shadow-lg p-3 d-flex align-items-center justify-content-center" 
                        style={{ width: '50px', height: '50px' }} 
                        onClick={() => audioRef.current.paused ? audioRef.current.play() : audioRef.current.pause()}>
                  {currentIndex !== null && !audioRef.current?.paused ? "⏸" : "▶"}
                </button>
                <button className="btn text-white p-0 fs-5" onClick={nextSong}>⏭</button>
                <button className={`btn btn-sm fw-bold border-0 ${repeatMode !== "OFF" ? 'text-info' : 'text-secondary'}`} 
                        onClick={() => setRepeatMode(r => r === "OFF" ? "ALL" : r === "ALL" ? "ONE" : "OFF")}>
                  🔁 {repeatMode}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- Invisible Audio Element --- */}
      <audio
        ref={audioRef}
        onEnded={handleEnded}
        onTimeUpdate={() => setProgress(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        crossOrigin="anonymous"
        controls={role === "ADMIN"}
        className={role === "ADMIN" ? "w-100 mt-4 position-fixed bottom-0 start-0 p-3 bg-dark" : "d-none"}
      />

      <style>{`
        .custom-range::-webkit-slider-runnable-track { background: #333; height: 4px; border-radius: 2px; }
        .custom-range::-webkit-slider-thumb { margin-top: -6px; height: 16px; width: 16px; background: #0dcaf0; }
        .transition-all:hover { transform: translateY(-5px); background-color: rgba(255,255,255,0.05) !important; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
        .ring-info { border: 1px solid rgba(13, 202, 240, 0.5) !important; }
      `}</style>
    </div>
  );
}

export default Songs;