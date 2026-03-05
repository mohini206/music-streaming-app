import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminPanel() {
  const [songs, setSongs] = useState([]);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // =====================
  // PROTECT ROUTE
  // =====================
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (role !== "ROLE_ADMIN") {
      alert("Access denied");
      navigate("/songs");
      return;
    }

    fetchSongs();
  }, []);

  // =====================
  // LOAD SONGS
  // =====================
  const fetchSongs = async () => {
    const res = await fetch("http://localhost:9090/api/songs", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setSongs(data);
  };

  // =====================
  // DELETE SONG
  // =====================
  const deleteSong = async (id) => {
    if (!window.confirm("Delete this song?")) return;

    await fetch(`http://localhost:9090/api/admin/songs/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setSongs(songs.filter(s => s.id !== id));
  };

  return (
    <div className="container mt-4 text-white">
      <h3 className="mb-3">👑 Admin Panel</h3>

      <div className="row">
        {songs.map(song => (
          <div key={song.id} className="col-md-4 mb-3">
            <div className="card bg-dark h-100">
              <div className="card-body">
                <h5>{song.title}</h5>
                <p>{song.artist}</p>

                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteSong(song.id)}
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminPanel;