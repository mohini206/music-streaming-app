import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function LikedSongs() {
  const [likedSongs, setLikedSongs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [volume, setVolume] = useState(1); // 🔊 volume

  const audioRef = useRef(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // =====================
  // 🔄 FETCH LIKED SONGS (REUSABLE)
  // =====================
  const fetchLikedSongs = () => {
    fetch("http://localhost:9090/api/likes", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to load liked songs");
        return res.json();
      })
      .then(data => {
        setLikedSongs(Array.isArray(data) ? data : []);
      })
      .catch(err => {
        console.error("LIKED SONGS ERROR:", err);
        setLikedSongs([]);
      });
  };

  // =====================
  // LOAD ON PAGE OPEN
  // =====================
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchLikedSongs(); // ✅ always latest data
  }, [navigate, token]);

  // =====================
  // ▶ PLAY SONG
  // =====================
  const playSong = (song, index) => {
    setCurrentIndex(index);
    if (!audioRef.current) return;

    audioRef.current.src =
      `http://localhost:9090/api/songs/${song.id}/stream`;
    audioRef.current.volume = volume;
    audioRef.current.play();
  };

  // =====================
  // AUTO PLAY NEXT
  // =====================
  const handleEnded = () => {
    if (currentIndex === null) return;
    if (currentIndex + 1 < likedSongs.length) {
      playSong(likedSongs[currentIndex + 1], currentIndex + 1);
    }
  };

  // =====================
  // 💔 UNLIKE SONG (AUTO REFRESH)
  // =====================
  const handleUnlike = (songId) => {
    fetch(`http://localhost:9090/api/likes/${songId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => {
        if (!res.ok) throw new Error("Unlike failed");

        // 🔥 RE-FETCH FROM BACKEND
        fetchLikedSongs();
      })
      .catch(err => {
        console.error("UNLIKE ERROR:", err);
      });
  };

  // =====================
  // 🔊 VOLUME CONTROL
  // =====================
  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) {
      audioRef.current.volume = v;
    }
  };

  return (
    <div className="container mt-4 text-white">
      <h3>❤️ Liked Songs</h3>

      {likedSongs.length === 0 && (
        <p>No liked songs yet</p>
      )}

      <div className="row">
        {likedSongs.map((song, index) => (
          <div key={song.id} className="col-md-4 mb-3">
            <div className="card bg-dark text-white">
              <div className="card-body">
                <h5>{song.title}</h5>
                <p>{song.artist}</p>

                <div className="d-flex gap-2">
                  {/* ▶ PLAY */}
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => playSong(song, index)}
                  >
                    ▶
                  </button>

                  {/* 💔 UNLIKE */}
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleUnlike(song.id)}
                  >
                    💔
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 🎧 PLAYER */}
      <div className="mt-3">
        <audio
          ref={audioRef}
          controls
          className="w-100"
          onEnded={handleEnded}
        />

        {/* 🔊 VOLUME */}
        <div className="mt-2 d-flex align-items-center gap-2">
          <span>🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
          />
        </div>
      </div>
    </div>
  );
}

export default LikedSongs;
