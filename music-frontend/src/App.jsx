import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Songs from "./pages/Songs";
import Playlists from "./pages/Playlists";
import AdminUpload from "./pages/AdminUpload";
import LikedSongs from "./pages/LikedSongs";
import Recommendations from "./pages/Recommendations";

/* 🔑 ROLE LOGIC (UNCHANGED) */
function getUserRole() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.role?.toUpperCase().replace("ROLE_", "").trim() || "USER";
  } catch { return null; }
}

/* 🔐 PROTECTED ROUTE (UNCHANGED) */
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

/* 🔐 ADMIN ROUTE (UNCHANGED) */
function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = getUserRole();
  return (token && role === "ADMIN") ? children : <Navigate to="/songs" />;
}

/* ✅ STANDARD NAVBAR UI */
function Navbar() {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const role = getUserRole();

  if (["/login", "/register", "/"].includes(location.pathname) && !token) {
    return null;
  }

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const activeLink = (path) => location.pathname === path ? "text-info fw-bold border-bottom border-info" : "text-light opacity-75";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top py-2 border-bottom border-secondary">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center fw-bold fs-4 text-info" to="/songs">
          <span className="me-2">🎵</span> BEATSTREAM
        </Link>
        
        <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center gap-2">
            
            {role === "ADMIN" ? (
              <>
                <li className="nav-item px-2">
                  <Link className={`nav-link pb-1 ${activeLink("/songs")}`} to="/songs">📋 Library</Link>
                </li>
                <li className="nav-item px-2">
                  <Link className={`nav-link pb-1 ${activeLink("/upload")}`} to="/upload">📤 Admin Panel</Link>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item px-2">
                  <Link className={`nav-link pb-1 ${activeLink("/songs")}`} to="/songs">All Songs</Link>
                </li>
                <li className="nav-item px-2">
                  <Link className={`nav-link pb-1 ${activeLink("/playlists")}`} to="/playlists">Playlists</Link>
                </li>
                <li className="nav-item px-2">
                  <Link className={`nav-link pb-1 ${activeLink("/liked")}`} to="/liked">❤️ Favorites</Link>
                </li>
                <li className="nav-item px-2">
                  <Link className={`nav-link pb-1 ${activeLink("/recommendations")}`} to="/recommendations">✨ For You</Link>
                </li>
              </>
            )}

            {token && (
              <li className="nav-item ms-lg-3">
                <button 
                  className="btn btn-outline-danger btn-sm rounded-pill px-4 fw-bold shadow-sm" 
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

/* ✅ APP STRUCTURE WITH STANDARD WRAPPER */
function App() {
  return (
    <BrowserRouter>
      <div className="bg-dark min-vh-100 text-white selection-info">
        <Navbar />
        
        {/* Main Content Wrapper */}
        <main className="container py-4 animate-fade-in">
          <div className="row justify-content-center">
            <div className="col-12 col-xl-11">
              <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route 
                  path="/songs" 
                  element={<ProtectedRoute><Songs /></ProtectedRoute>} 
                />
                <Route 
                  path="/playlists" 
                  element={<ProtectedRoute><Playlists /></ProtectedRoute>} 
                />
                <Route 
                  path="/liked" 
                  element={<ProtectedRoute><LikedSongs /></ProtectedRoute>} 
                />
                <Route 
                  path="/recommendations" 
                  element={<ProtectedRoute><Recommendations /></ProtectedRoute>} 
                />

                <Route 
                  path="/upload" 
                  element={<AdminRoute><AdminUpload /></AdminRoute>} 
                />
              </Routes>
            </div>
          </div>
        </main>
        
        {/* Simple Footer */}
        <footer className="mt-auto py-3 text-center border-top border-secondary opacity-50">
          <small>&copy; 2026 BeatStream Music Service</small>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;