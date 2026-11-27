
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Code2, Mail, Lock, User } from "lucide-react";
import API_URL from "../api";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      alert("Please fill in all fields.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      alert("Password must be between 8 and 128 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || data.error || "Registration failed.");
        return;
      }

      alert("Account created successfully! Please log in.");

      navigate("/login");

    } catch (error) {
      console.error("Registration error:", error);

      alert("Connection error: " + error.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <Link to="/" className="login-logo">
          <Code2 size={30} />
          <span>CodeZor</span>
        </Link>

        <h1>Create Account</h1>

        <p className="login-subtitle">
          Join CodeZor and start your coding journey.
        </p>

        <form onSubmit={handleRegister}>

          <label>Full Name</label>

          <div className="login-input">
            <User size={19} />

            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              required
            />
          </div>

          <label>Email Address</label>

          <div className="login-input">
            <Mail size={19} />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input">
            <Lock size={19} />

            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="register-link">
          Already have an account?
          <Link to="/login"> Sign In</Link>
        </p>

        <Link to="/" className="back-home">
          Back to Login
        </Link>

      </div>
    </div>
  );
}

export default Register;
