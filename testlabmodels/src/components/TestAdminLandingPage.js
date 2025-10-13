import { useNavigate } from "react-router-dom";

export default function TestAdmin() {
  const navigate=useNavigate();

  
  const boxStyle = {
    border: "2px solid #444",
    borderRadius: "8px",
    padding: "40px",
    cursor: "pointer",
    background: "#2c3e50",
    color: "white",
    textAlign: "center",
    fontSize: "2rem",
    fontWeight: "bold",
    width: "500px",
    height: "180px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  };

  
  const rowStyle = {
    display: "flex",
    gap: "30px",
    marginBottom: "30px"
  };

  return (
    <div style={{ padding: "40px" }}>
      <div style={rowStyle}>
        <div style={boxStyle} onClick={() => navigate("/oem-management")}>
          OEM<br />Management
        </div>
        <div style={boxStyle} onClick={() => navigate("/device-management")}>
          Device<br />Management
        </div>
        <div style={boxStyle} onClick={() => navigate("/model-management")}>
          Model<br />Management
        </div>
      </div>
      <div style={rowStyle}>
        <div style={boxStyle} onClick={() => navigate("/testsuite-creation")}>
          Test Suite<br />Creation
        </div>
        <div style={boxStyle} onClick={() => navigate("/test-results-review")}>
          Test Results<br />Review
        </div>
      </div>
    </div>
  );
}
