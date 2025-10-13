import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/NavBar";
import LoginForm from "./components/LoginForm";
import AdminPanels from "./components/AdminLandingPage";
import UserManagement from "./components/UserManagement";
import OEMManagement from "./components/testadmincomponents/OEMManagement";
import DeviceManagement from "./components/testadmincomponents/DeviceManagement";
import ModelManagement from "./components/testadmincomponents/ModelManagment";
import TestSuite from "./components/testadmincomponents/TestSuites";
import Tester from "./components/TesterLandingPage";
import TestAdmin from "./components/TestAdminLandingPage";
import TestManager from "./components/TestManagerLandingPage";
import TestResultsReview from "./components/testadmincomponents/TestResultsReview";
import OEMLandingPage from "./components/oemcomponents/OEMLandingPage";
import OEMLogin from "./components/oemcomponents/OEMLogin";

import "./App.css"

export default function App() {
  const [currentUser, setCurrentUser]=useState(null);
  const [showOEMPortal, setShowOEMPortal]=useState(false);

  const location=useLocation();

  const ProtectedRoute= ({ children }) => {
    if (!currentUser) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  return (
    <div>
      {location.pathname !== "/" && currentUser && (
        <Navbar currentUser={currentUser} setCurrentUser={setCurrentUser} />
      )}
      <Routes>
        <Route
          path="/"
          element={
            <LoginForm setCurrentUser={setCurrentUser} />
          }
        />
        <Route
          path="/admin-homepage"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <AdminPanels />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user-management"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/testadmin-homepage"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <TestAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/oem-management"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <OEMManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/device-management"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <DeviceManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/model-management"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <ModelManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/testsuite-creation"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <TestSuite currentUser={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/test-results-review"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <TestResultsReview currentUser={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path= "/tester-homepage"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <Tester currentUser={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/testmanager-homepage"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <TestManager />
            </ProtectedRoute>
          }
        />
        <Route
          path="/oem-homepage"
          element={
            <ProtectedRoute currentUser={currentUser}>
              <OEMLandingPage currentUser={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/oem-portal"
          element={
            showOEMPortal ? (
              currentUser && currentUser.role === 'oem' ? (
                <OEMLandingPage currentUser={currentUser} />
              ) : (
                <OEMLogin setCurrentUser={setCurrentUser} />
              )
            ) : (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <h2>OEM Portal</h2>
                <button 
                  onClick={() => setShowOEMPortal(true)}
                  style={{
                    backgroundColor:'#007bff',
                    color: 'white',
                    padding:'15px 30px',
                    border:'none',
                    borderRadius:'5px',
                    fontSize:'16px',
                    cursor:'pointer'
                  }}
                >
                  Access OEM Portal
                </button>
              </div>
            )
          }
        />
      </Routes>
    </div>
  );
}