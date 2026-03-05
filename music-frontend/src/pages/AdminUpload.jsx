import { useState } from "react";

function AdminUpload() {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [genre, setGenre] = useState("");
  const [mood, setMood] = useState("");
  const [energy, setEnergy] = useState(5);
  const [file, setFile] = useState(null);

  const uploadSong = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a song file!");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("artist", artist);
    formData.append("genre", genre);
    formData.append("mood", mood);
    formData.append("energy", parseInt(energy));
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:9090/api/admin/songs/upload", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: formData,
      });

      if (res.ok) {
        alert("✅ Song uploaded successfully!");
        setTitle("");
        setArtist("");
        setGenre("");
        setMood("");
        setEnergy(5);
        setFile(null);
        e.target.reset(); // Reset file input visually
      } else {
        const text = await res.text();
        alert("❌ Upload failed: " + text);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Upload failed: " + err.message);
    }
  };

  return (
    <div className="container mt-5">
      <div 
        className="card border-0 shadow-lg bg-dark text-white mx-auto" 
        style={{ maxWidth: "500px", borderRadius: "15px" }}
      >
        <div className="card-header border-secondary bg-transparent pt-4 pb-3">
          <h3 className="text-center fw-bold mb-0">
            <span className="me-2">🎵</span> Upload New Track
          </h3>
        </div>
        
        <div className="card-body p-4">
          <form onSubmit={uploadSong}>
            
            <div className="mb-3">
              <label className="form-label small text-secondary text-uppercase fw-bold">Song Details</label>
              <input
                className="form-control form-control-lg bg-secondary text-white border-0 mb-3"
                placeholder="Song Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <input
                className="form-control bg-secondary text-white border-0"
                placeholder="Artist Name"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                required
              />
            </div>

            <div className="row mb-3">
              <div className="col">
                <input
                  className="form-control bg-secondary text-white border-0"
                  placeholder="Genre"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                />
              </div>
              <div className="col">
                <input
                  className="form-control bg-secondary text-white border-0"
                  placeholder="Mood"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small text-secondary text-uppercase fw-bold">
                Energy Level (1-10): <span className="text-info">{energy}</span>
              </label>
              <input
                type="range"
                className="form-range"
                min="1"
                max="10"
                value={energy}
                onChange={(e) => setEnergy(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="form-label small text-secondary text-uppercase fw-bold">Audio File</label>
              <input
                className="form-control bg-dark text-secondary border-secondary"
                type="file"
                accept="audio/*"
                onChange={(e) => setFile(e.target.files[0])}
                required
              />
            </div>

            <button className="btn btn-primary btn-lg w-100 fw-bold shadow-sm" type="submit">
               Start Uploading
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminUpload;