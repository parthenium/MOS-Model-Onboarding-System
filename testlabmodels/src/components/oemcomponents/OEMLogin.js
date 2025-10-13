import React, { useState } from 'react';
import '../../App.css'; 

export default function OEMLogin({ setCurrentUser }) {
  const [oemId, setOemId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  //mock OEM credentials
  const mockOEMCredentials = [
    { id: "sparsh_oem", password: "sparsh123", name: "Sparsh" },
    { id: "chadda_electronix_oem", password: "chadda123", name: "Chadda Electronics" },
  ];

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    //simulating login delay
    setTimeout(() => {
      const oem = mockOEMCredentials.find(
        cred => cred.id === oemId && cred.password === password
      );

      if (oem) {
        //setting mock OEM user
        setCurrentUser({
          id: oem.id,
          name: oem.name,
          role: 'oem',
          email: `${oem.id}@company.com`
        });
      } else {
        setError("Invalid OEM ID or password. Please try again.");
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="oem-login-container">
      <div className="oem-login-card">
        <h2 className="oem-login-title">
          🏢 OEM Portal Login
        </h2>
        
        <form onSubmit={handleLogin}>
          <div className="oem-form-group">
            <label className="oem-form-label">
              OEM ID:
            </label>
            <input
              type="text"
              value={oemId}
              onChange={(e) => setOemId(e.target.value)}
              placeholder="Enter your OEM ID"
              required
              disabled={loading}
              className="oem-form-input"
            />
          </div>

          <div className="oem-form-group">
            <label className="oem-form-label">
              Password:
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
              className="oem-form-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="oem-login-btn"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {error && (
          <div className="oem-error-message">
            {error}
          </div>
        )}

        {/*demo credentials hardcoded just for implementation*/}
        <div className="oem-demo-credentials">
          <strong>Demo Credentials:</strong>
          <ul>
            <li>sparsh_oem / sparsh123</li>
            <li>chadda_electronix_oem / chadda123</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
