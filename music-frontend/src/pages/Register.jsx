import { useState } from "react";
import { useNavigate, Link } from "react-router-dom"; // Link added for better UX

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:9090/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password
        })
      });

      if (response.ok) {
        alert("✅ Registered successfully");
        navigate("/login");
      } else {
        alert("❌ Register failed");
      }
    } catch (err) {
      alert("⚠️ Server error");
      console.error(err);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: "80vh" }}>
      <div className="card shadow-lg border-0 bg-dark text-white p-4" style={{ width: "100%", maxWidth: "400px", borderRadius: "1rem" }}>
        
        <div className="card-body">
          <div className="text-center mb-4">
            <h2 className="fw-bold text-info">Create Account</h2>
            <p className="text-secondary small">Join our music community today</p>
          </div>

          <form onSubmit={handleRegister}>
            {/* Username Field */}
            <div className="form-floating mb-3 text-dark">
              <input
                type="text"
                className="form-control bg-light"
                id="floatingUsername"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <label htmlFor="floatingUsername">Username</label>
            </div>

            {/* Email Field */}
            <div className="form-floating mb-3 text-dark">
              <input
                type="email"
                className="form-control bg-light"
                id="floatingEmail"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label htmlFor="floatingEmail">Email Address</label>
            </div>

            {/* Password Field */}
            <div className="form-floating mb-4 text-dark">
              <input
                type="password"
                className="form-control bg-light"
                id="floatingPassword"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <label htmlFor="floatingPassword">Password</label>
            </div>

            <button className="btn btn-info btn-lg w-100 fw-bold shadow-sm mb-3" type="submit">
              Register Now
            </button>

            <div className="text-center mt-3">
              <p className="small text-secondary mb-0">
                Already have an account? <Link to="/login" className="text-info text-decoration-none">Login here</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;