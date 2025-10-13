import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { usersAPI } from "../utils/api";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("Tester");
  const [creating, setCreating] = useState(false);

  //fetching users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      setLoading(true);
      setError("");
      const userList = await usersAPI.getAll();
      setUsers(userList);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError("Failed to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateUser() {
    if (!newUserEmail) {
      alert("Enter an email");
      return;
    }

    if (users.find((u) => u.email === newUserEmail)) {
      alert("User already exists");
      return;
    }

    try {
      setCreating(true);
      setError("");
      const newUser = {
        email: newUserEmail,
        password: null, //no password given by admin himself since user will set it themselves
        role: newUserRole,
        passwordSet: false 
      };
      
      const createdUser = await usersAPI.create(newUser);
      setUsers([...users, createdUser]);
      setNewUserEmail("");
      setNewUserRole("Tester");
      alert(`User account created for ${newUserEmail} with role ${newUserRole}. They can now set their own password using the 'New User' registration.`);
    } catch (error) {
      console.error('Error creating user:', error);
      setError(error.message || "Failed to create user. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteUser(userId, email) {
    if (window.confirm(`Are you sure you want to delete user ${email}?`)) {
      try {
        setError("");
        await usersAPI.delete(userId);
        const updatedUsers = users.filter((u) => u.id !== userId);
        setUsers(updatedUsers);
        alert(`User ${email} deleted successfully.`);
      } catch (error) {
        console.error('Error deleting user:', error);
        setError(error.message || "Failed to delete user. Please try again.");
      }
    }
  }

  if (loading) {
    return <div className="user-management"><p>Loading users...</p></div>;
  }

  return (
    <div className="user-management">
      <h2>User Management</h2>
      
      <div style={{background: '#f5f5f5', padding: '15px', borderRadius: '5px', marginBottom: '20px'}}>
        <h4 style={{margin: '0 0 10px 0'}}>How User Account Creation Works:</h4>
        <ol style={{margin: 0, paddingLeft: '20px'}}>
          <li>Admin creates user account with email and role (no password required)</li>
          <li>Email is distributed to the new user physically</li>
          <li>User visits login page and clicks "New User" to set their own password</li>
          <li>User can then login normally with their email and chosen password</li>
        </ol>
      </div>
      
      {error && <p className="error" style={{color: 'red'}}>{error}</p>}
      
      <div style={{marginBottom: '20px'}}>
        <input
          type="email"
          placeholder="Enter new user email"
          value={newUserEmail}
          onChange={(e) => setNewUserEmail(e.target.value)}
          disabled={creating}
          style={{marginRight: '10px'}}
        />
        <select
          value={newUserRole}
          onChange={(e) => setNewUserRole(e.target.value)}
          disabled={creating}
        >
          <option value="Admin">Admin</option>
          <option value="TestAdmin">Test Admin</option>
          <option value="Tester">Tester</option>
          <option value="TestManager">Test Manager</option>
        </select>
        <button 
          style={{ marginLeft: "10px"}} 
          onClick={handleCreateUser}
          disabled={creating}
        >
          {creating ? "Creating..." : "Create User"}
        </button>
      </div>

      <h3>Existing Users ({users.length})</h3>
      {users.length===0 ? (
        <p>No users found.</p>
      ) : (
        <>
          <div style={{display: 'flex', fontWeight: 'bold', borderBottom: '1px solid #ccc', paddingBottom: '5px', marginBottom: '10px'}}>
            <span style={{minWidth: '200px'}}>Email</span>
            <span style={{minWidth: '120px'}}>Role</span>
            <span style={{minWidth: '150px'}}>Status</span>
            <span style={{minWidth: '80px'}}>Actions</span>
          </div>
          <ul style={{listStyle: 'none', padding: 0}}>
            {users.map((user) => (
              <li key={user.id} className="user-item" style={{display: 'flex', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee'}}>
                <span className="user-info" style={{minWidth:'200px'}}>{user.email}</span>
                <span className="user-info" style={{minWidth:'120px'}}>{user.role}</span>
                <span className="user-info" style={{minWidth: '150px', color: user.passwordSet ? 'green' : 'orange'}}>
                  {user.passwordSet ? "Password Set" : "Pending Setup"}
                </span>
                <span style={{minWidth: '80px'}}>
                  <button
                    className="btn-remove"
                    onClick={() => handleDeleteUser(user.id, user.email)}
                    title="Delete User"
                  >
                    <FaTrash />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
