import React from "react";
import { useNavigate } from "react-router-dom";

export default function AdminPanels() {
  const navigate = useNavigate();

  return (
    <div style={{ display: "flex", gap: "30px", padding: "40px", width: "500px"}}>
      <div
        onClick={() => navigate("/user-management")}
        style={{
          flex: 1,
          border: "2px solid #444",
          borderRadius: "8px",
          padding: "40px",
          cursor: "pointer",
          background: "#2c3e50",
          color: "white",
          textAlign: "center",
          fontSize: "2rem",
          fontWeight: "bold",
          width: "150px",
          height: "150px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        User 
        <br />Management
      </div>
    </div>
  );
};


