import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:9090/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        alert("❌ Invalid email or password");
        return;
      }

      const data = await res.json();

      // 🔑 SAVE TOKEN
      localStorage.setItem("token", data.token);

      // ✅ DECODE ROLE FROM JWT
      const payload = JSON.parse(atob(data.token.split(".")[1]));
      localStorage.setItem("role", payload.role); 

      // ✅ REDIRECT
      navigate("/songs");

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
            <h2 className="fw-bold text-info">Welcome Back</h2>
            <p className="text-secondary small">Please enter your details</p>
          </div>

          <form onSubmit={handleLogin}>
            {/* Email Field with Floating Label */}
            <div className="form-floating mb-3 text-dark">
              <input
                type="email"
                className="form-control bg-light"
                id="floatingInput"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label htmlFor="floatingInput">Email address</label>
            </div>

            {/* Password Field with Floating Label */}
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
              Sign In
            </button>

            <div className="text-center mt-3">
              <p className="small text-secondary mb-0">
                Don't have an account?{" "}
                <Link to="/register" className="text-info text-decoration-none fw-bold">
                  Register here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;