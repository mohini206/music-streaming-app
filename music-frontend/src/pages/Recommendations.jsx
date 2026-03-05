import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function Recommendations() {
  const [songs, setSongs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [timeLeft, setTimeLeft] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false); // 🔥 Naya state visualizer ke liye
  const [history, setHistory] = useState(
    JSON.parse(localStorage.getItem("recent_songs") || "[]")
  );

  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetch("http://localhost:9090/api/recommendations", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setSongs(Array.isArray(data) ? data : []))
      .catch(() => setSongs([]));
  }, [token, navigate]);

  // Existing Auto-Next Logic
  useEffect(() => {
    const audio = audioRef.current;
    const handleEnded = () => {
      if (currentIndex !== null && currentIndex < songs.length - 1) {
        playSong(songs[currentIndex + 1], currentIndex + 1);
      }
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    if (audio) {
      audio.addEventListener("ended", handleEnded);
      audio.addEventListener("play", handlePlay);
      audio.addEventListener("pause", handlePause);
      return () => {
        audio.removeEventListener("ended", handleEnded);
        audio.removeEventListener("play", handlePlay);
        audio.removeEventListener("pause", handlePause);
      };
    }
  }, [currentIndex, songs]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  // Sleep Timer Logic
  useEffect(() => {
    if (timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0) {
      if (audioRef.current) audioRef.current.pause();
      setTimeLeft(null);
    }
    return () => clearTimeout(timerRef.current);
  }, [timeLeft]);

  const startSleepTimer = (minutes) => setTimeLeft(minutes * 60);

  const playSong = (song, index) => {
    setCurrentIndex(index);
    audioRef.current.src = `http://localhost:9090/api/songs/${song.id}/stream`;
    audioRef.current.play();

    const newHistory = [song, ...history.filter(s => s.id !== song.id)].slice(0, 5);
    setHistory(newHistory);
    localStorage.setItem("recent_songs", JSON.stringify(newHistory));
  };

  const toggleSpeed = () => setSpeed(prev => (prev === 1 ? 2 : 1));
  const handleVolumeChange = (e) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    audioRef.current.volume = newVol;
  };

  return (
    <div className="container mt-4 text-white pb-5" style={{ marginBottom: '180px' }}>
      {/* CSS For Real-time Bars */}
      <style>{`
        .bar-container { display: flex; align-items: flex-end; height: 30px; gap: 3px; }
        .bar { width: 4px; background: #1DB954; border-radius: 2px; transition: height 0.2s ease; }
        .active-bar { animation: up-down 0.6s ease-in-out infinite alternate; }
        @keyframes up-down { from { height: 5px; } to { height: 25px; } }
      `}</style>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>✨ Recommended Songs</h3>
        <div className="dropdown">
          <button className="btn btn-outline-info btn-sm dropdown-toggle rounded-pill" type="button" data-toggle="dropdown">
            {timeLeft !== null ? `⏰ ${Math.floor(timeLeft / 60)}: ${String(timeLeft % 60).padStart(2, '0')}` : "🕒 Sleep Timer"}
          </button>
          <div className="dropdown-menu bg-dark border-secondary">
            <button className="dropdown-item text-white" onClick={() => startSleepTimer(1)}>1 Min</button>
            <button className="dropdown-item text-white" onClick={() => startSleepTimer(5)}>5 Min</button>
            <button className="dropdown-item text-white text-danger" onClick={() => setTimeLeft(null)}>Cancel</button>
          </div>
        </div>
      </div>

      <div className="row">
        {songs.map((song, index) => (
          <div key={song.id} className="col-md-4 mb-4">
            <div className={`card bg-dark text-white border-secondary ${currentIndex === index ? 'border-success shadow-lg' : ''}`} style={{ borderRadius: '15px' }}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start">
                   <h5 className="text-truncate" style={{maxWidth: '70%'}}>{song.title}</h5>
                   {/* 🔥 REAL-TIME VISUALIZER ICON ON CARD */}
                   {currentIndex === index && isPlaying && (
                     <div className="bar-container">
                       <div className="bar active-bar" style={{animationDelay: '0s'}}></div>
                       <div className="bar active-bar" style={{animationDelay: '0.2s'}}></div>
                       <div className="bar active-bar" style={{animationDelay: '0.4s'}}></div>
                     </div>
                   )}
                </div>
                <p className="small text-muted">{song.artist}</p>
                <button className={`btn btn-sm w-100 rounded-pill ${currentIndex === index ? 'btn-light' : 'btn-success'}`} onClick={() => playSong(song, index)}>
                   {currentIndex === index ? "NOW PLAYING" : "PLAY"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FIXED PLAYER WITH STATUS */}
      <div className="fixed-bottom p-4 bg-dark border-top border-secondary shadow-lg" style={{ borderTopLeftRadius: '20px', borderTopRightRadius: '20px' }}>
        <div className="container">
          <div className="d-flex justify-content-between mb-2">
            <small className="text-success font-weight-bold">
              {currentIndex !== null ? `Music: ${songs[currentIndex].title}` : "Pick a song"}
            </small>
            {isPlaying && <small className="text-muted animate-flicker">● LIVE SYNC</small>}
          </div>
          
          <audio ref={audioRef} controls className="w-100 mb-3" />
          
          <div className="d-flex justify-content-between align-items-center">
            <button className="btn btn-warning btn-sm rounded-pill px-4" onClick={toggleSpeed}>
               {speed}x Speed
            </button>
            <div className="d-flex align-items-center" style={{ width: '150px' }}>
              <span className="mr-2 small">🔊</span>
              <input type="range" className="custom-range" min="0" max="1" step="0.1" value={volume} onChange={handleVolumeChange} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Recommendations;