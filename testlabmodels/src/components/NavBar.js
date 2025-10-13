import React from "react";
import { useNavigate, NavLink, useLocation } from "react-router-dom";
import { authAPI } from "../utils/api";

export default function Navbar({ currentUser, setCurrentUser }) {
  const navigate=useNavigate();
  const location=useLocation();

  async function handleLogout() {
    try {
      //calling backend logout endpoint
      await authAPI.logout();
    } catch (error) {
      console.error('Error during logout:',error);
      
    } finally {
      
      setCurrentUser(null);
      
      
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
      
  
      navigate("/");
    }
  }

  const activeStyle = { fontWeight: "bold", textDecoration: "underline" };

  return (
    <nav>
        {currentUser.role === "Admin" && (
            <>
                <NavLink to="/admin-homepage" style={({ isActive }) => (isActive ? activeStyle : undefined)}>
                Admin Home
                </NavLink>

                {location.pathname!=="/admin-homepage" && (
                    <>
                        {" | "}
                        <NavLink to="/user-management" style={({ isActive }) => (isActive ? activeStyle : undefined)}>
                            User Management
                        </NavLink>{" "}
                    </>
                )}
            </>
        )}

        {currentUser.role=== "TestAdmin" && (
            <>
                <NavLink to="/testadmin-homepage" style={({ isActive }) => (isActive ? activeStyle : undefined)}>
                    Test Admin Home
                </NavLink>

                {location.pathname !== "/testadmin-homepage" && (
                    <>
                        {" | "}
                        <NavLink to="/oem-management" style={({ isActive }) => (isActive ? activeStyle : undefined)}>
                            OEM Management
                        </NavLink>{" "}
                        |{" "}
                        <NavLink to="/device-management" style={({ isActive }) => (isActive ? activeStyle :undefined)}>
                            Device Managment
                        </NavLink>{" "}
                        |{" "}
                        <NavLink to="/model-management" style={({ isActive }) => (isActive ? activeStyle : undefined)}>
                            Model Managment
                        </NavLink>{" "}
                        |{" "}
                        <NavLink to="/testsuite-creation" style={({ isActive }) => (isActive ? activeStyle : undefined)}>
                            Test Suite Creation
                        </NavLink>{" "}
                        |{" "}
                        <NavLink to="/test-results-review" style={({ isActive }) => (isActive ? activeStyle :undefined)}>
                            Test Results Review
                        </NavLink>{" "}
                    </>
                )}
            </>
        )}


        {currentUser.role === "Tester" && (
            <NavLink
                to="/tester-homepage"
                style={({ isActive }) => (isActive ? activeStyle : undefined)}
            >
                Tester Home
            </NavLink>
        )}

        {currentUser.role === "TestManager" && (
            <NavLink
                to="/testmanager-homepage"
                style={({ isActive }) => (isActive ? activeStyle : undefined)}
            >
                Test Manager Home
            </NavLink>
        )}




        {" "}
        |{" "}
        <button onClick={handleLogout} style={{ cursor: "pointer" }}>
            Logout
        </button>
    </nav>
  );
}
