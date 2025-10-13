import "./LoginForm.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../utils/api";

export default function LoginForm({ setCurrentUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();

  
  async function handleLoginChange(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await authAPI.login(email, password);
      if (response.success && response.user) {
        setCurrentUser(response.user);
        
        // Navigate based on user role
        if (response.user.role === "Admin") {
          navigate("/admin-homepage");
        } else if (response.user.role === "Tester") {
          navigate("/tester-homepage");
        } else if (response.user.role === "TestAdmin") {
          navigate("/testadmin-homepage");
        } else if (response.user.role === "TestManager") {
          navigate("/testmanager-homepage");
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  // Handle first-time user password setup
  async function handleNewUserSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      // Try to register the new user
      const response = await authAPI.register(newUserId, newPassword, "Tester");
      if (response.success) {
        alert("Account created successfully! You can now login.");
        setIsNewUser(false);
        setNewUserId("");
        setNewPassword("");
        setConfirmPassword("");
        setEmail(newUserId);  // Pre-fill email for login
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-form-container">
      {!isNewUser ? (
        <form className="login-form-box" onSubmit={handleLoginChange}>
          <h2>Login</h2>
          <input
            type="email"
            placeholder="Email..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
          <br />
          <input
            type="password"
            placeholder="Password..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
          <p style={{ marginTop: "10px" }}>
            Are you a new user?{" "}
            <button
              type="button"
              onClick={() => {
                setIsNewUser(true);
                setError("");
                setEmail("");
                setPassword("");
              }}
              disabled={loading}
            >
              New User
            </button>
          </p>
          {error && <p className="error">{error}</p>}
        </form>
      ) : (
        <form className="login-form-box" onSubmit={handleNewUserSubmit}>
          <h2>Create New Account</h2>
          <input
            type="email"
            placeholder="Enter your Email"
            value={newUserId}
            onChange={(e) => setNewUserId(e.target.value)}
            required
            disabled={loading}
          />
          <br />
          <input
            type="password"
            placeholder="Set Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            disabled={loading}
          />
          <br />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={loading}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button><br />
          <button
            type="button"
            onClick={() => {
              setIsNewUser(false);
              setError("");
              setNewUserId("");
              setNewPassword("");
              setConfirmPassword("");
            }}
            disabled={loading}
          >
            Back to Login
          </button>
          {error && <p className="error">{error}</p>}
        </form>
      )}
    </div>
  );
}
